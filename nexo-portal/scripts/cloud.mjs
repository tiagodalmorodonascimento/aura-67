import postgres from 'postgres';
import {readFile,writeFile} from 'node:fs/promises';

const [command,file]=process.argv.slice(2);
if(!['push','pull'].includes(command)||!file){
  console.error('Uso: npm run cloud:push -- arquivo.json ou npm run cloud:pull -- arquivo-novo.json');
  process.exit(1);
}
if(!process.env.DATABASE_URL){console.error('Defina DATABASE_URL em .env.local.');process.exit(1);}
const sql=postgres(process.env.DATABASE_URL,{max:1,prepare:false,ssl:'require',connect_timeout:15});
const workspace=process.env.NEXO_WORKSPACE_ID||'personal';
try {
  if(command==='push'){
    const doc=JSON.parse(await readFile(file,'utf8'));
    if(doc.format!=='nexo-backup-v1'||!doc.storage||typeof doc.storage!=='object')throw new Error('Formato de cópia inválido.');
    await sql.begin(async tx=>{
      await tx`create schema if not exists nexo`;
      await tx`create table if not exists nexo.workspaces (
        id text primary key, document jsonb not null, updated_at timestamptz not null default now()
      )`;
      await tx`insert into nexo.workspaces (id,document) values (${workspace},${tx.json(doc)})
        on conflict (id) do update set document=excluded.document,updated_at=now()`;
    });
    console.log('Cópia enviada ao Supabase.');
  } else {
    const rows=await sql`select document from nexo.workspaces where id=${workspace}`;
    if(!rows.length)throw new Error('Nenhuma cópia encontrada.');
    await writeFile(file,JSON.stringify(rows[0].document,null,2),{flag:'wx'});
    console.log('Cópia salva no arquivo informado.');
  }
} catch(e) {
  console.error(e.message||'Falha ao acessar o banco.');
  process.exitCode=1;
} finally {await sql.end();}
