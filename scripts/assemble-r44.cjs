'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'source/r44'),out=path.join(root,'public');
// Only generated R44 deployment assets are recreated. Historical source inputs stay untouched.
fs.rmSync(path.join(out,'assets'),{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
fs.copyFileSync(path.join(src,'index.template'),path.join(out,'index.html'));
for(const f of ['style.css','app.js','catalog.js'])fs.copyFileSync(path.join(src,f),path.join(out,f));
fs.copyFileSync(path.join(root,'source/r39/clean-url.js'),path.join(out,'clean-url.js'));
fs.cpSync(path.join(src,'assets'),path.join(out,'assets'),{recursive:true});
console.log('R44 generated public/index.html and static assets from source.');
