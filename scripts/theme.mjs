// Apply a sample theme: npm run theme -- <name>
// Copies themes/<name>/index.html → src/index.html, style.css → public/style.css,
// site.json → src/site.json (sample content), favicon.svg → public/favicon.svg and
// assets/ → public/theme/. Your current files are backed up first; pass --keep-content
// to keep your own src/site.json and only change the design.
import {readdir, cp, rm, mkdir, access} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export async function listThemes(root='.'){
 return (await readdir(`${root}/themes`,{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name).sort();
}
export async function applyTheme(name,{root='.',keepContent=false}={}){
 const themes=await listThemes(root);
 if(!themes.includes(name))throw Error(`Unknown theme "${name}". Choose one of: ${themes.join(', ')}`);
 const dir=`${root}/themes/${name}`, stamp=new Date().toISOString().replace(/[:.]/g,'-');
 const files=[['index.html','src/index.html'],['style.css','public/style.css'],['favicon.svg','public/favicon.svg']];
 if(!keepContent)files.push(['site.json','src/site.json']);
 const backup=`${root}/.setup-backups/theme-${stamp}`;await mkdir(backup,{recursive:true});
 for(const [,to] of files){try{await access(`${root}/${to}`);await cp(`${root}/${to}`,`${backup}/${to.replace('/','__')}`);}catch{}}
 for(const [from,to] of files)await cp(`${dir}/${from}`,`${root}/${to}`);
 await rm(`${root}/public/theme`,{recursive:true,force:true});
 await cp(`${dir}/assets`,`${root}/public/theme`,{recursive:true});
 return {name,backup,keepContent};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2),name=args.find(a=>!a.startsWith('--'));
 if(!name){console.log(`Themes: ${(await listThemes()).join(', ')}\nUse: npm run theme -- <name> [--keep-content]`);process.exit(0);}
 try{const r=await applyTheme(name,{keepContent:args.includes('--keep-content')});console.log(`Applied theme "${r.name}"${r.keepContent?' (kept your src/site.json)':' with its sample content'}. Backup: ${r.backup}. Run npm run dev to preview.`);}
 catch(error){console.error(error.message);process.exitCode=1;}
}
