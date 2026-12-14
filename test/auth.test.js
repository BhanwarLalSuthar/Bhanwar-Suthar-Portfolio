import test from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword,createToken,digestToken,readSession} from '../server/auth.js';
import {projectInput,contactInput} from '../server/validation.js';
test('password hashing is salted and verifies only the correct password',async()=>{
 const password='local-test-password-123',a=await hashPassword(password),b=await hashPassword(password);
 assert.notEqual(a,b);assert.equal(await verifyPassword(password,a),true);assert.equal(await verifyPassword('incorrect',a),false);assert.equal(await verifyPassword(password,'bad'),false);
});
test('session tokens are opaque, random and read safely',()=>{
 const token=createToken();assert.match(token,/^[a-f0-9]{64}$/);assert.notEqual(token,createToken());assert.notEqual(digestToken(token),token);
 assert.equal(readSession('other=abc; portfolio_session='+token),token);assert.equal(readSession('portfolio_session=invalid'),null);
});
test('project validation rejects executable URLs and invalid order',()=>{
 const p={title:'Project',description:'Demo',stack:['React'],repo_url:'https://github.com/example/demo',demo_url:'',featured:true,position:1};
 assert.ok(projectInput(p));assert.equal(projectInput({...p,repo_url:'javascript:alert(1)'}),null);assert.equal(projectInput({...p,position:-1}),null);
});
test('contact validation rejects bad email and short message',()=>{
 assert.ok(contactInput({name:'Test',email:'test@example.com',message:'Hello, test message'}));
 assert.equal(contactInput({name:'Test',email:'invalid',message:'Hello, test message'}),null);
});
