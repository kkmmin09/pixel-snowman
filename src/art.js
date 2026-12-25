// ---- art v3: soft cast shadows, detailed pines, cozy houses, fence, lamp, ground ----
function isSnow(c){return c===3||c===4;}
function shadowUnder(b,cx,y,w){
  // long soft shadow cast away from the moon (moon sits upper right), then a darker contact core
  var lx=cx-w*0.45,lrx=w*0.95+2,lry=Math.max(2,w*0.13);
  for(var yy=Math.floor(y-lry);yy<=Math.ceil(y+lry);yy++)for(var xx=Math.floor(lx-lrx);xx<=Math.ceil(lx+lrx);xx++){
    if(xx<0||yy<0||xx>=b.w||yy>=b.h)continue;var dx=(xx+0.5-lx)/lrx,dy=(yy+0.5-y)/lry,n=dx*dx+dy*dy;if(n>1)continue;
    var k=yy*b.w+xx;if(b.a[k]===3&&(n<0.5||((xx+yy)&1)===0))b.a[k]=4;}
  var crx=w*0.55+1,cry=Math.max(1.5,w*0.08),ccx=cx-w*0.08;
  for(yy=Math.floor(y-cry);yy<=Math.ceil(y+cry);yy++)for(xx=Math.floor(ccx-crx);xx<=Math.ceil(ccx+crx);xx++){
    if(xx<0||yy<0||xx>=b.w||yy>=b.h)continue;dx=(xx+0.5-ccx)/crx;dy=(yy+0.5-y)/cry;n=dx*dx+dy*dy;if(n>1)continue;
    k=yy*b.w+xx;var c=b.a[k];if(isSnow(c))b.a[k]=(n<0.55||c===4)?5:4;}}
function tree(b,x,base,h,lights){
  var n=h>=26?4:(h>=14?3:2),th=Math.ceil(h/n),top=base-3-h;
  b.rect(x-1,base-3,3,4,15);b.px(x+1,base-3,14);b.px(x+1,base-2,14);
  for(var j=0;j<h;j++){var k=Math.min(n-1,Math.floor(j/th)),l=j-k*th,last=l===th-1||j===h-1;
    var hw=Math.round(0.6+l*(0.75+k*0.08)+k*1.1);if(k===0)hw=Math.round(l*0.8);
    for(var dx=-hw-1;dx<=hw+1;dx++){var edge=Math.abs(dx)>hw;if(edge&&!(last&&((dx+j)&1)===0))continue;
      var c=dx<0?11:10;if(dx<0&&dx>-hw*0.4&&(j+dx)%3===0)c=10;if(dx>0&&(dx*3+j*5)%7===0)c=11;if(edge)c=dx<0?11:10;
      if(l<=1&&Math.abs(dx)<=hw-(l?1:0)&&!(l===1&&dx<-hw*0.5))c=(l===0||dx>0)?3:4;
      if(last&&edge)c=3;if(last&&!edge&&Math.abs(dx)===hw&&dx>0)c=4;
      b.px(x+dx,top+j,c);}
    if(last&&k<n-1){for(var dx2=-hw+1;dx2<hw;dx2++)if(((dx2+j)&1)===0)b.px(x+dx2,top+j+1,11);}}
  b.px(x,top-1,3);
  if(lights){var LC=[8,13,16,12],q=0;for(var j2=3;j2<h-1;j2+=3){var k2=Math.min(n-1,Math.floor(j2/th)),l2=j2-k2*th,hw2=Math.round(0.6+l2*(0.75+k2*0.08)+k2*1.1);
    for(var dd=-hw2+1;dd<hw2;dd+=3)b.px(x+dd+((j2/3)&1),top+j2,LC[(q++)%4]);}b.px(x,top-2,13);b.px(x-1,top-1,13);b.px(x+1,top-1,13);}}
function house(b,x,base,w,wh,col,dark,seed){var R=rng(seed),top=base-wh,rh=Math.round(w*0.48),ex=3,cx=x+w/2;
  // walls with planks
  b.rect(x-1,top-1,w+2,wh+1,6);b.rect(x,top,w,wh,col);
  for(var py=top+2;py<base-1;py+=3)for(var pxx=x;pxx<x+w;pxx++)if((pxx+py)%5!==0)b.px(pxx,py,dark);
  b.rect(x+w-2,top,2,wh,dark);b.rect(x,top,1,wh,dark);
  // chimney (behind roof snow)
  var chx=x+Math.round(w*0.7);b.rect(chx-1,top-rh+1,6,rh,6);b.rect(chx,top-rh+2,4,rh-1,9);
  for(var cy=top-rh+3;cy<top;cy+=2)b.px(chx+((cy>>1)&1)*2,cy,8);b.rect(chx-2,top-rh,8,2,3);b.rect(chx-2,top-rh+1,8,1,4);
  for(var s=0;s<5;s++){var sx=chx+1-s*2+Math.round(Math.sin(s*1.3+seed)*1),sy=top-rh-3-s*3;b.px(sx,sy,s<2?4:5);b.px(sx+1,sy,5);if(s<3){b.px(sx,sy-1,5);b.px(sx-1,sy,s<1?4:5);}}
  // snowy roof
  for(var j=0;j<=rh;j++){var hw=Math.round((j/rh)*(w/2+ex));for(var i=-hw;i<=hw;i++){var c=3;
      if(Math.abs(i)>=hw-1&&j>0)c=(i>0)?5:4;else if(i>0&&j>rh*0.45&&((i+j)%3===0))c=4;else if(j>rh-2)c=4;
      b.px(Math.round(cx+i),top-rh+j-1,c);}}
  // gable window
  if(rh>=10){var gx=Math.round(cx)-2,gy=top-Math.round(rh*0.45);b.rect(gx-1,gy-1,5,5,15);b.rect(gx,gy,3,3,13);b.px(gx+1,gy+1,12);b.rect(gx-1,gy+4,5,1,3);}
  // fascia, lights wire and bulbs
  b.rect(Math.round(cx-w/2-ex),top-1,w+ex*2+1,1,15);
  var LC=[8,13,10,16],q=0;for(var lx=Math.round(cx-w/2-ex)+1;lx<=Math.round(cx+w/2+ex)-1;lx++){var sag=((lx-x)%4===2)?1:0;b.px(lx,top+sag,6);if((lx-x)%4===2){b.px(lx,top+1+sag,LC[(q++)%4]);}}
  for(var ic=0;ic<w;ic+=1)if(R()<0.35){var il=1+(R()*3|0);for(var t=0;t<il;t++)b.px(x+ic,top+t,t===il-1?3:4);}
  // windows
  var ww=w>=30?5:4,wy=top+3,gap=Math.max(2,Math.floor((w-ww*2-7)/3));
  [[x+gap,wy],[x+w-gap-ww-1,wy]].forEach(function(p){var X=p[0],Y=p[1];b.rect(X-1,Y-1,ww+2,ww+2,15);b.rect(X,Y,ww,ww,13);
    b.rect(X,Y+(ww>>1),ww,1,12);b.rect(X+(ww>>1),Y,1,ww,12);b.px(X,Y,3);b.rect(X-1,Y+ww+1,ww+2,1,3);b.px(X+ww,Y+ww+1,4);
    for(var gy2=base+1;gy2<base+4;gy2++)for(var gx2=X-(gy2-base);gx2<=X+ww-1+(gy2-base);gx2++)if(((gx2+gy2*2)%4)===0&&gx2>=0&&gx2<b.w&&b.a[gy2*b.w+gx2]===3)b.a[gy2*b.w+gx2]=13;});
  // door with wreath
  var dw=w>=30?6:5,dh=Math.min(wh-3,9),dx=Math.round(cx-dw/2);b.rect(dx-1,base-dh-1,dw+2,dh+1,6);b.rect(dx,base-dh,dw,dh,15);
  b.rect(dx+1,base-dh+1,dw-2,dh-2,14);b.rect(dx+1,base-dh+Math.round(dh/2),dw-2,1,15);b.px(dx+dw-2,base-Math.round(dh*0.45),13);
  var wx=Math.round(cx),wy2=base-dh+2;b.px(wx-1,wy2,10);b.px(wx+1,wy2,10);b.px(wx,wy2-1,10);b.px(wx,wy2+1,10);b.px(wx-1,wy2-1,11);b.px(wx+1,wy2+1,11);b.px(wx,wy2+2,8);
  // snow drift along the base
  for(var dxx=-2;dxx<w+2;dxx++){var hgt=1+((dxx*7+seed)%3===0?1:0);if(dxx>=dx-x-1&&dxx<=dx-x+dw)hgt=0;for(var t2=0;t2<hgt;t2++)b.px(x+dxx,base-1-t2,t2===hgt-1?3:4);}
  b.rect(x-3,base,w+6,1,3);}
function tinyHouse(b,x,base,col){b.rect(x-1,base-5,9,5,6);b.rect(x,base-4,7,4,col);for(var j=0;j<4;j++)b.rect(x+3-j,base-8+j,2*j+1,1,j===3?4:3);b.px(x+2,base-2,13);b.px(x+5,base-2,13);b.px(x+6,base-8,5);}
function fence(b,x0,x1,base){
  b.rect(x0,base-5,x1-x0+1,1,15);b.rect(x0,base-2,x1-x0+1,1,15);b.rect(x0,base-6,x1-x0+1,1,3);
  for(var x=x0;x<=x1;x+=3){b.rect(x,base-7,2,7,14);b.px(x+1,base-7,15);b.px(x+1,base-6,15);b.px(x,base-8,3);b.px(x+1,base-8,4);}
  for(var x2=x0-1;x2<=x1+2;x2++)b.px(x2,base,(x2&1)?4:3);}
function lamp(b,x,base){
  for(var yy=-3;yy<=3;yy++)for(var xx=-10;xx<=10;xx++){var n=(xx/10)*(xx/10)+(yy/3)*(yy/3);var k=(base+1+yy)*b.w+x+xx;if(n<=1&&k>=0&&k<b.a.length&&b.a[k]===3&&((xx+yy*2)%4)===0)b.a[k]=n<0.4?13:4;}
  b.rect(x,base-19,1,19,6);b.px(x+1,base-12,7);b.rect(x-2,base-1,5,2,6);b.rect(x-1,base-2,3,1,7);
  b.rect(x-2,base-23,5,5,6);b.rect(x-1,base-22,3,3,13);b.px(x-1,base-22,3);b.rect(x-1,base-20,3,1,12);b.rect(x-3,base-24,7,1,6);b.rect(x-2,base-25,5,1,3);b.px(x,base-26,6);}
function ground2(b,y0,seed){var R=rng(seed+9);
  for(var x=0;x<b.w;x++){var g=y0+Math.round(Math.sin(x/41+seed)*2);b.rect(x,g,1,b.h-g,3);b.px(x,g,4);if((x+seed)%3===0)b.px(x,g+1,4);}
  // soft drifts: shaded lower rims
  for(var d=0;d<b.w/110;d++){var cx=R()*b.w,cy=y0+12+R()*(b.h-y0-24),rx=18+R()*26,ry=3+R()*3;
    for(var xx=Math.floor(cx-rx);xx<=cx+rx;xx++){var t=(xx-cx)/rx;if(t*t>1)continue;var yy=Math.round(cy+ry*Math.sqrt(1-t*t));if(xx<0||xx>=b.w||yy>=b.h)continue;b.px(xx,yy,4);if(t>0.2&&((xx)&1)===0)b.px(xx,yy+1,4);}}
  for(var k=0;k<b.w/4;k++){var sx=R()*b.w|0,sy=y0+4+R()*(b.h-y0-4)|0;b.px(sx,sy,R()<0.25?5:4);}
  for(var yy2=b.h-8;yy2<b.h;yy2++)for(var xx2=0;xx2<b.w;xx2++){var f=(yy2-(b.h-8))/8;if(BAYER[(yy2%4)*4+(xx2%4)]/16<f*0.6)b.px(xx2,yy2,4);}}

// soft spot marker on the ground (where the first snowball goes)
function spotMark(b,cx,gy,rx){var ry=Math.max(2,rx*0.18);for(var a=0;a<64;a++){if(a%4===3)continue;var t=a/64*Math.PI*2,x=Math.round(cx+Math.cos(t)*rx),y=Math.round(gy+Math.sin(t)*ry);var k=y*b.w+x;if(k>=0&&k<b.a.length&&isSnow(b.a[k]))b.a[k]=5;}}
// snow field: blend tile depths so full / thin / bare snow meet in soft organic edges
function hash2(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;}
function drawTiles(b,t,tw,th,ox,oy,acc){
  function V(tx,ty){tx=tx<0?0:(tx>=tw?tw-1:tx);ty=ty<0?0:(ty>=th?th-1:ty);var i=ty*tw+tx;return t[i]+(acc?acc[i]/6:0);}
  var W=tw*8,H=th*8,lv=new Uint8Array(W*H);
  for(var y=0;y<H;y++){var fy=(y-4+0.5)/8,ty0=Math.floor(fy),wy=fy-ty0;
    for(var x=0;x<W;x++){var fx=(x-4+0.5)/8,tx0=Math.floor(fx),wx=fx-tx0;
      var v=(V(tx0,ty0)*(1-wx)+V(tx0+1,ty0)*wx)*(1-wy)+(V(tx0,ty0+1)*(1-wx)+V(tx0+1,ty0+1)*wx)*wy;
      var n=(hash2(x+ox,y+oy)-0.5)*0.34+(BAYER[(y%4)*4+(x%4)]/16-0.5)*0.14;
      lv[y*W+x]=v>1.42+n?2:(v>0.5+n?1:0);}}
  for(y=0;y<H;y++)for(x=0;x<W;x++){var L=lv[y*W+x],up=y>0?lv[(y-1)*W+x]:L,dn=y<H-1?lv[(y+1)*W+x]:L,lf=x>0?lv[y*W+x-1]:L,hs=hash2(x+ox*7,y+oy*3),c;
    if(L===2){c=3;if(dn<2)c=dn===0?5:4;else if(hs<0.012)c=4;}
    else if(L===1){c=4;if(up===2&&hs<0.6)c=3;else if(dn===0)c=5;else if(hs<0.1)c=3;}
    else{c=15;if(hs<0.12)c=14;else if(hs>0.95)c=7;if(up>0)c=(hs<0.5)?6:7;else if(lf>0&&hs<0.4)c=7;}
    b.a[(y+oy)*b.w+x+ox]=c;}}
