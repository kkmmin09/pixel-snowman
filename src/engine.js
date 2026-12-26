var PAL=[null,'#0b1a33','#1d3b66','#ffffff','#cfe6f5','#8fb3d1','#1a1a24','#5a5f73','#e43b44','#9e2835','#3e8948','#265c42','#f77622','#feae34','#8b5a2b','#5c3a1e','#f6a5c0'];
var PCH='.123456789abcdefg';
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function Buf(w,h){this.w=w;this.h=h;this.a=new Uint8Array(w*h);}
Buf.prototype.px=function(x,y,c){x=Math.floor(x);y=Math.floor(y);if(!c||x<0||y<0||x>=this.w||y>=this.h)return;this.a[y*this.w+x]=c;};
Buf.prototype.rect=function(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)this.px(x+i,y+j,c);};
Buf.prototype.spr=function(rows,x,y,s,flip){s=s||1;for(var j=0;j<rows.length;j++){var r=rows[j];for(var i=0;i<r.length;i++){var c=PCH.indexOf(r.charAt(i));if(c>0)this.rect(x+(flip?r.length-1-i:i)*s,y+j*s,s,s,c);}}};
Buf.prototype.grid=function(g,gw,x,y,s,flip){s=s||1;var gh=g.length/gw;for(var j=0;j<gh;j++)for(var i=0;i<gw;i++){var c=g[j*gw+i];if(c)this.rect(x+(flip?gw-1-i:i)*s,y+j*s,s,s,c);}};
// odd sizes: the middle column is drawn twice, so every ball is centred on the same pixel line
function bw(d){return d+(d%2);}
Buf.prototype.ball=function(cx,cy,d){var r=d/2,odd=d%2,mid=(d-1)/2,x0=Math.round(cx-bw(d)/2),y0=Math.round(cy-r),m1=d*0.2,m2=d*0.07,hl=r-d*0.22;
  function inside(i,j){var dx=i+0.5-r,dy=j+0.5-r;return i>=0&&j>=0&&i<d&&j<d&&dx*dx+dy*dy<=r*r;}
  for(var j=0;j<d;j++)for(var i=0;i<d;i++){if(!inside(i,j))continue;var c=3;
    var px=i+0.5-r,py=j+0.5-r;
    if(!inside(i-1,j)||!inside(i+1,j)||!inside(i,j-1)||!inside(i,j+1))c=(px+py>0)?2:5;
    else{var ax=px+m1,ay=py+m1,bx=px+m2,by=py+m2;if(ax*ax+ay*ay>r*r){c=4;if(d>=14&&bx*bx+by*by>r*r)c=5;}
      else if(d>=16&&(px+r*0.38)*(px+r*0.38)+(py+r*0.42)*(py+r*0.42)<r*r*0.02)c=3;}
    this.px(x0+i+(odd&&i>mid?1:0),y0+j,c);if(odd&&i===mid)this.px(x0+i+1,y0+j,c);}};
Buf.prototype.paths=function(){var w=this.w,a=this.a,open={},rects=[],o={},y,x,c;
  for(y=0;y<this.h;y++){var next={};x=0;while(x<w){c=a[y*w+x];if(!c){x++;continue;}var x2=x;while(x2<w&&a[y*w+x2]===c)x2++;var k=x+','+(x2-x)+','+c,q=open[k];
      if(q&&q.y+q.h===y){q.h++;}else{q={x:x,y:y,w:x2-x,h:1,c:c};rects.push(q);}next[k]=q;x=x2;}open=next;}
  for(c=1;c<=16;c++)o['c'+c]='';
  for(var i=0;i<rects.length;i++){var r=rects[i];o['c'+r.c]+='M'+r.x+' '+r.y+'h'+r.w+'v'+r.h+'h'+(-r.w)+'z';}
  for(c=1;c<=16;c++)if(!o['c'+c])o['c'+c]='M0 0';return o;};
Buf.prototype.darken=function(x,y,w,h){for(var j=0;j<h;j++)for(var i=0;i<w;i++){var xx=Math.floor(x+i),yy=Math.floor(y+j);if(xx<0||yy<0||xx>=this.w||yy>=this.h)continue;var k=yy*this.w+xx,c=this.a[k];if(c===3)this.a[k]=4;else if(c===4)this.a[k]=5;}};
function rowsToGrid(rows){var g=[];for(var j=0;j<rows.length;j++)for(var i=0;i<rows[j].length;i++)g.push(Math.max(0,PCH.indexOf(rows[j].charAt(i))));return g;}
var EYES=['66','66'],NOSE=['cccccc','ccc...'],MOUTH=['6.......6','.6.....6.','..6.6.6..'];
var ARM=['..........e.','.....e...e..','......e.e...','.......e....','......e.....','....ee......','..ee........','ee..........'];
var SCARF=['.888888888888888888.','88888888888888888888','99999999999998888999','.............8889...','.............8889...','.............3333...','.............8889...','.............8889...','.............3333...','.............8.8.8..'];
var HAT=['......3333......','......3333......','....88888888....','...8888888888...','..888888888888..','..898889888988..','.88888888888888.','3333333333333333','3434343434343434','5555555555555555'];
var STAR=['.......dd.......','......dddd......','...dddddddddd...','.....dddddd.....','.....dd..dd.....','.......aa.......','......aaaa......','......abaa......','.....aaaaaa.....','.....aadaba.....','....aaaaaaaa....','....abaaadaa....','...aaaaaaaaaa...','...adaabaaaba...','..dddddddddddd..','..333333333333..'];
var FGLASSES=['.6666..6666.','6....66....6','6....66....6','.6666..6666.'];
var GLASSES=['.666....666.','644666666446','6446....6446','.666....666.'];
var CHEEKS=['gg........gg'];
var ARROW=['..ddd..','..ddd..','ddddddd','.ddddd.','..ddd..','...d...'];
function thumb(rows,box){var gw=rows[0].length,gh=rows.length,s=Math.max(1,Math.min(6,Math.floor(box/Math.max(gw,gh)))),b=new Buf(gw,gh);b.spr(rows,0,0);return{vb:'0 0 '+gw+' '+gh,w:gw*s,h:gh*s,g:b.paths()};}
function logoPaths(){var b=new Buf(16,20);b.ball(8,14,12);b.ball(8,6,8);b.rect(6,5,1,1,6);b.rect(9,5,1,1,6);b.rect(8,7,2,1,12);return b.paths();}
function ballPaths(d,box){box=box||50;var b=new Buf(box,box);b.ball(box/2,box/2,d);return b.paths();}
function sky(b,seed,band){var R=rng(seed);b.rect(0,0,b.w,b.h,1);b.rect(0,band,b.w,b.h-band,2);
  for(var x=0;x<b.w;x+=2){b.px(x,band-1,2);b.px(x+1,band-3,2);}
  for(var k=0;k<b.w*b.h/600;k++){var sx=R()*b.w|0,sy=R()*b.h*0.6|0,q=R();b.px(sx,sy,q<0.2?13:(q<0.6?3:5));}}
function hills(b,y0,seed){for(var x=0;x<b.w;x++){var h=y0+Math.round(Math.sin(x/23+seed)*4+Math.sin(x/9+seed*2)*2);b.rect(x,h,1,b.h-h,5);b.px(x,h,4);if(x%2)b.px(x,h+1,4);}}
function ground(b,y0,seed){var R=rng(seed+9);for(var x=0;x<b.w;x++){var g=y0+Math.round(Math.sin(x/41+seed)*2);b.rect(x,g,1,b.h-g,3);b.px(x,g,4);}
  for(var k=0;k<b.w/3;k++)b.px(R()*b.w,y0+4+R()*(b.h-y0),4);
  for(var yy=b.h-14;yy<b.h;yy++)for(var xx=0;xx<b.w;xx++){var f=yy-(b.h-14);if((f>8&&(xx+yy)%2===0)||(f<=8&&(xx+yy*2)%(10-f)===0))b.px(xx,yy,4);}}
function flakes(b,seed,n){var R=rng(seed);for(var k=0;k<n;k++)b.px(R()*b.w,R()*b.h*0.7,3);}
function snowman(b,cx,gy,sz,o){o=o||{};var b0=sz[0],b1=sz[1],b2=sz[2];
  var t0=gy-b0,t1=t0-b1+Math.round(b1*0.15),t2=t1-b2+Math.round(b2*0.15);
  shadowUnder(b,cx,gy,b0+4);b.ball(cx,t0+b0/2,b0);b.darken(cx-bw(b1)/2+3,t1+b1-2,bw(b1)-6,4);
  var my=t1+b1/2;if(o.arms){b.spr(ARM,cx+bw(b1)/2-3,my-9);b.spr(ARM,cx-bw(b1)/2+3-12,my-9,1,true);}
  b.ball(cx,my,b1);b.darken(cx-bw(b2)/2+3,t2+b2-2,bw(b2)-6,4);b.ball(cx,t2+b2/2,b2);var hx=cx,hy=t2+b2/2,box=null;
  if(o.scarf){b.darken(hx-9,t1+3,18,1);b.spr(SCARF,hx-10,t1);}
  var hr=b2/2,ex=Math.max(2,Math.round(hr*0.45)),ey=Math.round(hr*0.35),mo=Math.round(hr*0.3);
  if(o.eyes){b.spr(EYES,hx-ex,hy-ey);b.spr(EYES,hx+ex-2,hy-ey);}
  if(o.nose)b.spr(NOSE,hx-1,hy-(b2<18?0:1));
  if(o.mouth){if(b2>=16)b.spr(MOUTH,hx-4,hy+mo);else b.rect(hx-2,hy+mo,3,1,6);}
  var fbox=null;if(o.face){var fs=o.face.s||1,fw=o.face.gw,fh=o.face.g.length/fw,fx=Math.round(hx-fw*fs/2),fy=Math.round(hy-fh*fs/2);b.grid(o.face.g,fw,fx,fy,fs,o.face.flip);fbox={x:fx,y:fy,w:fw*fs,h:fh*fs};}
  // with a drawn face, glasses and cheeks grow with it and sit on its eye line
  var gs=fbox?Math.max(1,Math.round(fbox.w/12)):0;
  if(o.cheeks){if(fbox)b.spr(CHEEKS,hx-6*gs,fbox.y+6*gs,gs);else{b.rect(hx-ex-1,hy+1,2,1,16);b.rect(hx+ex-1,hy+1,2,1,16);}}
  if(o.glasses){if(fbox)b.spr(FGLASSES,hx-6*gs,fbox.y+gs,gs);else b.spr(GLASSES,hx-ex-1,hy-ey-1);}
  if(o.hat){b.darken(hx-7,t2+4,14,1);b.spr(HAT,hx-8,t2-6);}
  if(o.top){var s=o.top.s||1,gw=o.top.gw,gh=o.top.g.length/gw,tx=hx-gw*s/2,ty=t2+4-gh*s;b.darken(hx-7,t2+4,14,1);b.grid(o.top.g,gw,tx,ty,s,o.top.flip);box={x:tx,y:ty,w:gw*s,h:gh*s};}
  return{t0:t0,t1:t1,t2:t2,hx:hx,hy:hy,box:box,fbox:fbox};}
function diam(snow){var d=Math.round(8+1.6*Math.sqrt(snow));return Math.max(8,Math.min(48,d));}
var ACCP=[[1,1],[5,2],[3,4],[6,6],[2,6],[4,1],[0,4],[7,3],[5,5],[2,3],[6,0],[1,7]];
function absorb(F){var d=diam(F.snow);F.full=d>=48;if(F.full)return;var r=d/2,rad=Math.max(0,r-3),
  cx0=Math.floor((F.x-F.ox)/8),cy0=Math.floor((F.y-F.oy)/8);
  for(var ty=Math.floor((F.y-rad-F.oy)/8);ty<=Math.floor((F.y+rad-F.oy)/8);ty++)for(var tx=Math.floor((F.x-rad-F.ox)/8);tx<=Math.floor((F.x+rad-F.ox)/8);tx++){
    if(tx<0||ty<0||tx>=F.tw||ty>=F.th)continue;var ddx=F.ox+tx*8+4-F.x,ddy=F.oy+ty*8+4-F.y;
    if((tx===cx0&&ty===cy0)||ddx*ddx+ddy*ddy<=rad*rad){var i=ty*F.tw+tx;F.snow+=F.tiles[i]+F.acc[i]/6;F.tiles[i]=0;F.acc[i]=0;}}
  F.full=diam(F.snow)>=48;}
function rollTo(F,tx,ty){var d=diam(F.snow),dx=tx-F.x,dy=ty-F.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<0.5)return;
  var go=Math.min(dist,Math.max(3,14-d/5)),n=Math.ceil(go);
  for(var k=1;k<=n;k++){var r=diam(F.snow)/2;F.x=Math.max(F.ox+r,Math.min(F.ox+F.tw*8-r,F.x+dx/dist*go/n));F.y=Math.max(F.oy+r,Math.min(F.oy+F.th*8-r,F.y+dy/dist*go/n));absorb(F);}}
function freshTiles(tw,th,seed){var R=rng(seed),t=new Uint8Array(tw*th);for(var i=0;i<t.length;i++)t[i]=R()<0.2?1:2;return t;}

function flakeSpawn(F,R,fast){var idx=null;if(R()<0.75){for(var t=0;t<8;t++){var c=(R()*F.tiles.length)|0;if(F.tiles[c]<2){idx=c;break;}}}
  if(idx==null)idx=(R()*F.tiles.length)|0;var tx=idx%F.tw,ty=(idx/F.tw)|0,x=F.ox+tx*8+((R()*8)|0),y=F.oy+ty*8+((R()*8)|0);
  return{x:x,y:y-20-R()*50,ty:y,vy:(fast?2:0.8)+R()*0.8,idx:idx};}
function flakeLand(F,i){if(F.tiles[i]>=2)return;F.acc[i]++;if(F.acc[i]>=6){F.acc[i]=0;F.tiles[i]++;}}
function snowTick(F,R,n,fast){while(F.fl.length<n)F.fl.push(flakeSpawn(F,R,fast));var keep=[];
  for(var k=0;k<F.fl.length;k++){var f=F.fl[k];f.y+=f.vy;if(f.y>=f.ty)flakeLand(F,f.idx);else keep.push(f);}F.fl=keep;}
function drawFlakes(b,F){function at(x,y){x=Math.floor(x);y=Math.floor(y);return(x<0||y<0||x>=b.w||y>=b.h)?0:b.a[y*b.w+x];}
  for(var k=0;k<F.fl.length;k++){var f=F.fl[k];if(f.ty-f.y<24){var u=at(f.x,f.ty);b.px(f.x,f.ty,(u===3||u===4)?5:4);}}
  for(k=0;k<F.fl.length;k++){f=F.fl[k];var fx=f.x+Math.round(Math.sin(f.y/6)),fy=Math.floor(f.y);if(fy<0)continue;
    var c=at(fx,fy);if(c===3||c===4){var sh=at(fx+1,fy+1);if(sh===3||sh===4)b.px(fx+1,fy+1,5);var lf=at(fx-1,fy);if(lf===3)b.px(fx-1,fy,4);}b.px(fx,fy,3);}}
function sign(b,x,y,w,h,px,pb){b.rect(px-3,pb-1,10,2,4);b.rect(px,y+h-2,3,pb-(y+h-2),14);b.rect(px+2,y+h-2,1,pb-(y+h-2),15);
  b.rect(x,y,w,h,6);b.rect(x+1,y+1,w-2,h-2,15);b.rect(x+2,y+2,w-4,h-5,14);b.px(x+4,y+4,6);b.px(x+w-5,y+4,6);}