// Frame gameplay details as browser platforms with level names only.
function drawStations({stations,placeActor,black,red,paper,cn,text,group}){
  const w=454,h=286;
  c.imageSmoothingQuality='high';
  for(let i=4;i>=0;i--){
    const x=58+157*i,y=1226-188*i;
    const {shot,tab,view}=stations[i];
    group(x,y,0,()=>{
      box(9,10,w,h,11,black);
      box(0,0,w,h,11,'#fff',black,3);
      text('0'+(i+1),16,31,29,red,900);
      text(tab,70,31,28,black,800,cn);
      line(w-93,34,w-77,34,black,2);
      text('×',w-25,31,25,black,500,mono,'center');
      c.save();
      c.beginPath();c.roundRect(1.5,60,w-3,h-61.5,[0,0,9,9]);c.clip();
      const [a,b,width]=view;
      c.drawImage(shot,a,b,width,width/2,0,60,w,w/2);
      c.restore();
      line(0,59,w,59,black,2);
    });
  }
  // The interrupted handoff leaves the offline dinosaur on the cursor.
  group(851,1153,0,()=>{
    c.scale(.89,.89);
    path('M0 0L17 323L102 238L170 374L238 340L170 204H289Z',red);
    for(let i=0;i<6;i++){
      const a=Math.PI*(i+3)/4;
      line(30*Math.cos(a),30*Math.sin(a),60*Math.cos(a),60*Math.sin(a),red,5);
    }
    const dino=stations[5].shot;
    c.imageSmoothingEnabled=false;
    c.translate(227,204);c.scale(-1.48,1.48);
    c.drawImage(dino,-40,-86);
  });
  c.save();
  c.setLineDash([4,19]);c.lineCap='round';c.lineWidth=6;c.strokeStyle=red;
  c.beginPath();c.moveTo(119,1210);c.bezierCurveTo(74,995,107,858,178,766);c.stroke();
  c.beginPath();c.moveTo(390,547);c.quadraticCurveTo(522,466,622,605);c.stroke();
  c.restore();
  placeActor(274,812,3.52);
}
