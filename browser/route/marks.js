'use strict';
// The same type, baselines and gestures are used on the cards and in the field guide.
const headlineMarks=(()=>{
  const carmine='#cb263b', ink='#232934', ash='#64717b', serif='Georgia, "Times New Roman", serif';
  const symbols={shout:'!~)=!',echo:'"=,:"',spin:'-\\|/o',army:'@+@~@',slash:'/?!//',pop:'[x]+x'};
  function mark(text,x,y,px,color=ink,angle=0,weight=600,font=mono){
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle=color;c.font=weight+' '+px+'px '+font;
    c.fillText(text,0,0);c.restore();
  }
  function walk(t){
    for(const side of [-1,1]){
      const reach=side*Math.cos(t),rise=Math.max(0,side*Math.sin(t));
      const x=side*4+reach*4;
      mark(side<0?'/':'\\',x*.65,-7-rise*1.5,12,side<0?ash:ink,reach*.28);
      mark('_',x+1,-6-3*rise,10,side<0?ash:ink,reach*.16);
    }
  }
  function pulse(t,start,duration){
    return t<=start||t>=start+duration?0:Math.sin(Math.PI*(t-start)/duration);
  }
  function shout(t,stride,red,hurt){
    const call=pulse(t,.50,.67)*(1-hurt);
    walk(stride);
    c.translate(0,-12-1.3*Math.abs(Math.sin(stride))-call);
    c.rotate(.10+.055*Math.cos(stride)-hurt*.37-call*.13);
    mark('-=',-12,-10,10,ash,.15);
    mark('...',-20,-11,8,ash,.08);
    mark('<',-8,-6,10);
    mark('!',0,-18,48,red,0,900,serif);
    mark('~',-1,-10,17,ink,0,900);
    mark('>',6,-9,11);
    c.translate(10,-9-call*7);c.rotate(.26-.52*call);
    mark('=',0,0,9);
    mark('<',5,0,17,ink,0,500);
    mark('|',10,0,16,red,0,800);
    mark('/',1,5,8);
    if(call>.04){
      c.globalAlpha*=call;
      mark(')',14,0,10,red);mark(')',17+call*2,0,15,red);
      mark('!',21+call*5,-6,15,red,.12);
    }
  }
  // The second quote copies the first one a quarter beat late.
  function echo(t,stride,red){
    for(let i=0;i<2;i++){
      const delay=i*.27,reply=pulse(t,.35+delay,.42)+pulse(t,1.6+delay,.42);
      c.save();
      c.translate((i? -1:1)*(8.5+2*reply),-8*reply);
      c.scale(.72,.8);
      walk(stride-delay*10);
      c.translate(0,-11-Math.abs(Math.sin(stride-delay*10)));
      c.rotate(.08-.20*reply);
      mark(',',0,-9,55,i?ink:red,Math.PI,900,serif);
      mark('=',0,-7,14,i?red:ink);
      mark(i?'<':'>',i?-8:8,-4,10,ash);
      if(reply>.05){
        c.globalAlpha*=reply;
        mark('"',2,-36-reply*4,14,i?ink:red,.18);
      }
      c.restore();
    }
  }
  function spin(t,stride,red){
    // Briefly stall part-way through the rotation, then catch up.
    const progress=t<1.1?t:t<1.58?1.1:t<1.9?1.1+(t-1.58)*2.5:t;
    const phase=Math.floor(progress*14)*Math.PI/6;
    for(let i=0;i<4;i++){
      const u=i/3,dy=Math.sin(progress*9+i);
      mark(i?'o':'.',-27+7.5*i,-6-u*2+dy*2,9+1.5*i,i===2?red:ash);
    }
    c.translate(9,-19+2*Math.sin(progress*9));
    for(let i=0;i<10;i++){
      const a=phase-i*Math.PI/6;
      c.save();c.globalAlpha*=1-i*.084;
      mark('-',12*Math.cos(a),12*Math.sin(a),11,i<4?red:ink,a,900);
      c.restore();
    }
    mark(t>=1.1&&t<1.58?'!':'%',0,0,13,ink);
  }
  function army(t,stride,red,hurt,face){
    for(let i=2;i>=0;i--){
      const wave=pulse(t,.32+i*.22,.72);
      c.save();c.translate(-i*(9+5*wave),-3*wave);
      c.scale(1-i*.19,1-i*.19);c.globalAlpha*=1-i*.34;
      walk(stride-i*.77);
      c.translate(4,-24-1.5*Math.abs(Math.sin(stride-i*.77)));
      c.scale(face,1); // Always keep the @ readable when changing direction.
      mark('@',0,0,31,i?ink:red,face*.13,800);
      if(!i)mark(face>0?'>':'<',face*15,4,11,ink);
      c.restore();
    }
  }
  function slash(t,stride,red,hurt,face){
    const wind=pulse(t,.20,.78);
    const swing=pulse(t,.98,.35);
    walk(stride);
    c.translate(-3*wind+5*swing,-14-Math.abs(Math.sin(stride)));
    mark('>',-6,-4,13,ink,-.24);
    mark('#',-1,-11,16,ink,.1);
    mark('=',9,-14,10,ash,-.17);
    c.save();c.scale(face,1);mark('?',-4*face,-25,21,ink,.22*face,900,serif);c.restore();
    c.translate(6,-7);
    for(let i=2;i>=0;i--){
      if(i&&!swing)continue;
      c.save();c.rotate(-.24*wind+.94*swing-i*.15);
      c.globalAlpha*=i?.22/i:1;
      mark('/',0,-5,49,red,0,900);
      c.restore();
    }
  }
  function pop(t,stride,red){
    const dodge=pulse(t,.84,.83);
    const appear=1-pulse(t,1.94,.38)*.78;
    c.translate(-6*dodge,-22+Math.sin(stride*.42)*3-10*dodge);
    c.rotate(-.13*dodge);
    c.scale(appear,appear);
    mark('[',-14,0,27,ink,0,400);mark(']',14,0,27,ink,0,400);
    mark('x',0,-2,30,red,Math.PI*dodge,800);
    mark('_',-6,11,11,ash,.46);mark('_',5,10,11,ash,-.48);
    if(t>.36&&t<1.92){
      c.globalAlpha*=pulse(t,.36,1.56);
      const x=23-14*pulse(t,.36,1.4)+6*dodge;
      mark('^',x,11+11*dodge,14,ink,-.62);
      mark('\\',x+3,15+11*dodge,12,ink);
    }
  }
  const poses={shout,echo,spin,army,slash,pop};
  function draw(id,x,y,time,face=1,scale=1,hurt=0,flash=false){
    c.save();c.translate(x,y);c.scale(face*scale,scale*(1-.2*hurt));
    if(hurt){c.translate(-5*hurt,0);c.rotate(-.23*hurt)}
    c.textBaseline='middle';c.textAlign='center';
    poses[id](time%2.65,time*11,flash?'#f78a82':carmine,hurt,face);
    c.restore();
  }
  return {draw,symbols};
})();
