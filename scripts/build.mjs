import {mkdir,copyFile,cp} from 'node:fs/promises';
await mkdir(new URL('../dist/',import.meta.url),{recursive:true});
for(const file of ['index.html','style.css','icon.svg'])await copyFile(new URL('../'+file,import.meta.url),new URL('../dist/'+file,import.meta.url));
await cp(new URL('../src/',import.meta.url),new URL('../dist/src/',import.meta.url),{recursive:true});
console.log('Built static app in dist/.');
