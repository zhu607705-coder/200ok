'use strict';
// 30 matched exterior views. Coordinates are in the source 1200x800 frame.
// Each row stores the silhouette bounds and heights sampled across the roof.
const su7Studio=(()=>{
  const profiles=[
[271, 892, 314, 585, 111, 90, 86, 52, 20, 7, 2, 0, 1, 9, 37, 78],
[318, 849, 315, 588, 105, 86, 59, 36, 11, 4, 1, 0, 0, 5, 37, 79],
[367, 807, 316, 589, 100, 63, 61, 20, 6, 3, 0, 0, 0, 3, 30, 57],
[426, 808, 313, 585, 59, 62, 12, 5, 2, 1, 0, 1, 3, 9, 58, 54],
[440, 860, 315, 592, 58, 29, 5, 3, 1, 0, 1, 4, 15, 52, 55, 95],
[382, 930, 316, 586, 83, 38, 7, 1, 0, 0, 3, 11, 37, 55, 81, 99],
[355, 961, 315, 586, 83, 39, 11, 3, 1, 1, 5, 17, 48, 81, 82, 102],
[296, 1009, 316, 581, 83, 44, 15, 3, 0, 1, 8, 26, 57, 81, 83, 106],
[262, 1028, 316, 578, 87, 49, 20, 6, 1, 1, 9, 30, 61, 83, 86, 110],
[236, 1044, 316, 576, 83, 51, 22, 6, 0, 0, 10, 35, 71, 82, 87, 114],
[194, 1053, 314, 571, 80, 56, 29, 10, 2, 1, 4, 43, 77, 84, 96, 121],
[185, 1051, 314, 569, 78, 54, 29, 11, 2, 1, 5, 42, 79, 84, 96, 120],
[182, 1032, 315, 576, 75, 54, 29, 12, 2, 0, 5, 29, 67, 85, 88, 112],
[179, 1000, 315, 582, 77, 56, 32, 14, 4, 0, 2, 15, 47, 83, 88, 107],
[200, 946, 313, 585, 81, 62, 36, 15, 6, 1, 1, 4, 24, 59, 89, 99],
[247, 893, 312, 589, 86, 64, 34, 16, 7, 1, 0, 2, 11, 44, 66, 98],
[311, 840, 311, 587, 88, 63, 30, 12, 5, 2, 0, 1, 4, 22, 74, 95],
[347, 810, 312, 588, 88, 62, 26, 9, 4, 1, 0, 0, 1, 11, 53, 64],
[420, 801, 310, 583, 75, 70, 10, 5, 2, 0, 0, 1, 3, 9, 63, 85],
[404, 877, 310, 586, 71, 58, 13, 5, 2, 0, 1, 3, 7, 23, 60, 81],
[346, 951, 309, 582, 104, 69, 39, 10, 3, 0, 0, 3, 11, 27, 57, 77],
[297, 1006, 312, 580, 107, 96, 58, 19, 4, 0, 0, 4, 11, 29, 55, 73],
[249, 1039, 311, 579, 113, 98, 71, 37, 10, 2, 0, 4, 12, 30, 54, 70],
[226, 1045, 311, 578, 117, 98, 91, 49, 16, 4, 0, 3, 12, 28, 51, 68],
[197, 1047, 312, 571, 125, 99, 95, 69, 30, 7, 1, 2, 10, 26, 48, 68],
[178, 1047, 313, 575, 133, 104, 94, 84, 42, 8, 1, 2, 9, 23, 47, 68],
[180, 1047, 309, 577, 135, 108, 94, 85, 46, 8, 2, 1, 9, 25, 50, 73],
[190, 1007, 312, 582, 127, 98, 92, 78, 38, 8, 2, 0, 5, 20, 46, 76],
[208, 974, 312, 583, 121, 95, 90, 66, 33, 11, 3, 0, 3, 17, 44, 76],
[250, 919, 312, 584, 113, 91, 87, 58, 24, 8, 1, 0, 2, 12, 39, 79]
];
  const step=Math.PI/15,scale=.63,top=108;
  const textures=new Map(),pictures=new Map();
  function frame(yaw){return (Math.round(yaw/step)%30+30)%30}
  function load(filename){
    if(!pictures.has(filename)){
      const img=new Image();
      img.src=siteUI.asset('car-'+filename+'.webp');
      pictures.set(filename,img);
    }
    return pictures.get(filename);
  }
  function preload(){
    for(const name of ['color1','color2','color3','su11'])load(name);
    for(let n=0;n<30;n++)load('su'+String(n).padStart(2,'0'));
  }
  // The three front views carry the reference finishes. Use their light ramps
  // for the rotating body panels; grey trim, tyres and glass stay neutral.
  // Wheel masks in quarter-size frame coordinates. Keep the alloy neutral as
  // the body colour changes. Each triplet is centre X, centre Y, projected radius X.
  const rims=[
    [],[174,127,5,209,123,3],[187,128,3,200,123,1],[],
    [112,124,2,121,128,3],[100,124,4,138,128,6],[95,124,5,149,127,8],[86,124,8,170,127,11],
    [83,125,9,181,127,12],[81,125,11,191,127,13],[81,126,13,211,126,14],[84,127,13,220,126,14],
    [98,127,14,229,125,13],[112,128,14,229,125,11],[135,128,12,225,124,9],[155,128,9,217,123,7],
    [173,128,7,206,123,4],[182,128,4,200,124,3],[],[103,124,3,124,128,4],
    [93,124,5,143,128,8],[84,125,8,162,127,10],[77,126,10,183,127,13],[76,126,11,192,127,14],
    [76,127,13,207,127,14],[83,127,14,220,126,14],[93,127,14,227,124,13],[115,127,14,228,124,11],
    [128,128,13,226,123,9],[149,128,10,220,122,7]
  ];
  function paintSurface(ctx,w,h,paint,id){
    const [lo,,high]=profiles[id], wheels=rims[id];
    const data=ctx.getImageData(0,0,w,h),a=data.data;
    for(let i=0;i<a.length;i+=4){
      const r=a[i],g=a[i+1],b=a[i+2],sat=r-g;
      if(!a[i+3]||sat<5||b<=g+2||r<b-7)continue;
      const amount=Math.min(1,(sat-4)/20,(b-g-2)/10);
      const light=.62*r+.38*g;
      const reflect=Math.max(0,(light-175)/80);
      const tone=clamp((light+14)/155,.05,1);
      const x=(lo-12+i/4%w)*.25,y=(high-5+Math.floor(i/(4*w)))*.25;
      let wheel=false;
      if(y>106)for(let j=0;j<wheels.length;j+=3){
        if(((x-wheels[j])/(wheels[j+2]+.5))**2+((y-wheels[j+1])/15)**2<=1){wheel=true;break}
      }
      const k=wheel?2:paint;
      let R,G,B;
      if(k===0){
        R=7+227*reflect*reflect;
        G=Math.min(246,44+light*1.08);
        B=Math.min(255,92+light*.95);
      }else if(k===1){
        R=Math.min(254,128+light*1.04);
        G=4+.665*light+70*reflect;
        B=2+.435*light+116*reflect;
      }else{
        R=G=B=wheel?light*1.22+6:light*.82+45*tone+14;
        B+=3;G+=1;
      }
      const f=amount*Math.min(1,light/38);
      a[i]=r+(R-r)*f;a[i+1]=g+(G-g)*f;a[i+2]=b+(B-b)*f;
    }
    ctx.putImageData(data,0,0);
  }
  function texture(id,paint){
    const key=id+':'+paint;
    if(textures.has(key))return textures.get(key);
    const src=load(id===0?'color'+(paint+1):'su'+String(id).padStart(2,'0'));
    if(!src.naturalWidth)return null;
    const [left,right,high,base]=profiles[id],w=right-left+24,h=base-high+12;
    const view=document.createElement('canvas');view.width=w;view.height=h;
    const ctx=view.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(src,left-12,high-5,w,h,0,0,w,h);
    if(id!==0){
      try{paintSurface(ctx,w,h,paint,id)}
      catch{ // Local file origins can prohibit readback; the packed build uses embedded assets.
        ctx.clearRect(0,0,w,h);
        ctx.filter=['hue-rotate(210deg) brightness(1.15)','hue-rotate(43deg) brightness(1.2)','grayscale(1) brightness(1.4)'][paint];
        ctx.drawImage(src,left-12,high-5,w,h,0,0,w,h);
      }
    }
    ctx.save();ctx.globalCompositeOperation='source-atop';ctx.translate(12-left,5-high);
    vehicleTrim.studio(ctx,'R71',id);
    ctx.restore();
    if(textures.size>=34)textures.delete(textures.keys().next().value);
    textures.set(key,view);
    return view;
  }
  function draw(yaw,paint,moving=false){
    const id=moving?11:frame(yaw), src=texture(id,paint);
    if(!src)return;
    const ratio=moving?.245:scale;
    const y=moving?-src.height*ratio+2:top-5*ratio;
    c.drawImage(src,(moving?0:632)-src.width*ratio/2,y,src.width*ratio,src.height*ratio);
  }
  function platforms(g,yaw){
    const id=frame(yaw),[l,r,high,base,...ys]=profiles[id];
    const w=(r-l)*scale,dx=w/ys.length;
    for(let j=0;j<ys.length;j++){
      const x=632-w/2+dx*j;
      const y=top+ys[j]*scale;
      g.platform('car-'+j,x,y,dx+.5,6);
    }
  }
  // The tracking shot uses the actual side view selected for this drive.
  // Wheel centres are in the cropped 890 × 267 texture, not screen space.
  function tracking(paint,width,travel){
    const src=texture(11,paint);
    if(!src)return false;
    const k=width/src.width;
    c.save();c.scale(k,k);c.translate(-src.width/2,-260);
    c.drawImage(src,0,0);
    for(const [x,y] of [[163,204],[706,203]]){
      c.save();c.translate(x,y);
      c.beginPath();c.arc(0,0,49,0,2*Math.PI);c.clip();
      c.rotate(travel/(60*k));
      c.drawImage(src,x-52,y-52,104,104,-52,-52,104,104);
      c.restore();
    }
    c.restore();
    return true;
  }
  function drawFrame(id,paint,x,base,width){
    const src=texture(id,paint);
    if(!src)return;
    const k=width/(profiles[id][1]-profiles[id][0]);
    c.drawImage(src,x-src.width*k/2,base-(src.height-7)*k,src.width*k,src.height*k);
  }
  return {frame,platforms,draw,drawFrame,profiles,tracking,preload};
})();

// Source photo set 77785. Black has 36 views, other paints have just
// the catalogue angle. Use original colours.
const v800Studio=(()=>{
  const profiles=[
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 10, 22],
    [334, 787, 257, 562, 96, 66, 28, 6, 3, 1, 0, 0, 0, 1, 6, 22],
    [373, 756, 257, 564, 73, 58, 17, 4, 2, 1, 0, 0, 0, 1, 3, 28],
    [416, 774, 257, 556, 67, 24, 3, 2, 1, 0, 0, 0, 1, 2, 18, 67],
    [413, 818, 256, 564, 27, 4, 2, 0, 0, 0, 0, 2, 5, 16, 54, 76],
    [381, 859, 256, 564, 20, 7, 1, 0, 0, 0, 1, 3, 7, 29, 68, 97],
    [347, 892, 256, 563, 19, 8, 2, 0, 0, 0, 1, 4, 10, 34, 72, 95],
    [311, 923, 256, 560, 17, 8, 2, 0, 0, 1, 2, 5, 14, 40, 76, 96],
    [267, 953, 255, 561, 16, 8, 4, 0, 0, 0, 2, 7, 17, 44, 79, 97],
    [227, 974, 254, 557, 15, 8, 4, 1, 0, 0, 2, 8, 21, 50, 85, 100],
    [213, 987, 254, 553, 11, 6, 2, 0, 0, 0, 1, 8, 25, 56, 90, 103],
    [193, 990, 252, 548, 9, 4, 2, 0, 1, 1, 2, 8, 27, 60, 96, 105],
    [190, 992, 251, 538, 6, 2, 0, 0, 0, 0, 3, 8, 25, 62, 95, 107],
    [194, 987, 248, 548, 4, 2, 0, 0, 1, 2, 4, 10, 23, 55, 91, 108],
    [195, 977, 246, 548, 4, 0, 0, 0, 1, 3, 5, 11, 21, 48, 86, 109],
    [197, 949, 241, 553, 7, 1, 0, 0, 2, 5, 8, 13, 21, 41, 79, 113],
    [217, 908, 238, 556, 10, 2, 0, 0, 1, 3, 7, 11, 19, 33, 68, 114],
    [251, 866, 236, 559, 11, 4, 1, 0, 0, 1, 5, 10, 17, 28, 58, 102],
    [298, 821, 234, 561, 20, 6, 2, 1, 0, 0, 2, 6, 13, 23, 44, 99],
    [336, 790, 234, 560, 34, 6, 2, 1, 1, 0, 1, 2, 6, 16, 34, 91],
    [385, 771, 234, 561, 41, 4, 2, 1, 0, 0, 0, 1, 2, 5, 28, 100],
    [425, 764, 233, 560, 54, 5, 1, 0, 0, 0, 0, 0, 1, 2, 5, 48],
    [419, 853, 234, 560, 98, 32, 12, 3, 1, 0, 0, 0, 1, 2, 5, 22],
    [375, 911, 235, 560, 97, 45, 22, 12, 5, 1, 0, 0, 0, 2, 5, 13],
    [323, 959, 237, 559, 112, 60, 28, 16, 9, 4, 1, 0, 1, 1, 4, 11],
    [274, 988, 240, 554, 112, 72, 35, 18, 11, 6, 3, 1, 0, 0, 3, 10],
    [240, 995, 244, 551, 110, 80, 42, 19, 10, 6, 2, 0, 0, 0, 1, 6],
    [220, 992, 247, 547, 106, 85, 47, 20, 9, 5, 2, 0, 0, 0, 1, 5],
    [205, 990, 250, 545, 105, 91, 53, 23, 8, 3, 1, 0, 0, 0, 1, 5],
    [198, 989, 251, 540, 106, 93, 59, 27, 9, 3, 1, 0, 0, 1, 2, 7],
    [192, 986, 253, 538, 105, 94, 61, 28, 8, 2, 1, 0, 0, 0, 3, 7],
    [193, 976, 254, 544, 103, 94, 61, 29, 8, 2, 1, 0, 1, 2, 5, 10],
    [200, 950, 255, 554, 100, 88, 56, 26, 9, 2, 0, 0, 1, 4, 8, 14],
    [217, 916, 256, 554, 97, 84, 50, 21, 7, 2, 0, 0, 1, 4, 9, 16],
    [240, 880, 256, 559, 96, 81, 47, 18, 8, 2, 0, 0, 1, 4, 10, 18],
    [276, 840, 256, 560, 96, 77, 41, 13, 6, 2, 0, 0, 1, 4, 10, 20],
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 9, 21],
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 9, 21],
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 9, 21],
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 9, 21],
    [288, 828, 256, 560, 96, 76, 39, 12, 5, 2, 0, 0, 1, 3, 9, 21]
  ];
  const colors=['星耀黑','凌云墨白','破晓金黑','瑞雪银红','曜日金棕','云水天青'];
  const photos=[];
  function photo(i){
    if(!photos[i]){
      const im=photos[i]=new Image();
      im.src=siteUI.asset('car-v'+String(i).padStart(2,'0')+'.webp');
    }
    return photos[i];
  }
  function preload(){photo(37);for(let i=-6;i<=12;i++)photo((36+i)%36)}
  const frame=(angle,paint)=>paint?35+paint:(Math.round(angle*18/Math.PI)%36+36)%36;
  const panels=new Map();
  function draw(id,x,y,width){
    const [l,r,t,b]=profiles[id],k=width/(r-l),im=photo(id);
    const w=r-l+10,h=b-t+10;
    if(!im.naturalWidth)return;
    if(!panels.has(id)){
      // Clip nameplates to the vehicle silhouette even at grazing angles.
      const panel=document.createElement('canvas');
      panel.width=w;panel.height=h;
      const ctx=panel.getContext('2d');
      ctx.drawImage(im,l-5,t-5,w,h,0,0,w,h);
      ctx.globalCompositeOperation='source-atop';
      ctx.translate(5-l,5-t);vehicleTrim.studio(ctx,'M86',id);
      if(panels.size>=12)panels.delete(panels.keys().next().value);
      panels.set(id,panel);
    }
    c.drawImage(panels.get(id),x-w*k/2,y-(h-5)*k,w*k,h*k);
  }
  return {draw,colors,frame,profiles,preload};
})();
