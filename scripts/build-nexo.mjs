import {cpSync,existsSync,mkdirSync,rmSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const portal=resolve(root,'nexo-portal');
const output=resolve(root,'site-dist');
function npm(args){
  const result=spawnSync(process.platform==='win32'?'npm.cmd':'npm',args,{cwd:portal,stdio:'inherit',shell:process.platform==='win32'});
  if(result.status!==0)process.exit(result.status||1);
}
if(!process.argv.includes('--use-existing-export')){
  npm(['ci','--no-audit','--no-fund']);
  npm(['run','build']);
}
if(!existsSync(resolve(portal,'out','index.html')))throw new Error('Exportação do portal não encontrada.');
// O diretório gerado contém somente a exportação pública do NEXO.
rmSync(output,{recursive:true,force:true});
mkdirSync(output,{recursive:true});
cpSync(resolve(portal,'out'),output,{recursive:true});
console.log('NEXO gerado em site-dist. O código anterior do Aura permanece no repositório.');
