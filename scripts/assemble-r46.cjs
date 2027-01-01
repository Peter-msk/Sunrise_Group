'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'source/r46'),out=path.join(root,'public');
// Only generated R46 deployment assets are recreated. Historical source inputs stay untouched.
fs.rmSync(path.join(out,'assets'),{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
fs.copyFileSync(path.join(src,'index.template'),path.join(out,'index.html'));
for(const f of ['app.js','mobile.css'])fs.copyFileSync(path.join(src,f),path.join(out,f));
for(const f of ['catalog.js','theme.js','dark.css'])fs.copyFileSync(path.join(root,'source/r45',f),path.join(out,f));
fs.copyFileSync(path.join(root,'source/r39/clean-url.js'),path.join(out,'clean-url.js'));
fs.copyFileSync(path.join(root,'source/r44/style.css'),path.join(out,'style.css'));
fs.cpSync(path.join(root,'source/r44/assets'),path.join(out,'assets'),{recursive:true});
fs.cpSync(path.join(root,'source/r45/assets'),path.join(out,'assets'),{recursive:true});
fs.rmSync(path.join(out,'assets/sunrise-eia-hub-actual.webp'),{force:true});
console.log('R46 generated public/index.html and static assets from source.');
