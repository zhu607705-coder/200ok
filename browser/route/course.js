'use strict';

// The lit edges below are the actual landing surfaces. No separate set of
// invisible collision rectangles is used in the night and mountain stages.
function createTestCourse(g,s){
  const images={};
  for(const key of ['gold-black','sliver-purple','car-paint']){
    const img=images[key]=new Image();
    img.src=siteUI.asset('zunjie-s800-'+key+'.webp');
  }
  const cyan='#79f4fb',gold='#ffd18a',purple='#cfb1ff';
  function tint(){return s.scene==='track'?cyan:s.scene==='snow'?purple:gold}
  const mod=(x,n)=>(x%n+n)%n;
  const ramp=(a,b,...stops)=>{
    const fill=c.createLinearGradient(0,a,0,b);
    stops.forEach((v,i)=>fill.addColorStop(i/(stops.length-1),v));
    return fill;
  };
  function light(x,y,r,ink){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,ink);glow.addColorStop(1,ink.slice(0,7)+'00');
    dot(x,y,r,glow);
  }
  function build(){
    if(s.scene==='gallery')return;
    let bars;
    const lift=Math.round(Math.sin(s.clock*1.1)*34);
    if(s.scene==='track')bars=[[65,486,280],[904,486,302],[416,371,444],[121,303+lift,177],[981,303-lift,177]];
    if(s.scene==='summit')bars=[[44,486,220],[348,434,595],[1014,486,220],[48,304,195],[1070,304,160],[520,151,218]];
    if(s.scene==='snow')bars=[[96,455+lift,243],[430,490,420],[943,455-lift,243],[270,286,181],[831,286,181],[519,196,243]];
    bars.forEach(([x,y,w],i)=>g.platform('road-'+i,x,y,w,10));
  }
  function circuit(t){
    box(0,0,1280,624,0,ramp(0,410,'#091427','#183553','#294e68','#0c1b31'));
    light(656,194,386,'#59edff4d');
    // Vanishing-point gantry. The moving strips progress in perspective.
    for(let side of [-1,1]){
      for(const i of [0,1,2]){
        const y=30+i*54;
        line(640+side*678,y,640+side*164,269+i*12,'#152539',17);
        line(640+side*678,y-5,640+side*164,264+i*12,'#547292',2);
        for(let n=0;n<9;n++){
          const a=mod((t*.18+n/9),1)**2;
          line(640+side*(164+a*511),263+i*12-a*(239-i*42),
               640+side*(169+a*537),260+i*12-a*(252-i*42),i===1?'#ffdc84':'#72f4fd',1+4*a);
        }
      }
      for(let n=0;n<9;n++){
        const k=(n/8)**2,x=640+side*(185+k*493);
        const y=222-149*k;
        line(x,y,x,342,'#0d1c31',8+16*k);
        line(x-side*4,y+4,x-side*4,308,'#6db5e185',1.2+2*k);
        line(x,y+32,x,306,'#ffcf65',1+2.2*k);
      }
    }
    for(let i=0;i<11;i++){
      const x=90+i*114;
      box(x,300,101,34,3,'#081929');
      for(let j=0;j<6;j++)box(x+8+j*14,308,8,2,1,(i+j)%4?'#73c1d9':'#ffb667');
    }
    box(0,340,1280,260,0,ramp(340,624,'#40738a','#142941','#071827','#0b172a'));
    for(let i=-12;i<=12;i++)line(640+i*29,341,640+i*179,632,'#79ecff29',1.5);
    for(let i=0;i<10;i++){
      const a=mod(i*.1+t*.16,1)**2;
      const y=340+a*290;
      line(0,y,1280,y,'#73d6f920',1+a);
    }
    c.save();c.translate(640,351);c.scale(1,.074);dot(0,0,319,'#06111bba');c.restore();
    c.save();c.translate(640,349);c.scale(1.25,1.25);c.translate(-632,-275);
    su7Studio.draw(.2*Math.sin(t*.5),g.status().paint);
    c.restore();
    for(let i=0;i<105;i++){
      const x=mod(i*167.91-t*(106+i%11),1300);
      const y=mod(i*41.7+t*(522+i%7*23),666);
      line(x,y,x-3,y+13,'#d0f0ff4f',.7);
    }
  }
  function mountain(t){
    const snow=s.scene==='snow';
    const img=images[snow?'sliver-purple':'gold-black'];
    box(0,0,1280,624,0,'#181826');
    if(img.naturalWidth){
      c.drawImage(img,0,-62,1280,720);
      vehicleTrim.flagship(c,snow?'snow':'summit',0,-62,1280,720);
    }
    box(0,0,1280,624,0,ramp(0,590,snow?'#1e1136bd':'#090f1cc7',
      snow?'#24173665':'#08112938',snow?'#21163966':'#17122628','#121523cd'));
    box(0,430,1280,194,0,ramp(430,624,'#080e1c00','#121526de','#0c1020'));
    const n=snow?96:41;
    for(let i=0;i<n;i++){
      const x=mod(i*133.74-(snow?t*(35+i%19):0),1280);
      const y=mod(i*75.13+(snow?t*(51+i%41):0),601);
      c.save();c.globalAlpha=.36+.29*Math.sin(t*1.64+i*12.4);
      if(snow)line(x,y,x-1.6,y+3.2,'#f8edff',1.1+i%3*.5);
      else if(y<314)dot(x,y,.8+i%2*.4,'#ffe6b7');
      c.restore();
    }
    // The beam of each headlight moves with the surface lighting.
    const x=snow?993:362,y=snow?323:278;
    light(x,y,83+14*Math.sin(t*2.1),snow?'#c9dcff6a':'#ffda9662');
    for(let i=0;i<4;i++){
      const x=mod(1460*i/4-t*200,1460)-157;
      line(x,544+i*13,x+102,544+i*13,tint()+'38',1.1);
    }
  }
  function deck(b,i){
    const x=b.x,y=b.y,w=b.w,color=tint();
    // Slim metal surfaces leave the car and the player's feet readable.
    box(x,y,w,13,3,'#11192cf0','#070f21',1.5);
    line(x+2,y,x+w-2,y,color,2.5);
    line(x+4,y+4,x+w-4,y+4,color+'54');
    for(let j=0;j<Math.floor(w/33)-1;j++){
      const k=x+24+j*33;
      line(k,y+7,k-3,y+11,'#8e99b657',1.6);
    }
    for(let k of [x+5,x+w-5])box(k-2,y-1,5,7,1,'#eef8ff');
    if(i>2&&s.scene==='track')label('↕',x+w*.5,y+8,12,color,'center',750);
  }
  function draw(){
    const circuitView=s.scene==='track'||s.scene==='gallery';
    if(circuitView)circuit(s.clock+s.idleTime);
    else mountain(s.clock+s.idleTime);
    const car=circuitView?'大米 R71':'尊戒 L86';
    const location={track:'雨夜试车场',summit:'星夜雪山',snow:'破晓冰原'}[s.scene];
    box(0,0,1280,85,0,ramp(0,85,'#0509139c','#05091300'));
    box(38,24,5,31,2,tint());
    label(car,56,40,23,'#fff','left',700);
    label(location||'雨夜试车场',1229,40,18,tint(),'right',600);
    g.platforms.filter(b=>b.id.startsWith('road-')).forEach(deck);
    box(0,619,1280,5,0,tint());
    if(s.move==='overtake'&&s.mode==='attack'){
      const img=images['car-paint'];
      const y=s.target.y;
      c.save();c.translate(s.car,y);
      for(let j=0;j<4;j++)line(-65,-17-j*13,-263,-17-j*13,'#ff514991',3-j*.5);
      if(s.phase===2&&img.naturalWidth){
        c.scale(-1,1);c.drawImage(img,-189,-149,388,218);
        vehicleTrim.flagship(c,'rear',-189,-149,388,218,true);
      }
      else su7Studio.draw(0,g.status().paint,true);
      c.restore();
    }
  }
  return {draw,build};
}
