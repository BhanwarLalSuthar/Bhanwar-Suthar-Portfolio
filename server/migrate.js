import {readFile} from 'node:fs/promises';
import {db} from './db.js';
const client=await db.connect();
try{
 await client.query('BEGIN');
 await client.query('SELECT pg_advisory_xact_lock(762102)');
 await client.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
 const seed=await client.query("INSERT INTO migrations(name) VALUES ('initial-projects-v1') ON CONFLICT DO NOTHING RETURNING name");
 if(seed.rowCount){
 const projects=[
 ['Offline-First Reading Assistant','A reading assistant exploring offline-first architecture, local data persistence and synchronization.',['IndexedDB','Canvas','Offline-first'],'https://github.com/BhanwarLalSuthar/Offline-First-Reading-Assistant',true,1],
 ['Daily Task Tracker','A task tracking project demonstrating practical application design and product development.',['Task management','Product design'],'https://github.com/BhanwarLalSuthar/Daily-Task-Tracker-App',true,2],
 ['Terminal Based Maze Solver','A Python maze-solving application exploring breadth-first search, backtracking and terminal visualization.',['Python','BFS','Algorithms'],'https://github.com/BhawarSuthar7023/TERMINAL-BASED-MAZE-SOLVER',false,3]
 ];
 for(const p of projects)await client.query('INSERT INTO projects(title,description,stack,repo_url,featured,position) VALUES($1,$2,$3,$4,$5,$6)',p);
 }
 await client.query('COMMIT');
 console.log('Database initialized.');
}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();await db.end();}
