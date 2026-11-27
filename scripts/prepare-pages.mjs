import {cp,mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';

const revision=process.argv[2];
if(!/^[0-9a-f]{7,40}$/.test(revision||'')) throw Error('Expected the Git revision for the Pages release.');
await mkdir('dist',{recursive:true});
await cp('site','dist',{recursive:true});

for(const file of await readdir('dist')){
  if(!['.mjs','.html','.css'].includes(extname(file))) continue;
  const path=join('dist',file);
  const source=await readFile(path,'utf8');
  const versioned=source.replace(/(['"])(\.\/[\w.-]+\.(?:mjs|css|json|svg|jpg))\1/g,
    (_,quote,asset)=>quote+asset+'?v='+revision+quote);
  await writeFile(path,versioned);
}
