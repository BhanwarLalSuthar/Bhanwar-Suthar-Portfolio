const text=(v,max,min=1)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max?v.trim():null;
const url=v=>{if(v==='')return '';if(typeof v!=='string'||v.length>500)return null;try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}};
export const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export function projectInput(v){
 if(!v||typeof v!=='object')return null;
 const title=text(v.title,120),description=text(v.description,1000),repo_url=url(v.repo_url),demo_url=url(v.demo_url);
 if(!title||!description||repo_url===null||demo_url===null||!Array.isArray(v.stack)||v.stack.length>12||v.stack.some(s=>!text(s,40))||typeof v.featured!=='boolean'||!Number.isInteger(v.position)||v.position<0||v.position>9999)return null;
 return {title,description,stack:[...new Set(v.stack.map(s=>s.trim()))],repo_url,demo_url,featured:v.featured,position:v.position};
}
export function contactInput(v){
 if(!v||typeof v!=='object')return null;
 const name=text(v.name,100),email=text(v.email,254),message=text(v.message,3000,10);
 return name&&email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&message?{name,email,message}:null;
}
