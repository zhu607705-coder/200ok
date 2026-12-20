'use strict';
// Plate anchors in the studios' 1200 x 800 coordinate space. Edge-on frames
// have no visible plate. Keep registration independent of camera/paint/zoom.
const vehicleTrim=(()=>{
  const coupe=[
    [363,486,80,392],[446,486,91,465],[527,486,97,537],[617,483,99,616],
    [693,484,98,684],[807,482,90,785],[860,480,82,832],[950,478,65,913],
    [986,477,52],[1020,475,46],null,null,null,null,
    [273,501,65],[355,500,79],[446,497,91],[499,497,96],[613,496,99],[729,494,96],
    [834,492,87],[917,490,73],[986,486,53],[1018,483,42],null,null,null,
    [211,489,39],[248,489,54],[323,487,72,356]
  ];
  const van=[
    [392,465,77],[465,466,87],[528,467,91],[600,468,93],[678,468,91],[738,467,86],
    [792,466,80],[847,465,71],[909,463,58],[955,460,46],[974,458,29],
    null,null,null,null,
    [235,383,41],[289,384,61],[355,384,76],[427,385,86],[480,385,92],[543,385,96],
    [595,385,95],[713,385,91],[795,384,83],[875,384,69],[935,383,53],[968,382,36],
    null,null,null,null,null,
    [212,458,34],[251,460,57],[304,462,64],[371,465,76]
  ];
  function tag(ctx,x,y,w,h,text,bg='#182230',color='#f9fafa'){
    ctx.fillStyle=bg;
    ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,Math.min(3,h/5));ctx.fill();
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.round(h*.64)+'px Arial,sans-serif';
    ctx.fillText(text,x,y+.5,w*.85);
  }
  function studio(ctx,model,frame){
    const mpv=model==='M86';
    const loc=mpv?van[frame>=36?0:frame]:coupe[frame];
    if(!loc)return;
    const [x,y,w,emblem]=loc;
    ctx.save();
    tag(ctx,x,y,w,mpv?34:36,model);
    if(mpv){
      const rear=frame>=15&&frame<=26;
      const span=w/94;
      const slant=rear?Math.min(1,Math.abs(frame-21)/5):0;
      tag(ctx,x,y-(rear?31:84),(rear?170:145)*span,16,'Z U N J I E','#bfc3cd','#28323e');
      if(rear){
        const offset=frame<=21?1:-1;
        tag(ctx,x+offset*slant*14,y+37,(282-slant*33)*span,15,'M 8 6','#202432','#b9c8da');
      }else{
        tag(ctx,x,y-46,22*span,40,'Z','#202432');
      }
    }else if(frame>=14&&frame<=23){
      const shift=(18-frame)*3;
      tag(ctx,x+shift,y-92,w*1.31,16,'D A M I','#42122a','#ffcab8');
      tag(ctx,x+shift,y-53,w*2.19,14,'R 7 1','#411629','#fad8d6');
    }else if(emblem){
      tag(ctx,emblem,y-48,21,11,'//','#192234');
    }
    ctx.restore();
  }
  function flagship(ctx,view,x=0,y=0,w=1920,h=1080,mirror=false){
    ctx.save();ctx.translate(x,y);ctx.scale(w/1920,h/1080);
    if(view==='rear'){
      ctx.save();ctx.translate(1483,624);if(mirror)ctx.scale(-1,1);
      tag(ctx,0,0,86,45,'L86');
      ctx.restore();
      tag(ctx,1478,480,110,18,mirror?'//':'Z U N J I E','#421328','#ffd1bf');
      tag(ctx,1094,438,66,16,mirror?'//':'L86','#63584f');
      tag(ctx,1465,558,198,14,mirror?'//':'L 8 6','#13151c');
    }else if(view==='snow'){
      tag(ctx,1493,648,73,43,'L86');
      tag(ctx,496,507,44,14,'//','#424250');
    }else{
      tag(ctx,523,573,115,52,'L86');
      tag(ctx,1455,449,39,14,'//','#54463c');
    }
    ctx.restore();
  }
  return {studio,flagship};
})();
