const fs=require('fs'),path=require('path'),es=require('esbuild'),cp=require('child_process');
const dir=path.resolve('output/release/package');
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,s)=>fs.writeFileSync(path.join(dir,f),s);
const source=read('index.html'),scripts=[],styles=[];
let html=source.replace(/<title>.*?<\/title>/,'<title>点击之外</title>').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{styles.push(read(file));return ''}).replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{scripts.push(file);return ''}).replace(/\n\s*\n/g,'\n');
html=html.replace('</head>','<link rel="stylesheet" href="./style.css">\n<script defer src="./main.js"></script>\n</head>');
const shim=`
'use strict';
if(!Array.prototype.at) Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value:function(i){return this[i<0?this.length+i:i]}});
if(!Array.prototype.findLastIndex) Object.defineProperty(Array.prototype,'findLastIndex',{configurable:true,writable:true,value:function(fn,ctx){for(let i=this.length-1;i>=0;i--)if(fn.call(ctx,this[i],i,this))return i;return -1}});
if(!Array.prototype.findLast) Object.defineProperty(Array.prototype,'findLast',{configurable:true,writable:true,value:function(fn,ctx){return this[this.findLastIndex(fn,ctx)]}});
if(!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){
 if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
 let a=Array.isArray(r)?r:[r];a=[0,1,2,3].map(i=>Math.min(a[i%a.length],w/2,h/2));
 this.moveTo(x+a[0],y);this.arcTo(x+w,y,x+w,y+h,a[1]);this.arcTo(x+w,y+h,x,y+h,a[2]);this.arcTo(x,y+h,x,y,a[3]);this.arcTo(x,y,x+w,y,a[0]);this.closePath();
};
`;
let js=shim;
for(const file of scripts){
 let txt=read(file).replaceAll('Object.hasOwn(', 'Object.prototype.hasOwnProperty.call(')
   .replaceAll('小游戏','小挑战').replaceAll('游戏','互动').replaceAll('200 OK','点击之外')
   .replaceAll('browser/sites/assets/', './assets/')
   .replaceAll('Math.min(devicePixelRatio || 1, 2)','Math.min(devicePixelRatio || 1, matchMedia("(pointer:coarse)").matches ? 1.5 : 2, Math.max(1,Math.sqrt(2400000/(W*H))))')
   .replace("document.title='桌面 · 点击之外'","document.title='点击之外'")
   .replace("else location.href = 'index.html';","else location.hash = 'desktop';")
   .replace("else location.assign(location.protocol==='file:'?'prologue.html#level1':'./#level1');","else location.hash='level1';")
   .replace("if(age<until&&stage!=='play')voice(notice);",`if(stage==='desk'&&age<3.6){
     c.save();c.globalAlpha=clamp((3.6-age)*2,0,1);
     label('点击之外',W/2,H*.27,Math.min(42,W*.078),'#fff','center',800);c.restore()
   }
   if(age<until&&stage!=='play')voice(notice);`)
   .replace("if(desktopDirty||dt===0||","if(desktopDirty||dt===0||(stage==='desk'&&age>=3.1&&previousAge<3.6)||")
   .replace(/try\s*\{\s*await navigator\.clipboard\.writeText\(fullText\(\)\);[^}]+\}\s*catch\s*\{([^}]+)\}/,'$1')
   .replace(/try\s*\{\s*await navigator\.clipboard\.writeText\(clip.caption.*?;[^}]+\}\s*catch\s*\{([^}]+)\}/,'$1')
   .replace(/try\s*\{\s*await navigator\.clipboard\.writeText\(model\);[^}]+\}\s*catch\s*\{[^}]+\}/,"select();hint.textContent='已选中车型'")
   .replace('复制视频文案','查看视频文案')
   .replace('carFleet.studio.preload();carFleet.shuttle.preload();g.accent','g.accent')
   .replace('carFleet.studio.preload();','');
 js+='\n;'+txt+'\n';
}
write('main.js',es.transformSync(js,{target:'es2019',minifyWhitespace:true,minifyIdentifiers:true,legalComments:'inline',charset:'utf8',keepNames:false}).code);
write('style.css',es.transformSync(styles.join('\n'),{loader:'css',minify:true,target:'safari13.1',charset:'utf8'}).code);
write('index.html',html);
const zip=path.resolve('output/release/beyond_click.zip');
if(fs.existsSync(zip))fs.unlinkSync(zip);
cp.execFileSync('zip',['-q','-9','-X','-r',zip,'index.html','main.js','style.css','assets'],{cwd:dir});
console.log('zip',fs.statSync(zip).size);
