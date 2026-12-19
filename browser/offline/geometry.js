'use strict';
// World edges and HUD tracks share these CSS pixel measurements. Every
// one-way surface is sampled on the physics clock, even between renders.
const trackEdges=(()=>{
  function meter(){
    const compact=W<650,short=layout.short;
    const cx=compact?W*.5:W*.555,top=layout.shell+(compact?157:short?19:45);
    const w=Math.min(compact?W-24:W*.43,486);
    const size=Math.min(w*(compact?.245:.31),(valley.ground()-top)/(short?2.5:2.95),145);
    const cy=top+size+(short?18:compact?30:40);
    const y=cy+(short?12:24);
    return {cx,top,w,size,cy,y,by:y+(short?29:46),short};
  }
  function hud(){
    const sw=W<540,cy=layout.shell+(layout.short?19:32),x=sw?16:40;
    const w=Math.min(312,W*.38);
    return {sw,cy,x,w,trackY:cy+14};
  }
  function diagnostic(){
    const left=Math.max(17,valley.X(66)),tiny=W<590,small=layout.short||tiny;
    const top=layout.shell+(layout.short?14:26),size=layout.short?18:tiny?22:27;
    const y=top+size*.55,right=W-Math.max(16,valley.X(58));
    const listY=Math.min(y+size+(small?34:50),valley.Y(193)-56);
    const lines=['检查网线与路由器','重新连接到 Wi-Fi 网络','运行网络诊断'];
    const fs=layout.short?11:tiny?13:15,limit=Math.max(142,Math.min(280,W*.44));
    const items=[];
    if(!layout.short||!['diagnose','meter'].includes(valley.data.stage)){
      c.save();c.font='500 '+fs+'px '+sans;
      lines.forEach((str,i)=>{
        const yy=listY+i*(layout.short?20:tiny?26:31);
        items.push({x:left+25,y:yy,top:yy+fs*.64,str,fs,w:Math.min(limit,c.measureText(str).width)});
      });
      c.restore();
    }
    const signalX=right-(small?78:124),signalW=small?22:36;
    return {left,tiny,small,size,y,right,listY,items,signalX,signalW};
  }
  function cable(){
    const {X,Y,scale,data:a}=valley,k=scale();
    const connected=clamp((a.t-a.connectedAt)/.26,0,1)||0;
    const rx=X(293),ry=Y(12);
    const start=X(138),x=X(201)+(rx-33*k-X(201))*connected;
    const y=Y(41)+(1-connected)*Math.sin(a.t*4)*k;
    const wire=[[start,Y(162)],[start,Y(81)],[start+8*k,Y(81)],[start+8*k,Y(55)],
      [start+24*k,Y(55)],[start+24*k,y],[x-17*k,y]];
    return {wire,rx,ry,start,x,y,connected};
  }
  function drift(i){
    const a=valley.data,s=valley.scale();
    const altitude=valley.isBattle()?[152,261,352,437][i]:
      a.stage==='diagnose'||a.stage==='meter'?466+i*11:333+(i*71)%118;
    const x=((W+120)*3+W*(.16+i*.30)-a.t*5-a.road*.026)%(W+120)-40;
    return {x,y:valley.Y(altitude),size:.59*s};
  }
  function feishu(){
    const bar=W<700?52:72,start=bar+(W<700?0:Math.min(250,W*.22));
    const tx=start+(W<700?13:26);
    return {bar,start,tx,bw:Math.min(348,W-tx-65),y:layout.shell+98};
  }
  function lines(){
    const list=[],a=valley.data,k=valley.scale();
    const add=(id,x,y,w,carry=false)=>{
      if(w<2||x+w<0||x>W)return;
      list.push({id,x:550+(x+w/2-W/2)/valley.ux(),w:w/valley.ux(),
        h:(valley.ground()-y)/k,carry,bar:true});
    };
    add('toolbar',0,layout.shell-1,W);
    if(['cable','wifi','dns','diagnose','meter'].includes(a.stage)){
      const g=diagnostic();
      g.items.forEach((v,i)=>add('underline'+i,v.x,v.top,v.w));
      for(let i=0;i<3;i++)add('signal'+i,g.signalX+i*(g.signalW+4),g.y-4,g.signalW);
      const d=cable();
      add('router',d.rx-42*k,d.ry-32*k,84*k);
      add('switch',d.rx+8*k,d.ry-43*k,14*k);
      add('rj45',d.x-22*k,d.y-8*k,27*k,true);
      for(let i=1;i<d.wire.length;i++){
        const [l,h]=d.wire[i-1],[r,j]=d.wire[i];
        if(h===j)add('cable'+i,Math.min(l,r),j-2*k,Math.abs(l-r));
      }
      if(a.stage==='meter'){
        const test=meter();
        add('speed',test.cx-test.w/2,test.by,test.w*a.test.progress);
      }
    }
    if(valley.isBattle()){
      const h=hud();
      add('balance',h.x,h.trackY,h.w*a.stagger/48);
      for(let i=0;i<a.life;i++)add('hp'+i,W-h.x-10-i*14,h.trackY,10);
      for(const t of a.hazards){
        if(t.kind==='error')add('packet'+t.id,valley.X(t.x-t.w/2),valley.Y(t.h+t.height),t.w*valley.ux(),true);
      }
    }
    if(a.stage==='feishu'){
      const f=feishu();
      add('chat-title',f.start,layout.shell+58,W-f.start);
      if(!layout.short){
        add('chat',f.tx+46,f.y+9,f.bw);
        add('plugin',f.tx+46,f.y+56,f.bw);
      }
      add('weak',valley.X(396),valley.Y(54),304*valley.ux());
    }
    if(!['feishu','farewell','story','reconnect','defeat'].includes(a.stage)){
      for(let i=0;i<4;i++){
        const d=drift(i);
        add('drift'+i,d.x-21*d.size,d.y,42*d.size,true);
      }
    }
    return list;
  }
  return {lines,diagnostic,drift,cable,meter,hud,feishu};
})();
