'use strict';
// The paged showroom, road encounters and drive handoffs share one catalogue.
const carFleet=(()=>{
  const sport={brand:'菲斯特',model:'菲斯特 锋澜',year:'2026 款',
    trims:['风尚版','劲驰版','巅峰版'],prices:[26.8,31.8,36.8],
    colors:['潮汐青','烈阳橙','玄岩灰']};
  const van={brand:'贝飞特',model:'贝飞特 云轩',year:'2026 款',
    trims:['雅致版','行政版','领航版'],prices:[45.8,55.8,66.8],
    colors:['曜夜黑','霜银白','流金黑','丹红银','檀棕金','云天青']};
  const saloon={brand:'埃努斯',model:'埃努斯 君冕'};
  const photos=new Map();
  function photo(key){
    if(!photos.has(key)){
      const img=new Image();
      img.src=siteUI.asset('fleet-'+key+'.webp');photos.set(key,img);
    }
    return photos.get(key);
  }
  // [source X,Y,width,height, 12 heights on the opaque upper silhouette].
  const atlas={
    'fastback':[
      [66, 29, 1314, 557, 213, 173, 165, 98, 37, 12, 1, 0, 3, 15, 54, 123],
      [28, 633, 1400, 444, 115, 66, 29, 8, 1, 0, 9, 47, 108, 140, 149, 178]
    ],
    'van':[
      [54, 74, 1167, 585, 218, 176, 99, 40, 16, 5, 0, 0, 2, 9, 22, 41],
      [27, 731, 1194, 477, 18, 0, 5, 3, 3, 3, 7, 17, 50, 107, 165, 191]
    ],
    'saloon':[
      [35, 71, 1059, 435, 163, 138, 129, 68, 21, 7, 1, 0, 1, 10, 41, 106],
      [24, 551, 1075, 440, 108, 45, 11, 1, 0, 1, 8, 23, 74, 131, 141, 168],
      [25, 1052, 1077, 331, 122, 106, 99, 74, 27, 4, 0, 0, 4, 28, 69, 94]
    ],
    'fastback-view':[
      [206, 27, 312, 225, 47, 40, 6, 2, 0, 0, 0, 0, 2, 6, 40, 47],
      [933, 27, 307, 224, 53, 44, 7, 3, 1, 0, 0, 1, 3, 7, 42, 52],
      [177, 295, 367, 229, 84, 50, 38, 9, 3, 1, 0, 0, 1, 3, 22, 58],
      [904, 295, 367, 229, 55, 50, 13, 3, 0, 0, 0, 2, 5, 16, 46, 69],
      [105, 565, 518, 232, 91, 74, 56, 36, 11, 3, 0, 0, 1, 6, 24, 56],
      [830, 565, 514, 231, 78, 54, 28, 6, 1, 0, 0, 2, 6, 18, 43, 68],
      [49, 837, 626, 226, 92, 74, 69, 51, 22, 6, 1, 0, 3, 12, 30, 57],
      [772, 837, 628, 226, 82, 72, 53, 25, 6, 0, 0, 0, 5, 16, 37, 62]
    ],
    'van-view':[
      [113, 37, 373, 315, 79, 46, 5, 2, 1, 0, 0, 1, 2, 5, 44, 78],
      [688, 29, 337, 320, 91, 18, 12, 10, 9, 4, 3, 9, 10, 12, 18, 86],
      [101, 393, 380, 303, 81, 70, 26, 7, 4, 1, 0, 0, 0, 2, 8, 34],
      [671, 384, 388, 312, 96, 40, 19, 12, 9, 8, 8, 0, 10, 13, 17, 57],
      [38, 746, 491, 274, 106, 83, 47, 19, 8, 4, 1, 0, 0, 3, 9, 18],
      [618, 739, 493, 286, 92, 64, 28, 16, 11, 8, 6, 6, 0, 9, 13, 40],
      [21, 1095, 530, 238, 95, 82, 54, 28, 12, 5, 2, 1, 2, 3, 0, 10],
      [589, 1090, 536, 243, 98, 80, 46, 21, 11, 7, 5, 4, 4, 0, 8, 14]
    ],
    'van-paint':[
      [70, 17, 650, 320, 122, 93, 49, 18, 8, 3, 0, 0, 1, 6, 13, 23],
      [812, 17, 653, 320, 122, 94, 49, 18, 8, 3, 0, 0, 2, 7, 14, 24],
      [70, 353, 651, 321, 122, 94, 50, 18, 8, 3, 1, 0, 2, 6, 13, 23],
      [813, 354, 652, 320, 122, 94, 49, 18, 8, 3, 0, 0, 2, 6, 13, 23],
      [70, 691, 651, 321, 124, 95, 50, 18, 8, 3, 1, 0, 2, 6, 14, 23],
      [813, 692, 652, 320, 122, 94, 49, 17, 8, 3, 0, 0, 2, 7, 13, 23]
    ],
    'fastback-alt':[
      [223, 13, 351, 251, 59, 56, 20, 6, 3, 1, 0, 1, 2, 4, 33, 54],
      [953, 13, 362, 250, 85, 53, 11, 4, 2, 0, 0, 0, 2, 5, 29, 53],
      [158, 284, 479, 245, 94, 78, 54, 26, 9, 3, 1, 0, 1, 5, 21, 60],
      [918, 285, 457, 240, 76, 47, 18, 6, 2, 0, 0, 0, 2, 11, 48, 60],
      [114, 545, 559, 231, 90, 75, 71, 40, 16, 5, 1, 0, 1, 8, 24, 53],
      [872, 545, 546, 230, 80, 55, 34, 8, 1, 0, 0, 1, 6, 18, 42, 66],
      [65, 797, 647, 210, 84, 69, 64, 46, 19, 3, 0, 0, 3, 13, 31, 52],
      [823, 796, 651, 214, 79, 69, 62, 30, 9, 2, 0, 0, 3, 12, 31, 54]
    ],
    'van-alt':[
      [132, 36, 369, 312, 76, 52, 11, 4, 2, 0, 0, 0, 0, 2, 8, 70],
      [719, 28, 359, 311, 84, 46, 16, 12, 11, 11, 1, 11, 11, 13, 15, 67],
      [80, 377, 462, 295, 112, 74, 42, 14, 8, 3, 1, 0, 1, 3, 9, 23],
      [699, 367, 442, 304, 84, 48, 21, 13, 9, 8, 8, 0, 9, 11, 14, 53],
      [45, 708, 519, 259, 101, 84, 49, 20, 9, 4, 1, 0, 1, 2, 7, 13],
      [648, 702, 518, 267, 98, 58, 25, 14, 10, 7, 6, 7, 2, 0, 12, 18],
      [27, 1023, 550, 238, 96, 82, 60, 30, 11, 4, 2, 2, 3, 0, 7, 12],
      [621, 1022, 555, 240, 94, 75, 43, 19, 8, 5, 4, 4, 4, 0, 8, 12]
    ],
  };
  function pose(key,index,mirrored=false){
    const [x,y,w,h,...roof]=atlas[key][index];
    if(mirrored)roof.reverse();
    return {key,index,x,y,w,h,mirrored,roof};
  }
  function orbit(key,height,order){
    // A leading minus mirrors both the image and its sampled roof.
    // A = cardinal views,
    // B = intermediate views, H = high-resolution gallery and driving views.
    const frames=order.split(' ').map(code=>{
      const [sheet,n]=code.replace('-','');
      return pose(key+({A:'-view',B:'-alt',H:''})[sheet],+n,code.startsWith('-'));
    });
    if(key==='van'){
      frames[0]=pose('van-paint',0);
      for(let i=1;i<6;i++)frames.push(pose('van-paint',i));
    }
    const profiles=frames.map(({w,h,roof})=>[0,height*w/h,0,height,...roof.map(v=>v*height/h)]);
    return {frames,profiles};
  }
  const fast=orbit('fastback',274,
    'H0 B2 A2 A0 -B0 -A2 -B2 -A4 -B4 -A6 -B6 H1 -B7 -A7 -B5 -A5 B3 -A3 B1 A1 -B1 A3 -B3 A5 B5 A7 B7 -H1 B6 A6');
  const people=orbit('van',306,
    'H0 B2 A2 B0 A0 -B0 -A2 -B2 -A4 -B4 -A6 -B6 H1 -B7 -A7 -B5 -A5 -B3 -A3 -B1 -A1 A1 A1 B1 A3 B3 A5 B5 A7 B7 -H1 B6 A6 B4 A4 H0');
  const prestige=[0,1,2].map(i=>pose('saloon',i));
  const finishes=new Map();
  function painted(f,img,paint){
    const key=f.key+'/'+f.index+'/'+paint;
    if(finishes.has(key))return finishes.get(key);
    const tex=document.createElement('canvas');tex.width=f.w;tex.height=f.h;
    const ctx=tex.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,f.x,f.y,f.w,f.h,0,0,f.w,f.h);
    try{
      const pixels=ctx.getImageData(0,0,f.w,f.h),a=pixels.data,len=a.length,warm=paint===1;
      for(let i=0;i<len;i+=4){
        if(!a[i+3])continue;
        const g=a[i+1],b=a[i+2];
        if(b-g>30)continue;
        const r=a[i],chroma=(g<b?g:b)-r;
        if(chroma<8)continue;
        const raw=(chroma-8)*.04,strength=raw>=1?1:raw;
        const shine=.57*g+.43*b;
        if(warm){
          a[i]=r+strength*(shine+chroma*.79-r);
          a[i+1]=g+strength*(r+.41*chroma-g);
          a[i+2]=b+strength*(r+.08*chroma-b);
        }else{
          a[i]=r+strength*(shine*.87-r);
          a[i+1]=g+strength*(shine*.92-g);
          a[i+2]=b+strength*(shine*.98-b);
        }
      }
      ctx.putImageData(pixels,0,0);
    }catch{
      // file: development builds may disallow pixel reads across files.
      ctx.filter=paint===1?'hue-rotate(181deg) saturate(1.8)':'grayscale(1)';
      ctx.clearRect(0,0,f.w,f.h);ctx.drawImage(img,f.x,f.y,f.w,f.h,0,0,f.w,f.h);
    }
    finishes.set(key,tex);return tex;
  }
  const mainContext=c;
  function draw(f,x,base,width,paint=0,travel=null,c=mainContext){
    const img=photo(f.key);
    if(!img.naturalWidth)return;
    const tex=paint?painted(f,img,paint):img;
    const sx=paint?0:f.x,sy=paint?0:f.y,k=width/f.w;
    c.save();c.translate(x,base);c.scale(f.mirrored?-k:k,k);c.translate(-f.w/2,-f.h);
    c.drawImage(tex,sx,sy,f.w,f.h,0,0,f.w,f.h);
    if(travel!==null){
      const executive=f.key==='saloon',mpv=f.key==='van';
      const wheels=executive?[[190,251,61],[850,254,61]]:mpv?[[246,383,74],[997,383,74]]:[[280,333,85],[1169,332,85]];
      for(const [cx,cy,r] of wheels){
        c.save();c.translate(cx,cy);
        c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
        c.rotate(travel/(k*(executive?81:mpv?96:112)));
        c.drawImage(tex,sx+cx-r,sy+cy-r,r*2,r*2,-r,-r,2*r,2*r);
        c.restore();
      }
    }
    c.restore();
  }
  const angleIndex=(yaw,n)=>(Math.round(yaw*n/(2*Math.PI))%n+n)%n;
  const sportFrame=yaw=>angleIndex(yaw,30);
  const studio={
    profiles:fast.profiles,frame:sportFrame,
    preload(){for(const key of ['fastback','fastback-view','fastback-alt'])photo(key)},
    drawFrame(id,paint,x,y,w){draw(fast.frames[id],x,y,w,paint)},
    draw(yaw,paint,moving=false){
      const id=moving?11:sportFrame(yaw),[,w,,h]=fast.profiles[id],k=moving?.245:.63;
      draw(fast.frames[id],moving?0:632,moving?0:108+h*k,w*k,paint);
    },
    platforms(g,yaw){
      const [,w,,,...ys]=fast.profiles[sportFrame(yaw)],dx=.63*w/ys.length;
      ys.forEach((v,i)=>g.platform('car-'+i,632-.315*w+dx*i,108+v*.63,dx+.5,6));
    },
    tracking(paint,width,travel,ctx){draw(fast.frames[11],0,0,width,paint,travel,ctx)}
  };
  const shuttle={
    profiles:people.profiles,colors:van.colors,
    frame:(angle,paint)=>paint?35+paint:angleIndex(angle,36),
    preload(){for(const key of ['van','van-view','van-alt','van-paint'])photo(key)},
    tracking(width,travel,reverse=false){draw(people.frames[reverse?30:12],0,0,width,0,travel)},
    draw(id,x,y,width){draw(people.frames[id],x,y,width)}
  };
  function preloadSaloon(){photo('alpine');photo('saloon')}
  function showSaloon(x,base,width,travel=0,ctx){draw(prestige[2],x,base,width,0,travel,ctx)}
  function landscape(snow,top){
    const img=photo('alpine');
    if(img.naturalWidth)c.drawImage(img,0,snow?627:0,1254,627,0,top,1280,720);
    const f=prestige[snow?1:0],width=740,base=top+515;
    c.save();c.translate(640,base);
    c.save();c.globalAlpha=.22;c.scale(1,-.54);draw(f,0,0,width);c.restore();
    c.save();c.rotate(snow?.052:-.052);c.scale(1,.087);
    const shadow=c.createRadialGradient(0,-205,110,0,-205,390);
    shadow.addColorStop(0,'#02050ce0');shadow.addColorStop(1,'#03081900');
    dot(0,-205,390,shadow);c.restore();
    draw(f,0,0,width);
    c.restore();
  }
  const driveRoof=luxury=>{
    const f=luxury?prestige[2]:fast.frames[11];
    return (f.h-f.roof[5])/f.w;
  };
  return {sport,van,saloon,studio,shuttle,showSaloon,preloadSaloon,landscape,driveRoof};
})();
