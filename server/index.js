import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {db} from './db.js';
import {createToken,digestToken,readSession,verifyPassword} from './auth.js';
import {projectInput,contactInput,validId} from './validation.js';
const app=express();
const production=process.env.NODE_ENV==='production';
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase();
const hash=process.env.ADMIN_PASSWORD_HASH;
const origin=new URL(process.env.APP_ORIGIN||'http://localhost:5173').origin;
if(!email||!hash||!/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/.test(hash))throw new Error('Configure ADMIN_EMAIL and valid ADMIN_PASSWORD_HASH.');
if(production&&!origin.startsWith('https://'))throw new Error('Production APP_ORIGIN must use HTTPS.');
const version=digestToken(email+'\n'+hash);
const cookieName=production?'__Host-portfolio_session':'portfolio_session';
const cookieOptions={httpOnly:true,secure:production,sameSite:'strict',path:'/'};
const ttl=8*60*60*1000;
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'"],imgSrc:["'self'","data:","https://avatars.githubusercontent.com"],connectSrc:["'self'"],objectSrc:["'none'"],frameAncestors:["'none'"],upgradeInsecureRequests:production?[]:null}},strictTransportSecurity:production?undefined:false}));
app.use('/api',(req,res,next)=>{
 res.set('Cache-Control','no-store');
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.get('origin')!==origin)return res.status(403).json({error:'Invalid request origin.'});
 next();
});
app.use(express.json({limit:'16kb'}));
const limit=(max,windowMs)=>rateLimit({windowMs,limit:max,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many requests. Try again later.'}});
const loginLimit=limit(8,15*60*1000);
const contactLimit=limit(5,60*60*1000);
const getToken=req=>readSession(req.headers.cookie,cookieName);
async function authenticated(req){
 const token=getToken(req);if(!token)return false;
 const result=await db.query('SELECT 1 FROM admin_sessions WHERE token_hash=$1 AND credential_version=$2 AND expires_at>now()',[digestToken(token),version]);
 return result.rowCount===1;
}
async function requireAdmin(req,res,next){if(!await authenticated(req))return res.status(401).json({error:'Sign in to continue.'});next();}
app.get('/api/health',async(req,res)=>{await db.query('SELECT 1');res.json({ok:true});});
app.get('/api/projects',async(req,res)=>{const r=await db.query('SELECT * FROM projects ORDER BY position,id');res.json(r.rows);});
app.post('/api/contact',contactLimit,async(req,res)=>{
 const v=contactInput(req.body);if(!v)return res.status(400).json({error:'Enter a valid name, email and message (10–3000 characters).'});
 await db.query('INSERT INTO enquiries(name,email,message) VALUES($1,$2,$3)',[v.name,v.email,v.message]);res.status(201).json({ok:true});
});
app.post('/api/auth/login',loginLimit,async(req,res)=>{
 const supplied=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
 const ok=await verifyPassword(req.body?.password,hash);
 if(!ok||supplied!==email)return res.status(401).json({error:'Invalid email or password.'});
 const token=createToken(),old=getToken(req);
 await db.query('DELETE FROM admin_sessions WHERE expires_at<=now() OR credential_version<>$1',[version]);
 if(old)await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[digestToken(old)]);
 await db.query('INSERT INTO admin_sessions(token_hash,credential_version,expires_at) VALUES($1,$2,$3)',[digestToken(token),version,new Date(Date.now()+ttl)]);
 res.cookie(cookieName,token,{...cookieOptions,maxAge:ttl});res.json({authenticated:true});
});
app.get('/api/auth/me',async(req,res)=>res.json({authenticated:await authenticated(req)}));
app.post('/api/auth/logout',async(req,res)=>{
 const token=getToken(req);if(token)await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[digestToken(token)]);
 res.clearCookie(cookieName,cookieOptions);res.json({ok:true});
});
app.use('/api/admin',requireAdmin);
app.get('/api/admin/projects',async(req,res)=>res.json((await db.query('SELECT * FROM projects ORDER BY position,id')).rows));
app.post('/api/admin/projects',async(req,res)=>{
 const v=projectInput(req.body);if(!v)return res.status(400).json({error:'Invalid project details.'});
 const r=await db.query('INSERT INTO projects(title,description,stack,repo_url,demo_url,featured,position) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[v.title,v.description,v.stack,v.repo_url,v.demo_url,v.featured,v.position]);res.status(201).json(r.rows[0]);
});
app.put('/api/admin/projects/:id',async(req,res)=>{
 const v=projectInput(req.body);if(!validId(req.params.id)||!v)return res.status(400).json({error:'Invalid project details.'});
 const r=await db.query('UPDATE projects SET title=$1,description=$2,stack=$3,repo_url=$4,demo_url=$5,featured=$6,position=$7 WHERE id=$8 RETURNING *',[v.title,v.description,v.stack,v.repo_url,v.demo_url,v.featured,v.position,req.params.id]);
 if(!r.rowCount)return res.status(404).json({error:'Project not found.'});res.json(r.rows[0]);
});
app.delete('/api/admin/projects/:id',async(req,res)=>{
 if(!validId(req.params.id))return res.status(400).json({error:'Invalid ID.'});
 const r=await db.query('DELETE FROM projects WHERE id=$1',[req.params.id]);if(!r.rowCount)return res.status(404).json({error:'Project not found.'});res.json({ok:true});
});
app.get('/api/admin/enquiries',async(req,res)=>res.json((await db.query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200')).rows));
app.delete('/api/admin/enquiries/:id',async(req,res)=>{
 if(!validId(req.params.id))return res.status(400).json({error:'Invalid ID.'});
 const r=await db.query('DELETE FROM enquiries WHERE id=$1',[req.params.id]);if(!r.rowCount)return res.status(404).json({error:'Enquiry not found.'});res.json({ok:true});
});
app.use('/api',(req,res)=>res.status(404).json({error:'Not found.'}));
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
app.use(express.static(dist,{index:false}));
app.get(['/','/admin','/admin/'],(req,res)=>res.sendFile(path.join(dist,'index.html')));
app.use((req,res)=>res.status(404).send('Not found.'));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);if(err.status===400||err.status===413)return res.status(err.status).json({error:'Invalid request body.'});console.error('Request failed:',err.code||err.name);res.status(500).json({error:'Something went wrong. Please try again.'});});
const port=Number(process.env.PORT||3000);
const server=app.listen(port,()=>console.log('Portfolio server on port '+port));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>db.end().finally(()=>process.exit(0))));
