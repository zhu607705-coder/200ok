// 16-unit custom lettering. The dot at the top of 之 is a cursor.
function gameTitle(style,x,y,w,ink,accent){
  c.save();c.translate(x,y);c.scale(w/1080,w/1080);
  const chars=[...'点击之外'],cn='"PingFang SC","Heiti SC",sans-serif';
  const cells=[
    ['M6 0H8V2H15V4H8V6H14V12H1V6H6Z M3 8V10H12V8Z',
     'M1 13H3V15H2V16H0V14H1Z M5 13H7V16H5Z M9 13H11V16H9Z M13 13H15V14H16V16H14V15H13Z'],
    ['M7 0H9V2H15V4H9V7H16V9H9V14H13V10H15V16H1V10H3V14H7V9H0V7H7V4H1V2H7Z'],
    ['M1 5H15V7H14V8H13V9H12V10H10V11H8V12H6V13H8V14H16V16H7V15H5V14H3V15H2V16H0V14H1V13H2V12H4V11H6V10H8V9H10V8H11V7H1Z',
     'M6 0L10.6 2.8H8.7L9.35 4H8L7.5 3L6 4Z'],
    ['M3 0H5V2H9V6H8V9H7V11H6V13H5V14H4V15H2V16H0V14H2V13H3V12H4V11H5V10H4V9H3V8H2V7H0V5H1V4H2V2H3Z M4 4V5H3V6H4V7H5V8H6V6H7V4Z',
     'M10 0H12V6H13V7H14V8H15V9H16V12H15V11H14V10H13V9H12V16H10Z']
  ];
  chars.forEach((ch,i)=>{
    const color=i<2?ink:accent;
    c.save();c.translate(i*278,0);c.fillStyle=color;
    if(style==='pixel'){
      c.scale(15.375,14.75);
      for(const d of cells[i])c.fill(new Path2D(d),'evenodd');
    }else{
      c.font='900 280px '+cn;c.textAlign='left';c.textBaseline='alphabetic';
      const m=c.measureText(ch);
      const a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent;
      const sx=246/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),sy=236/(a+b);
      const outline=g=>{g.font=c.font;g.textAlign='left';g.textBaseline='alphabetic';
        g.scale(sx,sy);g.fillText(ch,m.actualBoundingBoxLeft,a)};
      if(style==='solid')outline(c);
      else{
        const mask=document.createElement('canvas');mask.width=246;mask.height=236;
        const pen=mask.getContext('2d');outline(pen);
        const data=pen.getImageData(0,0,246,236).data;
        c.font='900 12.5px '+mono;c.textAlign='center';c.textBaseline='middle';
        for(let row=0;row<236;row+=10)for(let col=0;col<246;col+=7){
          let count=0;
          for(let v=0;v<10;v++)for(let u=0;u<7;u++)
            if(col+u<246&&data[4*((row+v)*246+col+u)+3]>127)count++;
          if(count>10)c.fillText(count>54?'#@M#'[Math.floor(col/7+row/10*3+i)%4]:count>34?'+':'.',col+3.5,row+5);
        }
      }
    }
    c.restore();
  });
  c.restore();
}
window.compareTitles=()=>{
  canvas.width=2400;canvas.height=2400;c.scale(2,2);
  c.fillStyle='#f8f7f1';c.fillRect(0,0,1200,1200);
  ['solid','pixel','ascii'].forEach((style,i)=>{
    const y=i*400;
    if(i)line(60,y,1140,y,'#b9bab4',1);
    label(['01   黑体','02   像素字','03   字符拼字'][i],60,y+56,24,'#17191d','left',650,sans);
    gameTitle(style,60,y+107,1080,'#17191d','#e42432');
  });
  return canvas.toDataURL().split(',')[1];
};
