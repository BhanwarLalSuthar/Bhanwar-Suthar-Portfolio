import { hashPassword } from './auth.js';
// Read the password from standard input rather than command-line arguments.
if(process.stdin.isTTY){console.error('Supply a password on stdin from a trusted local secret prompt. See README.');process.exit(1);}
let input='';for await(const chunk of process.stdin)input+=chunk;
try{console.log(await hashPassword(input.replace(/\r?\n$/,'')));}catch(e){console.error(e.message);process.exitCode=1;}
