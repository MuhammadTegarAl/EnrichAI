import {writeFile} from 'node:fs/promises';
import {catalog,draftFromProduct} from '../src/catalog.js';
import {initialState} from '../src/domain.js';
const state=initialState();
state.records=Object.fromEntries(catalog.slice(1).map(p=>[p.sku,{draft:draftFromProduct(p),suggestions:[],approved:{...p,seed:true}}]));
// Original Stitch samples are also exact seed records; no inferred product claims.
for(const record of Object.values(state.records))if(!catalog.find(p=>p.sku===record.draft.sku).seed)record.approved=null;
await writeFile('database/seed.sql',`-- Safe to rerun: never overwrite saved demo work.\ninsert into public.demo_workspace(id,body,revision) values ('main','${JSON.stringify(state).replaceAll("'","''")}'::jsonb,0) on conflict(id) do nothing;\n`);
