import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive=promisify(scrypt);
export async function hashPassword(password){
  if(typeof password!=='string'||password.length<12||password.length>256)throw new Error('Password must contain 12–256 characters.');
  const salt=randomBytes(16).toString('hex');
  const hash=await derive(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
  return 'scrypt:'+salt+':'+hash.toString('hex');
}
export async function verifyPassword(password,encoded){
  if(typeof password!=='string'||password.length>256||typeof encoded!=='string'||!/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/.test(encoded))return false;
  const [,salt,hash]=encoded.split(':');
  const actual=await derive(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
  return timingSafeEqual(actual,Buffer.from(hash,'hex'));
}
export const createToken=()=>randomBytes(32).toString('hex');
export const digestToken=token=>createHash('sha256').update(token).digest('hex');
export function readSession(cookie='',name='portfolio_session'){
  const pair=cookie.split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='));
  const value=pair?.slice(name.length+1);
  return value&&/^[0-9a-f]{64}$/.test(value)?value:null;
}
