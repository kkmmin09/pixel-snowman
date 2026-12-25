// ---- scenery v2: smooth sky, crescent moon, mountains, village ----
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function skyGrad(b,seed,t0,t1){var R=rng(seed);
  for(var y=0;y<b.h;y++){var r=(y-t0)/(t1-t0);for(var x=0;x<b.w;x++){var c=1;if(r>=1)c=2;else if(r>0&&BAYER[(y%4)*4+(x%4)]/16<r)c=2;b.a[y*b.w+x]=c;}}
  for(var k=0;k<b.w*t1/260;k++){var sx=R()*b.w|0,sy=R()*t1|0,q=R(),r2=(sy-t0)/(t1-t0);if(r2>0.6||R()<r2)continue;b.px(sx,sy,q<0.15?13:(q<0.55?3:5));if(q>0.97){b.px(sx-1,sy,5);b.px(sx+1,sy,5);b.px(sx,sy-1,5);b.px(sx,sy+1,5);}}}
function moon(b,cx,cy,r){
  for(var y=-r-4;y<=r+4;y++)for(var x=-r-4;x<=r+4;x++){var d=Math.sqrt((x+0.5)*(x+0.5)+(y+0.5)*(y+0.5)),yy=cy+y,xx=cx+x;
    if(d>r&&d<=r+4&&xx>=0&&yy>=0&&xx<b.w&&yy<b.h&&b.a[yy*b.w+xx]===1&&BAYER[(yy%4)*4+(xx%4)]/16<(r+4-d)/5)b.px(xx,yy,2);}
  var CR=[[-0.3,-0.1,0.2],[0.3,0.32,0.15],[0.15,-0.4,0.1],[-0.1,0.48,0.09]];
  for(var y2=-r;y2<r;y2++)for(var x2=-r;x2<r;x2++){var px=x2+0.5,py=y2+0.5,dA=Math.sqrt(px*px+py*py);if(dA>r)continue;
    var c=13;CR.forEach(function(k){var dx=px-k[0]*r,dy=py-k[1]*r,q=Math.sqrt(dx*dx+dy*dy),kr=k[2]*r;if(q<=kr)c=12;});
    if(dA>r-1.3)c=(px+py<0)?3:12;else if(dA>r-2.4&&px+py<-r*0.6)c=3;b.px(cx+x2,cy+y2,c);}}function mountains(b,base,seed,amp){var R=rng(seed+3),peaks=[];for(var p=0;p<6;p++)peaks.push({x:R()*b.w,h:amp*(0.5+R()*0.6),w:18+R()*30});
  for(var x=0;x<b.w;x++){var top=base;peaks.forEach(function(pk){var t=pk.h*(1-Math.abs(x-pk.x)/pk.w);if(t>0)top=Math.min(top,Math.round(base-t));});
    for(var y=top;y<base+12;y++){var c=7;if(y-top<2+((x*7)%3))c=4;else if(y-top<4&&(x+y)%2===0)c=4;b.px(x,y,c);}}}
function hillAt(x,y0,seed){return y0+Math.round(Math.sin(x/23+seed)*4+Math.sin(x/9+seed*2)*2);}
function flakes2(b,seed,n,ymax){var R=rng(seed);for(var k=0;k<n;k++){var x=R()*b.w|0,y=R()*ymax|0,c=b.a[y*b.w+x];b.px(x,y,(c===3||c===4)?5:3);}}
function yard(b,seed){skyGrad(b,seed,4,108);moon(b,272,30,14);mountains(b,112,seed,24);hills(b,108,seed);
  [[110,8],[192,14],[203,9]].forEach(function(t){tinyHouse(b,t[0],hillAt(t[0]+3,108,seed)+4,t[1]);});
  ground2(b,128,seed);
  house(b,38,134,30,16,8,9,seed+1);house(b,236,133,26,14,14,15,seed+2);
  fence(b,72,112,137);fence(b,206,232,136);lamp(b,118,142);
  tree(b,14,140,30);tree(b,88,132,16);tree(b,214,132,18);tree(b,298,140,32);tree(b,278,134,18);flakes2(b,seed+1,40,170);}
function yardP(b,seed){skyGrad(b,seed,10,200);moon(b,146,120,13);mountains(b,202,seed,44);hills(b,198,seed);
  [[60,8],[112,14]].forEach(function(t){tinyHouse(b,t[0],hillAt(t[0]+3,198,seed)+4,t[1]);});
  ground2(b,222,seed);
  house(b,6,230,30,15,8,9,seed+1);house(b,142,229,26,14,14,15,seed+2);
  fence(b,38,58,233);lamp(b,130,238);
  tree(b,46,226,14);tree(b,172,242,26);flakes2(b,seed+1,40,300);}

// ---- santa + reindeer sprite (faces right) ----
var SLEIGH=['.........833.......','........888........','.......8888........','.......3333........','..ff...g6gg........','.feef.833338.......','.feef8833338.....d.','98888888888888888d.','.988888dd88888888..','..99999999999999...','...d.......d....d..','.ddddddddddddddddd.','d..................'];
var DEER=['.........f.f','........f.f.','.........ee.','........eeee','.........ee#','..eeeeeeee..','.eeeeeeeeee.','.e.e....e.e.','e...e..e...e'];
function santaBuf(){var b=new Buf(50,13);b.spr(SLEIGH,0,0);
  var d1=DEER.map(function(r){return r.replace('#','f');}),d2=DEER.map(function(r){return r.replace('#','8');});
  b.spr(d1,22,3);b.spr(d2,37,3);
  for(var x=17;x<=24;x++)b.px(x,Math.round(6+(x-17)*0.3),13);for(var x2=31;x2<=39;x2++)b.px(x2,9-((x2-31)>3?1:0),13);
  return b;}

// ---- village strip above the snow field ----
function snowBand(b,y0,y1,seed){for(var x=0;x<b.w;x++){var g=y0+Math.round(Math.sin(x/17+seed)*1.5);b.rect(x,g,1,y1-g,3);b.px(x,g,4);if((x*5)%7===0)b.px(x,g+2,4);}}
function fieldStrip(b,phone,seed){if(!phone){
    skyGrad(b,seed,0,46);moon(b,292,13,9);mountains(b,44,seed,18);hills(b,40,seed);
    [[60,8],[150,14],[236,9]].forEach(function(t){tinyHouse(b,t[0],hillAt(t[0]+3,40,seed)+4,t[1]);});
    snowBand(b,45,52,seed);
    tree(b,8,52,22);tree(b,96,51,18);tree(b,182,50,14);tree(b,312,52,24);
    house(b,24,51,28,15,8,9,seed+1);house(b,118,51,24,13,10,11,seed+3);house(b,206,51,26,14,14,15,seed+2);house(b,262,51,30,15,8,9,seed+4);
    fence(b,56,90,51);fence(b,146,200,51);lamp(b,103,51);lamp(b,241,51);
  }else{
    skyGrad(b,seed,0,56);moon(b,150,14,9);mountains(b,56,seed,22);hills(b,52,seed);
    [[84,8],[30,14]].forEach(function(t){tinyHouse(b,t[0],hillAt(t[0]+3,52,seed)+4,t[1]);});
    snowBand(b,57,64,seed);
    tree(b,10,64,20);tree(b,98,62,14);tree(b,172,64,22);
    house(b,22,63,26,14,10,11,seed+3);house(b,108,63,26,14,14,15,seed+2);house(b,140,63,28,15,8,9,seed+1);
    fence(b,52,92,63);lamp(b,96,63);
  }}

// ---- santa split into animated parts (all share the 50x13 box) ----
var DEER_B=['.........f.f','........f.f.','.........ee.','........eeee','.........ee#','..eeeeeeee..','.eeeeeeeeee.','..ee....ee..','.e..e..e..e.'];
function santaParts(){function mk(){return new Buf(50,13);}
  var body=mk(),head=mk(),reins=mk(),d1a=mk(),d1b=mk(),d2a=mk(),d2b=mk();
  body.spr(SLEIGH,0,0);head.spr(SLEIGH,0,0);
  for(var y=0;y<13;y++)for(var x=0;x<50;x++){var inHead=y<=4&&x>=6&&x<=11;if(inHead)body.a[y*50+x]=0;else head.a[y*50+x]=0;}
  function deer(rows,nose){return rows.map(function(r){return r.replace('#',nose);});}
  d1a.spr(deer(DEER,'f'),22,3);d1b.spr(deer(DEER_B,'f'),22,3);d2a.spr(deer(DEER,'8'),37,3);d2b.spr(deer(DEER_B,'8'),37,3);
  for(var x1=17;x1<=24;x1++)reins.px(x1,Math.round(6+(x1-17)*0.3),13);for(var x2=31;x2<=39;x2++)reins.px(x2,9-((x2-31)>3?1:0),13);
  return{body:body,head:head,reins:reins,d1a:d1a,d1b:d1b,d2a:d2a,d2b:d2b};}
