// Screen markup (PC 1280x720, phone 390x844) and game logic, shared by the build.
const fs = require('fs');
const path = require('path');
const ENGINE = ['engine.js', 'scenery.js', 'art.js'].map(n => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8').replace(/^\uFEFF/, '')).join('\n');
const PAL = [null,'#0b1a33','#1d3b66','#ffffff','#cfe6f5','#8fb3d1','#1a1a24','#5a5f73','#e43b44','#9e2835','#3e8948','#265c42','#f77622','#feae34','#8b5a2b','#5c3a1e','#f6a5c0'];

const FONT = "font-family: 'Do Hyeon', sans-serif";
const MONO = "font-family: 'Silkscreen', monospace";
const BTN1 = "display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 54px; padding: 0 14px; box-sizing: border-box; background: #feae34; color: #1a1a24; border: 3px solid #1a1a24; box-shadow: inset -4px -4px 0 #f77622; font-family: 'Do Hyeon', sans-serif; font-size: 22px; text-decoration: none; cursor: pointer";
const BTN2 = "display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 48px; padding: 0 12px; box-sizing: border-box; background: #0b1a33; color: #ffffff; border: 3px solid #8fb3d1; box-shadow: inset -4px -4px 0 #1a1a24; font-family: 'Do Hyeon', sans-serif; font-size: 19px; text-decoration: none; cursor: pointer";
const LABEL = "margin: 0; font-size: 15px; color: #8fb3d1; letter-spacing: 0.02em";
const KEY = "display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 8px; box-sizing: border-box; background: #cfe6f5; color: #1a1a24; border: 2px solid #1a1a24; box-shadow: inset -3px -3px 0 #8fb3d1; font-family: 'Silkscreen', monospace; font-size: 12px";

function svg16(bind, vb, w, h, label) {
  let s = `<svg viewBox="${vb}" width="${w}" height="${h}" shape-rendering="crispEdges" style="display: block" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>`;
  for (let c = 1; c <= 16; c++) s += `<path fill="${PAL[c]}" d="{{${bind}.c${c}}}"></path>`;
  return s + '</svg>';
}
const ICON = {
  pencil: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"></path><path d="M14 6l3 3"></path>',
  eraser: '<path d="M8 20h12"></path><path d="M4 15l9-9 6 6-7 7H8z"></path><path d="M9 10l6 6"></path>',
  fill: '<path d="M5 11l7-7 7 7-7 7z"></path><path d="M5 11h14"></path><path d="M20 15c0 2-.7 3-1.5 3S17 17 17 15l1.5-2z"></path>',
  picker: '<path d="M17 3l4 4-3 3-4-4z"></path><path d="M13 8l-8 8v3h3l8-8"></path>',
  mirror: '<path d="M12 3v18"></path><path d="M9 7l-5 5 5 5z"></path><path d="M15 7l5 5-5 5z"></path>',
  undo: '<path d="M8 5l-5 5 5 5"></path><path d="M3 10h11a5 5 0 0 1 0 10H9"></path>',
  redo: '<path d="M16 5l5 5-5 5"></path><path d="M21 10H10a5 5 0 0 0 0 10h5"></path>',
  share: '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"></path>',
  download: '<path d="M12 3v12"></path><path d="M7 10l5 5 5-5"></path><path d="M4 20h16"></path>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path>',
  camera: '<rect x="3" y="6" width="18" height="14" rx="2"></rect><path d="M8 6l2-3h4l2 3"></path><circle cx="12" cy="13" r="4"></circle>',
  chat: '<path d="M4 5h16v11H9l-5 4z"></path>',
  dots: '<circle cx="5" cy="12" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle>',
  close: '<path d="M6 6l12 12M18 6L6 18"></path>',
};
const icon = (k, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const k = (t) => `<span style="${KEY}">${t}</span>`;
const sep = `<span style="width: 2px; height: 24px; background: #5a5f73"></span>`;
const h1 = (t, size = 30) => `<h1 style="margin: 0; font-size: ${size}px; font-weight: 400; color: #feae34; line-height: 1.1">${t}</h1>`;
const p = (t, extra = '') => `<p style="margin: 0; font-size: 16px; line-height: 1.35; color: #cfe6f5; ${extra}">${t}</p>`;
const iff = (cond, inner, ph = 'false') => `<sc-if value="{{${cond}}}" hint-placeholder-val="{{ ${ph} }}">${inner}</sc-if>`;

const CSS = `.flake{position:absolute;top:-6px;width:3px;height:3px;background:#ffffff;animation:fall linear infinite}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(660px)}}
@keyframes blink{50%{opacity:0.2}}
@keyframes flash{from{opacity:1}to{opacity:0}}
@keyframes wobble{0%,100%{transform:translate(-50%,-100%) rotate(0deg)}25%{transform:translate(-50%,-100%) rotate(-3deg)}75%{transform:translate(-50%,-100%) rotate(3deg)}}
.tray{scrollbar-width:thin}
.santa{position:absolute;left:35%;pointer-events:none;animation:fly 24s linear infinite}
.santa.ph{animation-name:flyp;animation-duration:16s}
.santa .sp{position:absolute;left:0;top:0}
.bobA{animation:bob 0.5s steps(1) infinite}
.bobB{animation:bob 0.9s steps(1) infinite;animation-delay:-0.45s}
.d2{animation-delay:-0.25s}
.legA{animation:legs 0.3s steps(1) infinite}
.legB{animation:legs 0.3s steps(1) infinite;animation-delay:-0.15s}
.d2 .legA{animation-delay:-0.1s}
.d2 .legB{animation-delay:-0.25s}
.nod{animation:nod 1.4s steps(1) infinite}
@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(calc(var(--u) * -1))}}
@keyframes legs{0%{opacity:1}50%{opacity:0}}
@keyframes nod{0%{transform:translateY(0)}60%{transform:translateY(var(--u))}80%{transform:translateY(0)}}
@keyframes fly{0%{transform:translate(-506px,12px)}50%{transform:translate(64px,-8px)}100%{transform:translate(664px,12px)}}
@keyframes flyp{0%{transform:translate(-236px,12px)}50%{transform:translate(4px,-8px)}100%{transform:translate(254px,12px)}}
@media (prefers-reduced-motion: reduce){.santa,.santa *{animation:none!important}.santa .legB{opacity:0}.flake{animation:none}.blink,.wob{animation:none!important}}`;

function page({ title, w, h, body, code }) {
  const dp = JSON.stringify({ $preview: { width: w, height: h } });
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Silkscreen&display=swap">
<style>
body{margin:0}
a{color:#feae34}a:hover{color:#ffffff}
button:focus-visible,a:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:3px solid #f6a5c0;outline-offset:2px}
button:disabled{cursor:default}
${CSS}
</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${dp}'>
${ENGINE}
var LOGO=logoPaths();
${code}
</script>
</body>
</html>
`;
}

// ================= shared logic =================
function flowCode(cfg) {
  return `var CFG=${JSON.stringify(cfg)};
var PARTS=['아랫몸','몸통','머리'];
var STARG=rowsToGrid(STAR);
var FACEG=rowsToGrid(['............','............','..66....66..','..66....66..','............','.....cccc...','.....cc.....','............','..6......6..','...6....6...','....6666....','............']);
function blankG(n){var g=[];for(var i=0;i<n*n;i++)g.push(0);return g;}
function isEmptyG(g){for(var i=0;i<g.length;i++)if(g[i])return false;return true;}
function stampG(g,n,rows,x,y){for(var j=0;j<rows.length;j++)for(var i=0;i<rows[j].length;i++){var c=PCH.indexOf(rows[j].charAt(i));if(c>0&&x+i<n&&y+j<n)g[(y+j)*n+x+i]=c;}return g;}
function placeG(rows,n,bottom){var w=rows[0].length,h=rows.length;return stampG(blankG(n),n,rows,Math.floor((n-w)/2),bottom?n-h:Math.floor((n-h)/2));}
function plainFace(g){return stampG(stampG(stampG(stampG(g,12,EYES,1,2),12,EYES,9,2),12,NOSE,5,5),12,MOUTH,2,9);}
var TPL={top:[{n:'별 모자',sz:16,g:STARG},{n:'털모자',sz:16,g:placeG(HAT,16,true)}],
  face:[{n:'웃는 얼굴',sz:12,g:FACEG},{n:'기본 얼굴',sz:12,g:plainFace(blankG(12))},{n:'안경 얼굴',sz:12,g:plainFace(stampG(blankG(12),12,GLASSES,0,1))}]};
function thumbG(g,n,box){var b=new Buf(n,n);b.grid(g,n,0,0,1);var z=Math.max(1,Math.min(6,Math.floor(box/n)));return{vb:'0 0 '+n+' '+n,w:n*z,h:n*z,g:b.paths()};}
var FIXED=[{k:'star',n:'별 모자',th:thumbG(STARG,16,30)},{k:'smile',n:'웃는 얼굴',th:thumbG(FACEG,12,30)}];
function topD(M){return M.topSrc==='mine'?{g:M.dr.g,n:M.dr.n,name:M.dr.name||'내 모자'}:{g:STARG,n:16,name:'별 모자'};}
function faceD(M){return M.faceSrc==='mine'?{g:M.fc.g,n:M.fc.n,name:M.fc.name||'내 얼굴'}:{g:FACEG,n:12,name:'웃는 얼굴'};}
var BASE=[{k:'eyes',n:'석탄 눈',rows:EYES},{k:'nose',n:'당근 코',rows:NOSE},{k:'mouth',n:'석탄 입',rows:MOUTH},{k:'arms',n:'나뭇가지',rows:ARM},{k:'scarf',n:'목도리',rows:SCARF},{k:'hat',n:'털모자',rows:HAT}];
var MINE2=[{k:'glasses',n:'동글 안경',rows:GLASSES},{k:'cheeks',n:'볼터치',rows:CHEEKS}];
BASE.concat(MINE2).forEach(function(t){t.th=thumb(t.rows,30);});
var NAMES=['투명','밤하늘 (진한)','밤하늘','눈','눈 그림자','깊은 그림자','석탄, 외곽선','회색','빨강','진한 빨강','초록','진한 초록','주황','노랑','갈색','진한 갈색','분홍'];
var CHECK='repeating-conic-gradient(#cfe6f5 0% 25%, #ffffff 0% 50%) 0 0 / 14px 14px';
var STEPS=[['main','시작'],['field','눈밭'],['stack','쌓기'],['decorate','꾸미기'],['draw','그리기'],['done','완성']];
var TITLES={main:'시작',field:'눈 굴리기',stack:'쌓기',decorate:'꾸미기',draw:'그리기',done:'완성!'};
var EMPTYP=new Buf(1,1).paths();
var SANTA=santaBuf().paths();
var SANTA_SIL=(function(){var sb=santaBuf();for(var i=0;i<sb.a.length;i++)if(sb.a[i])sb.a[i]=6;return sb.paths();})();
var SP=(function(){var p=santaParts(),o={},sl={};Object.keys(p).forEach(function(k){var pb=p[k];o[k]=pb.paths();for(var i=0;i<pb.a.length;i++)if(pb.a[i])pb.a[i]=6;sl[k]=pb.paths();});return{c:o,s:sl};})();
var DEF=[40,30,22];
var FLK=(function(){var R=rng(42),o=[];for(var i=0;i<42;i++)o.push({style:'left: '+(Math.floor(R()*CFG.W)*CFG.S)+'px; animation-duration: '+(5+R()*7).toFixed(1)+'s; animation-delay: -'+(R()*12).toFixed(1)+'s'});return o;})();
function flood(g,n,i,c){var t=g[i];if(t===c)return;var q=[i];while(q.length){var k=q.pop();if(g[k]!==t)continue;g[k]=c;var x=k%n,y=(k/n)|0;if(x>0)q.push(k-1);if(x<n-1)q.push(k+1);if(y>0)q.push(k-n);if(y<n-1)q.push(k+n);}}
function resize(g,os,ns){var o=[],off=Math.floor((ns-os)/2),i;for(i=0;i<ns*ns;i++)o.push(0);for(var y=0;y<os;y++)for(var x=0;x<os;x++){var nx=x+off,ny=y+off;if(nx>=0&&ny>=0&&nx<ns&&ny<ns)o[ny*ns+nx]=g[y*os+x];}return o;}
function ring(b,cx,cy,d,c){var r=d/2,x0=Math.round(cx-r),y0=Math.round(cy-r);for(var y=0;y<d;y++)for(var x=0;x<d;x++){var dx=x+0.5-r,dy=y+0.5-r,q=Math.sqrt(dx*dx+dy*dy);if(q<=r&&q>r-1.5&&((x+y)%4)<3)b.px(x0+x,y0+y,c);}}
var BGC={};function bg(b,seed){if(!BGC[seed]){var t=new Buf(CFG.W,CFG.H);if(CFG.PHONE)yardP(t,seed);else yard(t,seed);BGC[seed]=t.a;}b.a.set(BGC[seed]);}
function fieldInit(){var F={tiles:freshTiles(CFG.TW,CFG.TH,7),tw:CFG.TW,th:CFG.TH,ox:CFG.OX,oy:CFG.OY,x:CFG.POS[0],y:CFG.POS[1],snow:0,full:false,acc:new Uint8Array(CFG.TW*CFG.TH),fl:[]};
  return F;}
function initModel(start){var mid=start!=='field'&&start!=='main',built=start==='decorate'||start==='done'||start==='draw';
  return{scene:start,F:fieldInit(),slots:mid?DEF.slice():[],snowAt:mid?DEF.map(snowOf):[],cur:-1,order:built?[0,1,2]:[],fail:-1,
    on:{eyes:1,nose:1,mouth:1,arms:1,scarf:1,hat:0,star:1,glasses:0,cheeks:start==='done'?1:0,face:0},topSrc:'star',faceSrc:'smile',dk:'top',sel:'star',fscale:1,fflip:false,
    fc:{n:12,g:blankG(12),color:6,tool:'pencil',mirror:false,hist:[],fut:[],name:'내 얼굴'},scale:1,flip:false,
    dr:{n:16,g:blankG(16),color:13,tool:'pencil',mirror:false,hist:[],fut:[],name:'내 모자'},snap:null,name:'눈송이',shot:false,saved:false,t0:Date.now()};}
function snowOf(d){var q=(d-8)/1.6;return q*q;}
function sizesOf(M){return M.order.map(function(i){return M.slots[i];});}
function fullSizes(M){var s=sizesOf(M);return s.length===3?s:DEF;}
// a face never gets wider than the head (+2px)
function faceS(M){var n=faceD(M).n,h=fullSizes(M)[2];return Math.max(1,Math.min(M.fscale,Math.floor((h+2)/n)));}
function decoOpts(M){var on=M.on;return{eyes:on.eyes,nose:on.nose,mouth:on.mouth,arms:on.arms,scarf:on.scarf,hat:on.hat,glasses:on.glasses,cheeks:on.cheeks,face:on.face?{g:faceD(M).g,gw:faceD(M).n,s:faceS(M),flip:M.fflip}:null,top:on.star?{g:topD(M).g,gw:topD(M).n,s:M.scale,flip:M.flip}:null};}
function toolSt(on){return on?{bg:'#feae34',fg:'#1a1a24',bc:'#1a1a24'}:{bg:'#0b1a33',fg:'#ffffff',bc:'#8fb3d1'};}
class Component extends DCLogic {
  componentDidMount() {
    var self=this;this.mq=(typeof window!=='undefined'&&window.matchMedia)?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
    this.onMq=function(){self.startSnow();};if(this.mq&&this.mq.addEventListener)this.mq.addEventListener('change',this.onMq);
    this.startSnow();
  }
  componentWillUnmount() {clearInterval(this.iv);clearTimeout(this.to);if(this.mq&&this.mq.removeEventListener)this.mq.removeEventListener('change',this.onMq);}
  startSnow() {
    var self=this,calm=!!(this.mq&&this.mq.matches);clearInterval(this.iv);self.calm=calm;
    this.iv=setInterval(function(){var M=self.M;if(!M)return;
      if(M.scene==='done'||M.scene==='main'){if(calm||!self.dfl)return;self.dfl.forEach(function(f){f.y+=f.v;if(f.y>=CFG.H){f.y=-2;f.x=self.R()*CFG.W;}});self.forceUpdate();return;}
      if(M.scene!=='field')return;var F=M.F,burst=Date.now()<(self.burstUntil||0);
      if(calm){for(var q=0;q<(burst?12:2);q++)flakeLand(F,flakeSpawn(F,self.R).idx);F.fl=[];}
      else snowTick(F,self.R,Math.round((burst?200:60)*F.tiles.length/880),burst);
      self.forceUpdate();},calm?400:80);
  }
  renderVals() {
    var self=this;
    if(!this.M){this.M=initModel(CFG.START);this.R=rng(99);}
    var M=this.M,F=M.F,S=CFG.S,sc=M.scene;
    function up(){self.forceUpdate();}
    function go(s){if(s==='draw'){M.snap={top:{g:M.dr.g.slice(),n:M.dr.n,name:M.dr.name},face:{g:M.fc.g.slice(),n:M.fc.n,name:M.fc.name}};M.dr.touched=false;M.fc.touched=false;}if(s==='done'){self.doneSeq=(self.doneSeq||0)+1;M.doneKey=self.doneSeq;}M.scene=s;M.fail=-1;self.drag=false;self.held=null;up();}
    var si=0;STEPS.forEach(function(st,i){if(st[0]===sc)si=i;});
    var v={logo:LOGO,isMain:sc==='main',notMain:sc!=='main',isField:sc==='field',isStack:sc==='stack',isDeco:sc==='decorate',isDraw:sc==='draw',isDone:sc==='done',isGame:sc!=='draw',
      flakes:FLK,santa:SANTA,santaSil:SANTA_SIL,sp:SP.c,ss:SP.s,santaOn:sc==='main'||sc==='stack'||sc==='decorate'||sc==='done',title:TITLES[sc],stepText:(si+1)+' / 6',g:EMPTYP};
    v.steps=STEPS.map(function(st,i){var on=i===si;return{num:i+1,label:st[1],bg:on?'#feae34':'transparent',fg:on?'#1a1a24':'#cfe6f5',bc:on?'#1a1a24':'#5a5f73'};});
    var b=new Buf(CFG.W,CFG.H);
    function snowLayer(DA){if(!self.dfl){var DR=rng(31);self.dfl=[];for(var qi=0;qi<Math.round(CFG.W*CFG.H/520);qi++)self.dfl.push({x:DR()*CFG.W,y:DR()*CFG.H,v:0.6+DR()*0.8,big:DR()<0.3,ph:DR()*6});}
      var snb=new Buf(CFG.W,CFG.H);
      self.dfl.forEach(function(f){var x=Math.round(f.x+Math.sin(f.y/9+f.ph)*1.5),y=Math.floor(f.y);if(x<0||y<0||x>=CFG.W-1||y>=CFG.H-1)return;
        var u=DA[y*CFG.W+x],onSnow=u===3||u===4,sz2=f.big?2:1;if(onSnow)snb.rect(x+1,y+1,sz2,sz2,5);snb.rect(x,y,sz2,sz2,3);});
      return snb.paths();}

    // ---------- field ----------
    function resetBall(){F=M.F;F.x=CFG.POS[0];F.y=CFG.POS[1];F.snow=0;F.full=false;M.cur=-1;self.finger=null;}
    function pos(e){var r=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*CFG.W,y:(e.clientY-r.top)/r.height*CFG.H};}
    function idleF(){return M.slots.length>=3&&M.cur<0;}
    function move(e){if(!self.drag||M.scene!=='field'||idleF())return;var q=pos(e);self.finger=CFG.FO?q:null;rollTo(M.F,q.x,q.y-CFG.FO);up();}
    function place(){if(M.cur<0&&M.slots.length<3){M.slots.push(diam(M.F.snow));M.snowAt.push(M.F.snow);}resetBall();up();}
    function regrow(i){var F2=M.F;if(i===M.cur){resetBall();up();return;}
      if(M.slots[i]==null){if(M.cur>=0){resetBall();up();}return;}
      if(M.cur<0&&F2.snow>0&&M.slots.length<3){M.slots.push(diam(F2.snow));M.snowAt.push(F2.snow);}
      var oi=M.order.indexOf(i);if(oi>=0)M.order=M.order.slice(0,oi);
      M.cur=i;F2.snow=M.snowAt[i];F2.full=diam(F2.snow)>=48;self.finger=null;up();}
    // stack drag
    function tryPlace(kk){M.order.push(kk);M.fail=-1;}
    function inZone(h){return Math.abs(h.x-CFG.CX)<=h.s/2+16&&h.y+h.s/2<=CFG.GY+8;}
    function sDown(e){var q=pos(e),L=self.lay||[],pad=CFG.PHONE?6:3;
      for(var n=L.length-1;n>=0;n--){var o=L[n],r=o.s/2+pad;if(Math.abs(q.x-o.x)<=r&&Math.abs(q.y-o.y)<=r){
        try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){}
        self.held={i:o.i,src:o.src,s:o.s,dx:o.x-q.x,dy:o.y-q.y-CFG.FO,x:o.x,y:o.y-CFG.FO};up();return;}}}
    function sMove(e){var h=self.held;if(!h)return;var q=pos(e),r=h.s/2;
      h.x=Math.max(r,Math.min(CFG.W-r,q.x+h.dx));h.y=Math.max(r,Math.min(CFG.H-r,q.y+h.dy));up();}
    function sUp(cancel){var h=self.held;self.held=null;if(!h)return;var z=!cancel&&inZone(h);
      if(h.src==='top'){if(!z)M.order.pop();M.fail=-1;}
      else if(z)tryPlace(h.i);else if(h.src==='fail')M.fail=-1;
      up();}
    v.fDown=function(e){if(M.scene==='stack'){sDown(e);return;}
      if(M.scene==='decorate'){var q=pos(e),B=self.boxes||{};['face','star'].some(function(k2){var o=B[k2];if(o&&q.x>=o.x-2&&q.x<=o.x+o.w+2&&q.y>=o.y-2&&q.y<=o.y+o.h+2){M.sel=k2;up();return true;}return false;});return;}if(M.scene!=='field')return;try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){}self.drag=true;move(e);};
    v.fMove=function(e){if(M.scene==='stack')sMove(e);else move(e);};
    v.fUp=function(){if(M.scene==='stack')sUp(false);self.drag=false;};
    v.fCancel=function(){if(M.scene==='stack')sUp(true);self.drag=false;};
    v.fKey=function(e){if(M.scene!=='field')return;var kk=e.key,dx=0,dy=0;if(idleF()&&kk!==' ')return;
      if(kk===' '){e.preventDefault();place();return;}
      if(kk==='ArrowLeft'||kk==='a'||kk==='A')dx=-1;if(kk==='ArrowRight'||kk==='d'||kk==='D')dx=1;
      if(kk==='ArrowUp'||kk==='w'||kk==='W')dy=-1;if(kk==='ArrowDown'||kk==='s'||kk==='S')dy=1;
      if(dx||dy){e.preventDefault();rollTo(M.F,M.F.x+dx*8,M.F.y+dy*8);up();}};
    v.place=place;
    v.snowfall=function(){self.burstUntil=Date.now()+6000;up();};
    v.newBall=function(){resetBall();up();};
    v.toStack=function(){if(M.slots.length>=3){resetBall();go('stack');}};
    if(sc==='field'){
      var d=diam(F.snow);if(M.cur>=0){M.slots[M.cur]=d;M.snowAt[M.cur]=F.snow;}if(!self.strip){var sb=new Buf(CFG.W,CFG.H);sb.rect(0,0,CFG.W,CFG.H,6);fieldStrip(sb,CFG.PHONE,5);self.strip=sb.a;}b.a.set(self.strip);drawTiles(b,F.tiles,CFG.TW,CFG.TH,CFG.OX,CFG.OY,F.acc);
      var idle=idleF();if(!idle){shadowUnder(b,Math.round(F.x)+2,Math.round(F.y+d/2-1),d);b.ball(Math.round(F.x),Math.round(F.y),d);}if(!self.calm)drawFlakes(b,F);
      var fg=idle?null:(self.finger||(CFG.FO?{x:F.x,y:F.y+CFG.FO}:null));
      v.sizeText=idle?'3개 완성':d+'px';v.gaugeStyle='width: '+(idle?0:Math.round((d-8)/40*100))+'%';
      v.heavy=!idle&&!!F.full;v.bubbleStyle='left: '+Math.round(F.x*S)+'px; top: '+Math.round((F.y-d/2-4)*S)+'px';
      v.burst=Date.now()<(self.burstUntil||0);
      v.finger=!!fg;v.fingerStyle=fg?'left: '+Math.round(fg.x*S)+'px; top: '+Math.round(fg.y*S)+'px':'';
      var kept=M.order.length;
      v.slots=[0,1,2].map(function(i){var s=M.slots[i],on=M.cur===i,nm=i<kept?PARTS[i]:(i+1)+'번';return{label:on?'키우는 중':nm,filled:s!=null,empty:s==null,sizeText:s!=null?s+'px':'비어 있음',g:s!=null?ballPaths(s):EMPTYP,
        on:on,off:s==null&&M.cur<0,bc:on?'#feae34':'#5a5f73',fc:on?'#feae34':'#cfe6f5',
        aria:s!=null?(on?nm+' 그만 키우기':nm+' 다시 키우기'):'새 눈덩이 굴리기',
        pick:function(){regrow(i);},stop:function(e){e.stopPropagation();}};});
      v.slotHint=M.cur>=0?(M.cur+1)+'번을 키우는 중 · 놓기를 누르면 끝나요':(M.slots.length?'만든 눈덩이를 누르면 다시 키울 수 있어요':'끌면 눈덩이가 손가락 조금 위에서 따라와요');
      v.pcHint=M.cur>=0?(M.cur+1)+'번을 키우는 중 · 놓기로 끝내요':(M.slots.length?'눈덩이를 누르면 다시 키울 수 있어요':'놓은 눈덩이가 여기 모여요');
      v.ready=M.slots.length>=3;v.notReady=!v.ready;v.count=M.slots.length+' / 3';
    }

    // ---------- stack ----------
    if(sc==='stack'){
      bg(b,5);if(!sizesOf(M).length)spotMark(b,CFG.CX,CFG.GY,18);
      var H=self.held,placed=sizesOf(M),topY=CFG.GY,L=[],tops=[];
      var nDraw=placed.length-(H&&H.src==='top'?1:0);
      placed.forEach(function(s,kk){var tt=kk===0?CFG.GY-s:topY-s+Math.round(s*0.15);tops.push(tt);
        if(kk<nDraw){if(kk===0)shadowUnder(b,CFG.CX,CFG.GY,s+4);else b.darken(CFG.CX-bw(s)/2+3,tt+s-2,bw(s)-6,4);b.ball(CFG.CX,tt+s/2,s);}topY=tt;});
      if(placed.length){var li=placed.length-1;L.push({i:M.order[li],src:'top',x:CFG.CX,y:tops[li]+placed[li]/2,s:placed[li]});}
      var wx=CFG.WAIT[0];
      M.slots.forEach(function(s,i){if(M.order.indexOf(i)>=0||i===M.fail)return;L.push({i:i,src:'wait',x:wx+s/2,y:CFG.WAIT[1]-s/2,s:s});
        if(!(H&&H.i===i)){shadowUnder(b,wx+s/2,CFG.WAIT[1],s);b.ball(wx+s/2,CFG.WAIT[1]-s/2,s);}wx+=s+4;});
      var heldFail=!!(H&&H.src==='fail');
      v.sFail=M.fail>=0&&!heldFail;v.failStyle='';v.failText='';
      if(M.fail>=0){var fs0=M.slots[M.fail],fx0=CFG.CX+30+fs0/2;L.push({i:M.fail,src:'fail',x:fx0,y:CFG.FAILY-fs0/2,s:fs0});}
      if(v.sFail){var fs=M.slots[M.fail],fx=CFG.CX+30+fs/2;shadowUnder(b,fx,CFG.FAILY,fs);b.ball(fx,CFG.FAILY-fs/2,fs);
        v.failStyle='left: '+Math.round(fx*S)+'px; top: '+Math.round((CFG.FAILY-fs-4)*S)+'px';
        v.failText=fs+'px는 '+placed[placed.length-1]+'px보다 커서 굴러떨어졌어요!';}
      var hz=false,fits=true;
      if(H){hz=inZone(H);fits=true;
        if(hz){var lt=nDraw?tops[nDraw-1]-H.s+Math.round(H.s*0.15):CFG.GY-H.s;ring(b,CFG.CX,lt+H.s/2,bw(H.s),fits?13:8);}
        b.darken(Math.round(H.x)-bw(H.s)/2+2,Math.round(H.y+H.s/2+3),bw(H.s)-4,2);b.ball(Math.round(H.x),Math.round(H.y),H.s);}
      self.lay=L;
      v.sDone=placed.length===3;v.sNotDone=!v.sDone;v.sOp=v.sDone?'1':'0.45';
      v.sHint=H?(H.src==='top'?(hz?'그대로 두려면 여기에 놓아요':'놓으면 내려와요'):(hz?(fits?'여기에 놓아요!':'너무 커서 굴러떨어질 거예요'):'가운데로 끌어와요'))
        :['아랫몸을 가운데로 끌어와요','몸통을 아랫몸 위로 끌어와요','머리를 맨 위로 끌어와요','눈사람이 섰어요! 꾸미러 가요'][placed.length];
      v.sRows=[0,1,2].map(function(kk){var s=M.slots[kk],has=s!=null,pi=M.order.indexOf(kk),can=has&&pi<0;
        return{name:has?(kk+1)+'번 · '+s+'px':'비어 있음',size:has?s+'px':'-',
          status:pi>=0?PARTS[pi]+'로 올림':(M.fail===kk?'굴러떨어졌어요':(has?'눌러서 올리기':'더 굴려야 해요')),
          short:pi>=0?PARTS[pi]:(M.fail===kk?'떨어짐':(has?'올리기':'없음')),
          g:has?ballPaths(s,50):EMPTYP,off:!can,
          pick:function(){if(!can)return;tryPlace(kk);up();},
          bc:pi>=0?'#feae34':(M.fail===kk?'#e43b44':'#5a5f73'),fc:M.fail===kk?'#f6a5c0':(pi>=0?'#feae34':'#cfe6f5')};});
      v.unstack=function(){M.order=[];M.fail=-1;up();};
      v.reroll=function(){M.snowAt=M.order.map(function(i){return M.snowAt[i];});M.slots=sizesOf(M);M.order=M.slots.map(function(_,i){return i;});resetBall();go('field');};
      v.toDeco=function(){if(M.order.length===3)go('decorate');};
    }

    // ---------- decorate ----------
    function faceOn(v1){M.on.face=v1;M.on.eyes=M.on.nose=M.on.mouth=v1?0:1;}
    function isOn(k){if(k==='star')return !!(M.on.star&&M.topSrc==='star');if(k==='mytop')return !!(M.on.star&&M.topSrc==='mine');if(k==='smile')return !!(M.on.face&&M.faceSrc==='smile');if(k==='myface')return !!(M.on.face&&M.faceSrc==='mine');return !!M.on[k];}
    function tog(kk){
      if(kk==='star'||kk==='mytop'){var src=kk==='star'?'star':'mine';if(src==='mine'&&isEmptyG(M.dr.g)){M.dk='top';go('draw');return;}
        if(isOn(kk))M.on.star=0;else{M.on.star=1;M.on.hat=0;M.topSrc=src;M.sel='star';}up();return;}
      if(kk==='smile'||kk==='myface'){var fsrc=kk==='smile'?'smile':'mine';if(fsrc==='mine'&&isEmptyG(M.fc.g)){M.dk='face';go('draw');return;}
        if(isOn(kk))faceOn(0);else{faceOn(1);M.faceSrc=fsrc;M.sel='face';}up();return;}
      M.on[kk]=M.on[kk]?0:1;if(kk==='hat'&&M.on.hat)M.on.star=0;up();}
    if(sc==='decorate'){
      bg(b,5);var r=snowman(b,CFG.CX,CFG.GY,fullSizes(M),decoOpts(M));
      
      var starT={k:'mytop',n:M.dr.name||'내 모자',th:thumbG(M.dr.g,M.dr.n,30)};
      var tile=function(t){var a=isOn(t.k);return{name:t.n,vb:t.th.vb,w:t.th.w,h:t.th.h,g:t.th.g,toggle:function(){tog(t.k);},pressed:a?'true':'false',bg:a?'#0b1a33':'#1d3b66',bc:a?'#feae34':'#5a5f73'};};
      
      var faceT={k:'myface',n:M.fc.name||'내 얼굴',th:thumbG(M.fc.g,M.fc.n,30)};
      v.base=BASE.concat(FIXED).map(tile);v.mine=[starT,faceT].concat(MINE2).map(tile);
      self.boxes={star:r.box,face:r.fbox};
      var isF=M.sel==='face',ck=isF?'face':'star',bx=isF?r.fbox:r.box;v.sel=!!bx;
      var cs2=isF?faceS(M):M.scale,cf=isF?M.fflip:M.flip,cn=isF?faceD(M).name:topD(M).name,cg=isF?faceD(M).n:topD(M).n;
      v.selStyle=bx?'left: '+(bx.x*S-2*S)+'px; top: '+(bx.y*S-2*S)+'px; width: '+(bx.w*S+2*S)+'px; height: '+(bx.h*S+2*S)+'px':'';
      v.selText=cn+' · '+cs2+'×'+(cf?' · 뒤집음':'');
      v.selName=isF?'얼굴':'모자';
      v.scaleText=(isF?'얼굴 ':'모자 ')+cs2+'×';
      v.toggleScale=function(){var nx=cs2+1;if(nx>3||cg*nx>48||(isF&&cg*nx>fullSizes(M)[2]+2))nx=1;if(isF)M.fscale=nx;else M.scale=nx;up();};
      v.flipIt=function(){if(isF)M.fflip=!M.fflip;else M.flip=!M.flip;up();};
      v.detachText=M.on[ck]?'떼기':'붙이기';v.detach=function(){if(ck==='face')faceOn(M.on.face?0:1);else{M.on.star=M.on.star?0:1;if(M.on.star)M.on.hat=0;}up();};
      v.segStop=function(e){e.stopPropagation();};v.selOpts=[['star','모자'],['face','얼굴']].map(function(t){var on=M.sel===t[0];return{label:t[1],aria:t[1]+' 고르기',pressed:on?'true':'false',bg:on?'#feae34':'#0b1a33',fg:on?'#1a1a24':'#ffffff',bc:on?'#1a1a24':'#8fb3d1',pick:function(){M.sel=t[0];up();}};});
      v.toDraw=function(){go('draw');};v.toDone=function(){M.saved=false;go('done');};
    }

    // ---------- draw ----------
    if(sc==='draw'){
      var isFace=M.dk==='face',m=isFace?M.fc:M.dr,dn=m.n,cs=Math.floor(CFG.BOARD/dn)-1;
      var snap=function(){m.touched=true;m.hist.push(m.g.slice());if(m.hist.length>40)m.hist.shift();m.fut=[];};
      var paint=function(i){var c=m.tool==='eraser'?0:m.color,x=i%m.n,y=(i/m.n)|0;m.g[i]=c;if(m.mirror)m.g[y*m.n+(m.n-1-x)]=c;};
      var down=function(i,e){if(e&&e.target&&e.target.releasePointerCapture){try{e.target.releasePointerCapture(e.pointerId);}catch(_){}}
        if(m.tool==='picker'){m.color=m.g[i];m.tool='pencil';up();return;}
        snap();if(m.tool==='fill')flood(m.g,m.n,i,m.color);else{self.painting=true;paint(i);}up();};
      var enter=function(i,e){if(self.painting&&(e.buttons&1)&&(m.tool==='pencil'||m.tool==='eraser')){paint(i);up();}};
      var cells=[];for(var ci=0;ci<dn*dn;ci++){(function(i){var c=m.g[i],x=i%dn,y=(i/dn)|0;
        cells.push({bg:c?PAL[c]:((x+y)%2?'#1d3b66':'#0b1a33'),down:function(e){down(i,e);},enter:function(e){enter(i,e);},label:(y+1)+'행 '+(x+1)+'열'});})(ci);}
      var setTool=function(t){return function(){m.tool=t;up();};};
      var pv=new Buf(48,60);pv.rect(0,0,48,60,2);pv.rect(0,56,48,4,3);pv.ball(24,47,22);
      var pF=isFace?{g:M.fc.g,n:M.fc.n}:(M.on.face?faceD(M):null);if(pF)pv.grid(pF.g,pF.n,24-pF.n/2,47-pF.n/2,1);else{pv.spr(EYES,19,43);pv.spr(EYES,27,43);pv.spr(NOSE,23,46);pv.spr(MOUTH,20,50);}
      var pT=!isFace?{g:M.dr.g,n:M.dr.n}:(M.on.star?topD(M):null);if(pT)pv.grid(pT.g,pT.n,24-pT.n/2,40-pT.n,1);
      var thumbOf=function(d){var bb=new Buf(d.n,d.n);bb.grid(d.g,d.n,0,0,1);var z=Math.max(1,Math.min(6,Math.floor(30/d.n)));return{vb:'0 0 '+d.n+' '+d.n,w:d.n*z,h:d.n*z,g:bb.paths()};};
      v.dTargets=[['top','모자',M.dr,'머리 위에 올라가요'],['face','얼굴',M.fc,'기본 눈·코·입 대신 붙어요']].map(function(t){var on=M.dk===t[0],th=thumbOf(t[2]);
        return{k:t[0],n:t[1]+' · '+(t[2].name||'이름 없음'),short:t[1],sub:t[3],vb:th.vb,w:th.w,h:th.h,g:th.g,pressed:on?'true':'false',
          bg:on?'#feae34':'#0b1a33',fg:on?'#1a1a24':'#ffffff',sc:on?'#1a1a24':'#8fb3d1',bc:on?'#1a1a24':'#5a5f73',pick:function(){M.dk=t[0];self.painting=false;up();}};});
      v.dTitle=isFace?'얼굴 그리기':'모자 그리기';
      v.tpls=TPL[isFace?'face':'top'].map(function(t){var th=thumbG(t.g,t.sz,24);return{name:t.n,aria:t.n+' 가져와서 고치기',vb:th.vb,w:th.w,h:th.h,g:th.g,pick:function(){if(t.sz!==m.n){m.hist=[];m.fut=[];m.n=t.sz;}else snap();m.g=t.g.slice();m.touched=true;if(!m.name||/^(내|새) /.test(m.name))m.name='새 '+t.n;self.painting=false;up();}};});v.dNameLabel=isFace?'얼굴 이름':'모자 이름';
      v.cells=cells;v.cs=cs;v.cols='repeat('+dn+', '+cs+'px)';
      v.stop=function(){self.painting=false;};
      v.tb={pencil:toolSt(m.tool==='pencil'),eraser:toolSt(m.tool==='eraser'),fill:toolSt(m.tool==='fill'),picker:toolSt(m.tool==='picker'),mirror:toolSt(m.mirror)};
      v.pencil=setTool('pencil');v.eraser=setTool('eraser');v.fill=setTool('fill');v.picker=setTool('picker');
      v.mirror=function(){m.mirror=!m.mirror;up();};v.mirrorPressed=m.mirror?'true':'false';
      v.undo=function(){if(m.hist.length){m.fut.push(m.g);m.g=m.hist.pop();up();}};
      v.redo=function(){if(m.fut.length){m.hist.push(m.g);m.g=m.fut.pop();up();}};
      v.clear=function(){snap();for(var q=0;q<m.g.length;q++)m.g[q]=0;up();};
      v.flipH=function(){snap();var o=m.g.slice();for(var y=0;y<dn;y++)for(var x=0;x<dn;x++)m.g[y*dn+x]=o[y*dn+(dn-1-x)];up();};
      v.flipV=function(){snap();var o=m.g.slice();for(var y=0;y<dn;y++)for(var x=0;x<dn;x++)m.g[y*dn+x]=o[(dn-1-y)*dn+x];up();};
      v.sizes=(isFace?[8,12,16]:[8,16,24,32]).map(function(z){var on=z===dn;return{label:z+'×'+z,bg:on?'#feae34':'#0b1a33',fg:on?'#1a1a24':'#ffffff',pressed:on?'true':'false',pick:function(){if(z!==m.n){m.g=resize(m.g,m.n,z);m.n=z;m.hist=[];m.fut=[];m.touched=true;up();}}};});
      v.swatches=NAMES.map(function(nm,idx){var on=idx===m.color;return{label:idx+'번 '+nm,bg:idx?PAL[idx]:CHECK,ring:on?'0 0 0 3px #feae34, 0 0 0 6px #1a1a24':'none',pressed:on?'true':'false',pick:function(){m.color=idx;if(m.tool==='eraser'||m.tool==='picker')m.tool='pencil';up();}};});
      v.colorName=m.color+'번 '+NAMES[m.color];v.dSizeText=dn+'×'+dn;
      v.prev=pv.paths();v.dName=m.name;v.onDName=function(e){m.name=e.target.value;up();};
      v.dSave=function(){if((!isFace||M.dr.touched)&&!isEmptyG(M.dr.g)){M.on.star=1;M.topSrc='mine';}if((isFace||M.fc.touched)&&!isEmptyG(M.fc.g)){faceOn(1);M.faceSrc='mine';}self.painting=false;go('decorate');};
      v.dCancel=function(){if(M.snap){[[M.dr,M.snap.top],[M.fc,M.snap.face]].forEach(function(p){p[0].g=p[1].g;p[0].n=p[1].n;p[0].name=p[1].name;p[0].hist=[];p[0].fut=[];});}self.painting=false;go('decorate');};
    }

    // ---------- done ----------
    if(sc==='done'){
      var sz=fullSizes(M);
      if(!self.doneA||self.doneKey!==M.doneKey){bg(b,8);snowman(b,CFG.DCX,CFG.GY,sz,decoOpts(M));var SG=CFG.SIGN;sign(b,SG[0],SG[1],SG[2],SG[3],SG[4],SG[5]);
        self.doneA=b.a.slice();self.doneG=b.paths();self.doneKey=M.doneKey;}
      v.snowG=snowLayer(self.doneA);
      v.name=M.name;v.onName=function(e){M.name=e.target.value;up();};
      v.shot=!!M.shot;v.saved=!!M.saved;
      var fileName=(M.name||'눈사람')+'.png';
      function toast(t){M.toast=t;M.saved=true;up();clearTimeout(self.tt);self.tt=setTimeout(function(){M.saved=false;up();},2400);}
      v.snap=function(){M.shot=true;up();toast('사진을 저장했어요 · '+fileName);clearTimeout(self.to);self.to=setTimeout(function(){M.shot=false;up();},500);};
      v.toastText=M.toast||'';v.shareOpen=!!M.share;v.shareTitle=(M.name||'눈사람')+'의 사진';v.shareFile=fileName;
      v.openShare=function(){M.share=true;up();};v.closeShare=function(){M.share=false;up();};
      var sendTo=function(t){return function(){M.share=false;toast(t);};};
      v.shInsta=sendTo('인스타그램으로 보냈어요 (예시)');v.shKakao=sendTo('카카오톡으로 보냈어요 (예시)');v.shMsg=sendTo('메시지로 보냈어요 (예시)');v.shMore=sendTo('다른 앱 목록을 열어요 (예시)');
      v.shSave=sendTo(CFG.PHONE?'사진첩에 저장했어요':'내려받았어요 · '+fileName);v.shLink=sendTo('링크를 복사했어요');
      var cnt=0,mine=0;BASE.concat(FIXED).forEach(function(t){if(isOn(t.k))cnt++;});['mytop','myface','glasses','cheeks'].forEach(function(kk){if(isOn(kk))mine++;});
      var secs=Math.round((Date.now()-M.t0)/1000);
      v.rec1='아랫몸 '+sz[0]+'px · 몸통 '+sz[1]+'px · 머리 '+sz[2]+'px';v.rec2='기본 장식 '+cnt+'개 · 내 장식 '+mine+'개';v.rec3='걸린 시간 '+Math.floor(secs/60)+'분 '+(secs%60)+'초';
      v.restart=function(){clearTimeout(self.tt);self.M=initModel('main');up();};
    }

    // ---------- main ----------
    if(sc==='main'){
      if(!self.mainG){var mb2=new Buf(CFG.W,CFG.H);bg(mb2,2);var MC=CFG.MAIN;snowman(mb2,MC[0],MC[1],DEF,{eyes:1,nose:1,mouth:1,arms:1,scarf:1,hat:1});self.mainG=mb2.paths();self.mainA=mb2.a.slice();}
      v.snowG=snowLayer(self.mainA);
      v.start=function(){self.M=initModel('field');up();};v.howTo=function(){if(typeof HOST!=='undefined')HOST.tutorial(null,true);};
      v.cont=function(){go(M.order.length===3?'decorate':'field');};
    }
    if(sc!=='draw'&&sc!=='main'&&sc!=='done')v.g=b.paths();
    if(sc==='done')v.g=self.doneG;
    if(sc==='main')v.g=self.mainG;
    return v;
  }
}`;
}

// ================= PC markup =================
const PCG = { PHONE: false, W: 320, H: 180, S: 3, TW: 40, TH: 16, OX: 0, OY: 52, FO: 0, POS: [20, 160], PATH: [[90, 164], [140, 136], [120, 104], [180, 82], [240, 104], [232, 140]], CX: 160, DCX: 150, GY: 150, WAIT: [8, 174], FAILY: 172, BOARD: 448, SIGN: [189, 93, 48, 22, 211, 150], MAIN: [236, 160] };
const PHG = { PHONE: true, W: 180, H: 320, S: 2, TW: 22, TH: 32, OX: 2, OY: 64, FO: 14, POS: [30, 298], PATH: [[90, 291], [140, 256], [120, 216], [60, 192], [80, 158]], CX: 90, DCX: 70, GY: 280, WAIT: [6, 316], FAILY: 312, BOARD: 352, SIGN: [114, 218, 58, 22, 142, 280], MAIN: [96, 284] };

const panelBox = (cond, inner) => iff(cond, `<div style="height: 508px; display: flex; flex-direction: column; gap: 10px">${inner}</div>`);
const slotBoxes = (w, svgSize, bgcss) => `<sc-for list="{{slots}}" as="sl" hint-placeholder-count="3">
<button type="button" onClick="{{sl.pick}}" onPointerDown="{{sl.stop}}" disabled="{{sl.off}}" aria-pressed="{{sl.on}}" aria-label="{{sl.aria}}" style="width: ${w}px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 0 6px; box-sizing: border-box; ${bgcss} border: 2px solid {{sl.bc}}; cursor: pointer; ${FONT}">
${iff('sl.filled', svg16('sl.g', '0 0 50 50', svgSize, svgSize))}
${iff('sl.empty', `<div style="width: ${svgSize}px; height: ${svgSize}px; display: flex; align-items: center; justify-content: center; color: #5a5f73; font-size: 26px">?</div>`, 'true')}
<span style="font-size: 12px; color: {{sl.fc}}; white-space: nowrap">{{sl.label}}</span>
<span style="${MONO}; font-size: 10px; color: #8fb3d1">{{sl.sizeText}}</span>
</button>
</sc-for>`;
const bubble = iff('heavy', `<div style="position: absolute; {{bubbleStyle}}; transform: translate(-50%, -100%); padding: 6px 12px; background: #ffffff; color: #1a1a24; border: 3px solid #1a1a24; box-shadow: 4px 4px 0 #1a1a24; font-size: 20px; white-space: nowrap; pointer-events: none">너무 무거워!</div>`);
const burstTag = iff('burst', `<div style="position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); padding: 6px 14px; background: #0b1a33; color: #ffffff; border: 3px solid #cfe6f5; font-size: 18px; white-space: nowrap; pointer-events: none">함박눈이 펑펑 내려요</div>`);
const failBubble = iff('sFail', `<div class="wob" style="position: absolute; {{failStyle}}; transform: translate(-50%, -100%); max-width: 300px; padding: 6px 12px; background: #e43b44; color: #ffffff; border: 3px solid #1a1a24; box-shadow: 4px 4px 0 #1a1a24; font-size: 17px; text-align: center; animation: wobble 0.4s steps(2) 3">{{failText}}</div>`);
const flakesMarkup = `<sc-for list="{{flakes}}" as="f" hint-placeholder-count="0"><span class="flake" style="{{f.style}}"></span></sc-for>`;
const tile = (list, as, h = 64) => `<sc-for list="{{${list}}}" as="${as}" hint-placeholder-count="3">
<button type="button" onClick="{{${as}.toggle}}" aria-pressed="{{${as}.pressed}}" style="width: 64px; height: ${h}px; flex: none; padding: ${h < 56 ? 3 : 4}px 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: {{${as}.bg}}; border: 3px solid {{${as}.bc}}; cursor: pointer; ${FONT}">
<span style="flex: 1; display: flex; align-items: center">${svg16(`${as}.g`, `{{${as}.vb}}`, `{{${as}.w}}`, `{{${as}.h}}`)}</span>
<span style="font-size: 12px; color: #ffffff; white-space: nowrap">{{${as}.name}}</span>
</button>
</sc-for>`;
const toolBtn = (key, label, w, h, showLabel) => `<button type="button" onClick="{{${key}}}" aria-label="${label}"${key === 'mirror' ? ' aria-pressed="{{mirrorPressed}}"' : ''} style="width: ${w}px; height: ${h}px; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-sizing: border-box; ${['undo', 'redo'].includes(key) ? 'background: #0b1a33; color: #ffffff; border: 3px solid #8fb3d1' : `background: {{tb.${key}.bg}}; color: {{tb.${key}.fg}}; border: 3px solid {{tb.${key}.bc}}`}; cursor: pointer; ${FONT}">${icon(key, 22)}${showLabel ? `<span style="font-size: 12px">${label}</span>` : ''}</button>`;
const board = (pad) => `<div onPointerUp="{{stop}}" onPointerLeave="{{stop}}" style="display: grid; grid-template-columns: {{cols}}; gap: 1px; padding: 1px; background: #5a5f73; border: 3px solid #1a1a24; touch-action: none; flex: none; align-self: flex-start; margin-top: ${pad}px">
<sc-for list="{{cells}}" as="c" hint-placeholder-count="256"><button type="button" aria-label="{{c.label}}" onPointerDown="{{c.down}}" onPointerEnter="{{c.enter}}" style="width: {{cs}}px; height: {{cs}}px; padding: 0; border: 0; background: {{c.bg}}; cursor: crosshair; display: block"></button></sc-for>
</div>`;
const swatch = (size) => `<sc-for list="{{swatches}}" as="w" hint-placeholder-count="17"><button type="button" onClick="{{w.pick}}" aria-label="{{w.label}}" aria-pressed="{{w.pressed}}" style="width: ${size}px; height: ${size}px; flex: none; padding: 0; background: {{w.bg}}; border: 2px solid #1a1a24; box-shadow: {{w.ring}}; cursor: pointer"></button></sc-for>`;
const sizePills = (w) => `<sc-for list="{{sizes}}" as="z" hint-placeholder-count="4"><button type="button" onClick="{{z.pick}}" aria-pressed="{{z.pressed}}" style="width: ${w}px; min-height: 44px; padding: 0; background: {{z.bg}}; color: {{z.fg}}; border: 3px solid #1a1a24; ${MONO}; font-size: 12px; cursor: pointer">{{z.label}}</button></sc-for>`;
const tplBtns = (h) => `<sc-for list="{{tpls}}" as="tp" hint-placeholder-count="2"><button type="button" onClick="{{tp.pick}}" aria-label="{{tp.aria}}" title="{{tp.aria}}" style="flex: 1; min-width: 0; height: ${h}px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 0; background: #0b1a33; color: #ffffff; border: 3px solid #8fb3d1; ${FONT}; font-size: 12px; cursor: pointer">${svg16('tp.g', '{{tp.vb}}', '{{tp.w}}', '{{tp.h}}')}<span style="white-space: nowrap">{{tp.name}}</span></button></sc-for>`;
const clearBtn = `<button type="button" onClick="{{clear}}" style="${BTN2}; min-height: 44px; padding: 0 6px; font-size: 16px; background: #9e2835; border-color: #e43b44; box-shadow: inset -4px -4px 0 #1a1a24">전체 지우기</button>`;
const editBtn = (h, label) => `<button type="button" onClick="{{${h}}}" style="${BTN2}; min-height: 44px; padding: 0 6px; font-size: 16px">${label}</button>`;
const input = (val, on, max, extra) => `<input type="text" value="{{${val}}}" onChange="{{${on}}}" maxlength="${max}" style="height: 44px; box-sizing: border-box; padding: 0 10px; background: #0b1a33; color: #ffffff; border: 3px solid #8fb3d1; ${FONT}; font-size: 19px; ${extra || ''}">`;

const pcGame = `
${iff('santaOn', `<div class="santa" style="top: 67px; width: 150px; height: 39px; --u: 3px"><div class="sp bobB">${svg16('sp.body', '0 0 50 13', 150, 39)}</div><div class="sp bobB"><div class="sp nod">${svg16('sp.head', '0 0 50 13', 150, 39)}</div></div><div class="sp bobB">${svg16('sp.reins', '0 0 50 13', 150, 39)}</div><div class="sp bobA"><div class="sp legA">${svg16('sp.d1a', '0 0 50 13', 150, 39)}</div><div class="sp legB">${svg16('sp.d1b', '0 0 50 13', 150, 39)}</div></div><div class="sp bobA d2"><div class="sp legA">${svg16('sp.d2a', '0 0 50 13', 150, 39)}</div><div class="sp legB">${svg16('sp.d2b', '0 0 50 13', 150, 39)}</div></div></div>
<div aria-hidden="true" style="position: absolute; left: 774px; top: 48px; width: 84px; height: 84px; border-radius: 50%; overflow: hidden; pointer-events: none"><div style="position: absolute; left: -774px; top: -48px; width: 960px; height: 540px"><div class="santa" style="top: 67px; width: 150px; height: 39px; --u: 3px"><div class="sp bobB">${svg16('ss.body', '0 0 50 13', 150, 39)}</div><div class="sp bobB"><div class="sp nod">${svg16('ss.head', '0 0 50 13', 150, 39)}</div></div><div class="sp bobB">${svg16('ss.reins', '0 0 50 13', 150, 39)}</div><div class="sp bobA"><div class="sp legA">${svg16('ss.d1a', '0 0 50 13', 150, 39)}</div><div class="sp legB">${svg16('ss.d1b', '0 0 50 13', 150, 39)}</div></div><div class="sp bobA d2"><div class="sp legA">${svg16('ss.d2a', '0 0 50 13', 150, 39)}</div><div class="sp legB">${svg16('ss.d2b', '0 0 50 13', 150, 39)}</div></div></div></div></div>`)}${svg16('g', '0 0 320 180', 960, 540, '게임 화면')}
${iff('isMain', `<div style="position: absolute; left: 0; top: 0; pointer-events: none">${svg16('snowG', '0 0 320 180', 960, 540)}</div>
<div style="position: absolute; left: 56px; top: 92px; width: 470px; display: flex; flex-direction: column; gap: 14px">
<h1 style="margin: 0; font-size: 72px; font-weight: 400; line-height: 1.05; color: #ffffff; text-shadow: 5px 5px 0 #1a1a24; word-break: keep-all">픽셀 눈사람 만들기</h1>
<p style="margin: 0; font-size: 26px; color: #cfe6f5; text-shadow: 3px 3px 0 #1a1a24">굴려서 쌓고, 직접 그린 장식으로 꾸며요</p>
</div>
<p class="blink" style="position: absolute; left: 56px; top: 452px; margin: 0; ${MONO}; font-size: 18px; color: #feae34; text-shadow: 3px 3px 0 #1a1a24; animation: blink 1.2s steps(2) infinite">PRESS START</p>`, 'true')}
${iff('isField', `${bubble}
${burstTag}`)}
${iff('isStack', `<div style="position: absolute; left: 20px; top: 20px; padding: 6px 12px; background: #0b1a33; color: #feae34; border: 3px solid #feae34; font-size: 19px">{{sHint}}</div>
${failBubble}`)}
${iff('isDeco', iff('sel', `<div style="position: absolute; {{selStyle}}; border: 3px dashed #feae34; pointer-events: none"><span style="position: absolute; left: -3px; bottom: 100%; margin-bottom: 4px; padding: 2px 8px; background: #feae34; color: #1a1a24; font-size: 15px; white-space: nowrap">{{selText}}</span></div>`, 'true'))}
${iff('isDone', `<div style="position: absolute; left: 0; top: 0; pointer-events: none">${svg16('snowG', '0 0 320 180', 960, 540)}</div>
<div style="position: absolute; left: 573px; top: 285px; width: 132px; height: 51px; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 30px; color: #ffffff; text-shadow: 3px 3px 0 #5c3a1e; white-space: nowrap">{{name}}</div>
${iff('shot', `<div style="position: absolute; inset: 0; background: #ffffff; opacity: 0; animation: flash 0.5s steps(4)"></div>`)}
${iff('saved', `<div style="position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); padding: 8px 16px; background: #0b1a33; color: #ffffff; border: 3px solid #feae34; font-size: 18px; white-space: nowrap">{{toastText}}</div>`)}
${iff('shareOpen', `<div onClick="{{closeShare}}" style="position: absolute; inset: 0; background: rgba(11,26,51,0.72)"></div>
<div role="dialog" aria-label="공유하기" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 520px; display: flex; flex-direction: column; gap: 12px; padding: 18px 20px; box-sizing: border-box; background: #0b1a33; border: 4px solid #8fb3d1; box-shadow: 6px 6px 0 #1a1a24">
<div style="display: flex; align-items: center; justify-content: space-between"><h2 style="margin: 0; font-size: 28px; font-weight: 400; color: #feae34">공유하기</h2><button type="button" onClick="{{closeShare}}" aria-label="닫기" style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0; background: none; color: #ffffff; border: 0; cursor: pointer">${icon('close', 26)}</button></div>
<div style="align-self: center; border: 3px solid #1a1a24">${svg16('g', '0 0 320 180', 448, 252, '공유할 눈사람 사진')}</div>
<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-size: 20px; color: #ffffff">{{shareTitle}}</span><span style="${MONO}; font-size: 11px; color: #8fb3d1">{{shareFile}} · 960×540</span></div>
<div style="display: flex; gap: 8px"><button type="button" onClick="{{shSave}}" style="${BTN1}; font-size: 19px">${icon('download', 22)}PNG로 내려받기</button><button type="button" onClick="{{shLink}}" style="${BTN2}; width: 150px; flex: none; min-height: 54px">${icon('link', 20)}링크 복사</button></div>
<p style="margin: 0; font-size: 15px; color: #cfe6f5">인스타그램에 올리려면 폰에서 공유하기를 눌러 앱을 고르거나, 내려받은 사진을 올려요.</p>
</div>`)}`)}
${iff('isDraw', `<div style="position: absolute; inset: 0; background: #1d3b66; display: flex; gap: 24px; padding: 24px 28px; box-sizing: border-box">
<div style="display: flex; flex-direction: column; gap: 6px; flex: none">
${toolBtn('pencil', '연필', 56, 56, true)}
${toolBtn('eraser', '지우개', 56, 56, true)}
${toolBtn('fill', '채우기', 56, 56, true)}
${toolBtn('picker', '스포이드', 56, 56, true)}
${toolBtn('mirror', '대칭', 56, 56, true)}
<div style="height: 6px"></div>
${toolBtn('undo', '되돌리기', 56, 56, true)}
${toolBtn('redo', '다시', 56, 56, true)}
</div>
${board(14)}
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<span style="${LABEL}">캔버스 크기</span>
<div style="display: flex; gap: 6px">${sizePills(72)}</div>
<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="${LABEL}">팔레트 16색 + 투명</span><span style="font-size: 14px; color: #ffffff">{{colorName}}</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 4px">${swatch(44)}</div>
<div style="display: flex; gap: 6px">${editBtn('flipH', '좌우 뒤집기')}${editBtn('flipV', '상하 뒤집기')}${clearBtn}</div>
<span style="${LABEL}">눈사람 위 미리보기</span>
<div style="display: flex; align-items: flex-end; gap: 16px">
${svg16('prev', '0 0 48 60', 96, 120, '눈사람 머리 위 미리보기 2배')}
${svg16('prev', '0 0 48 60', 48, 60, '실제 크기 미리보기')}
<span style="font-size: 14px; color: #8fb3d1">2× · 실제 크기</span>
</div>
</div>
</div>`)}`;

const pcPanel = `${panelBox('isMain', `<p style="margin: 0; font-size: 30px; color: #feae34; line-height: 1.1">어서 와요</p>
${p('눈덩이 3개를 굴려 쌓고, 내가 그린 픽셀 장식을 입혀 나만의 눈사람을 완성해요.')}
<div style="flex: 1"></div>
<button type="button" onClick="{{start}}" style="${BTN1}; min-height: 60px; font-size: 26px">시작하기</button>
<div style="display: flex; gap: 8px"><button type="button" onClick="{{cont}}" style="${BTN2}; width: auto; flex: 1">이어하기</button><button type="button" onClick="{{howTo}}" style="${BTN2}; width: 104px; flex: none; padding: 0 8px; font-size: 17px">게임 방법</button></div>
<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px; background: #0b1a33; border: 2px solid #5a5f73">
<span style="${LABEL}">저장된 눈사람</span>
<span style="font-size: 20px; color: #ffffff">눈송이</span>
<span style="font-size: 15px; color: #cfe6f5">장식 6개 · 내 장식 3개</span>
</div>
<div style="display: flex; justify-content: space-between; font-size: 15px; color: #8fb3d1"><span>한 판 5~10분</span><span>효과음 켜짐</span></div>`)}
${panelBox('isField', `${h1('눈 굴리기')}
${p('눈 쌓인 칸을 지나가면 그 눈을 흡수해 커져요. 지나간 자리에는 눈이 다시 내려 쌓여요.')}
<div style="display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="${LABEL}">크기</span><span style="font-size: 22px; color: #ffffff">{{sizeText}}</span></div>
<div style="height: 22px; box-sizing: border-box; border: 3px solid #1a1a24; background: #0b1a33"><div style="height: 100%; background: #feae34; {{gaugeStyle}}"></div></div>
<div style="display: flex; justify-content: space-between; ${MONO}; font-size: 10px; color: #8fb3d1"><span>8px</span><span>48px</span></div>
</div>
<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="${LABEL}">만든 눈덩이</span><span style="${MONO}; font-size: 11px; color: #cfe6f5">{{count}}</span></div>
<div style="display: flex; gap: 9px">
${slotBoxes(62, 50, 'background: #0b1a33;')}
</div>
<span style="font-size: 14px; color: #8fb3d1; white-space: nowrap">{{pcHint}}</span>
${iff('notReady', `<button type="button" onClick="{{place}}" style="${BTN1}">놓기 ${k('SPACE')}</button>`, 'true')}
${iff('ready', `<button type="button" onClick="{{toStack}}" style="${BTN1}">쌓으러 가기</button>`)}
<div style="display: flex; gap: 8px">
<button type="button" onClick="{{snowfall}}" style="${BTN2}; padding: 0 4px; font-size: 17px">함박눈</button>
<button type="button" onClick="{{newBall}}" style="${BTN2}; padding: 0 4px; font-size: 17px">새 눈덩이</button>
</div>`)}
${panelBox('isStack', `${h1('쌓기')}
${p('눈덩이를 가운데로 끌어오거나 아래에서 눌러 올려요. 크기 순서는 상관없어요!', 'font-size: 15px')}
<div style="display: flex; flex-direction: column; gap: 6px">
<sc-for list="{{sRows}}" as="r" hint-placeholder-count="3">
<button type="button" onClick="{{r.pick}}" disabled="{{r.off}}" style="display: flex; align-items: center; gap: 10px; padding: 4px 8px; background: #0b1a33; border: 3px solid {{r.bc}}; text-align: left; cursor: pointer; ${FONT}">
${svg16('r.g', '0 0 50 50', 50, 50)}
<span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 18px; color: #ffffff">{{r.name}}</span><span style="font-size: 14px; color: {{r.fc}}">{{r.status}}</span></span>
</button>
</sc-for>
</div>
<div style="flex: 1"></div>
<button type="button" onClick="{{toDeco}}" disabled="{{sNotDone}}" style="${BTN1}; opacity: {{sOp}}">꾸미러 가기</button>
<div style="display: flex; gap: 8px">
<button type="button" onClick="{{reroll}}" style="${BTN2}; padding: 0 4px; font-size: 17px">다시 굴리기</button>
<button type="button" onClick="{{unstack}}" style="${BTN2}; padding: 0 4px; font-size: 17px">모두 내리기</button>
</div>`)}
${panelBox('isDeco', `<div style="display: flex; align-items: center; justify-content: space-between; gap: 6px">${h1('꾸미기', 26)}<div role="group" aria-label="크기를 바꿀 장식" style="display: flex; gap: 4px"><sc-for list="{{selOpts}}" as="so" hint-placeholder-count="2"><button type="button" onClick="{{so.pick}}" aria-pressed="{{so.pressed}}" aria-label="{{so.aria}}" style="width: 58px; height: 44px; padding: 0; background: {{so.bg}}; color: {{so.fg}}; border: 3px solid {{so.bc}}; ${FONT}; font-size: 17px; cursor: pointer">{{so.label}}</button></sc-for></div></div>
<span style="${LABEL}">기본 장식</span>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px">
${tile('base', 't', 48)}
</div>
<span style="${LABEL}">내 장식함</span>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px">
${tile('mine', 'm', 48)}
<button type="button" onClick="{{toDraw}}" style="height: 48px; padding: 0; background: #0b1a33; color: #feae34; border: 3px dashed #feae34; ${FONT}; font-size: 15px; cursor: pointer">+ 그리기</button>
</div>
<div style="display: flex; gap: 6px">
<button type="button" onClick="{{toggleScale}}" style="${BTN2}; min-height: 44px; padding: 0 2px; font-size: 15px">{{scaleText}}</button>
<button type="button" onClick="{{flipIt}}" style="${BTN2}; min-height: 44px; padding: 0 4px; font-size: 16px">뒤집기</button>
<button type="button" onClick="{{detach}}" style="${BTN2}; min-height: 44px; padding: 0 4px; font-size: 16px">{{detachText}}</button>
</div>
<button type="button" onClick="{{toDone}}" style="${BTN1}">완성</button>`)}
${panelBox('isDraw', `${h1('그리기')}
<span style="${LABEL}">기본 장식 가져와서 고치기</span>
<div style="display: flex; gap: 6px">${tplBtns(52)}</div>
<span style="${LABEL}">무엇을 그릴까요</span>
<div style="display: flex; flex-direction: column; gap: 6px">
<sc-for list="{{dTargets}}" as="tg" hint-placeholder-count="2"><button type="button" onClick="{{tg.pick}}" aria-pressed="{{tg.pressed}}" style="display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 4px 8px; box-sizing: border-box; background: {{tg.bg}}; border: 3px solid {{tg.bc}}; text-align: left; cursor: pointer; ${FONT}"><span style="width: 34px; flex: none; display: flex; justify-content: center">${svg16('tg.g', '{{tg.vb}}', '{{tg.w}}', '{{tg.h}}')}</span><span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 17px; color: {{tg.fg}}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{tg.n}}</span><span style="font-size: 13px; color: {{tg.sc}}">{{tg.sub}}</span></span></button></sc-for>
</div>
<label style="display: flex; flex-direction: column; gap: 6px"><span style="${LABEL}">{{dNameLabel}}</span>
${input('dName', 'onDName', 10)}</label>
<div style="flex: 1"></div>
<button type="button" onClick="{{dSave}}" style="${BTN1}">저장</button>
<button type="button" onClick="{{dCancel}}" style="${BTN2}">취소</button>`)}
${panelBox('isDone', `${h1('완성!', 34)}
${p('이름표를 달고 사진을 찍어 두세요.')}
<label style="display: flex; flex-direction: column; gap: 6px"><span style="${LABEL}">이름표</span>
${input('name', 'onName', 6)}</label>
<div style="display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; background: #0b1a33; border: 2px solid #5a5f73; font-size: 16px; color: #cfe6f5">
<span style="${LABEL}">기록</span>
<span>{{rec1}}</span>
<span>{{rec2}}</span>
<span>{{rec3}}</span>
</div>
<div style="flex: 1"></div>
<button type="button" onClick="{{snap}}" style="${BTN1}">사진 찍기</button>
<button type="button" onClick="{{openShare}}" style="${BTN2}">${icon('share', 22)}공유하기</button>
<button type="button" onClick="{{restart}}" style="${BTN2}">처음부터</button>`)}`;

const pcHints = `${iff('isMain', `<div style="display: flex; align-items: center; gap: 14px">${k('ENTER')}<span>시작하기</span>${sep}<span>PC는 가로 화면, 폰은 세로 화면에서도 할 수 있어요</span></div>`, 'true')}
${iff('isField', `<div style="display: flex; align-items: center; gap: 14px">${k('&larr;')}${k('&uarr;')}${k('&darr;')}${k('&rarr;')}<span>또는</span>${k('WASD')}<span>굴리기</span>${sep}${k('SPACE')}<span>놓기</span>${sep}<span>마우스로 끌어도 굴러가요</span>${sep}<span>굴린 자리에 눈이 다시 쌓여요</span></div>`)}
${iff('isStack', `<div style="display: flex; align-items: center; gap: 14px"><span>내가 굴린 눈덩이 그대로 쌓아요</span>${sep}<span>크기 순서는 자유예요. 큰 머리도 OK!</span>${sep}<span style="color: #8fb3d1">다시 굴리기를 하면 올린 눈덩이는 남아요</span></div>`)}
${iff('isDeco', `<div style="display: flex; align-items: center; gap: 14px"><span>장식을 눌러 붙이고 떼요</span>${sep}<span>눈사람 위 모자·얼굴을 눌러 골라서 크기 조절</span>${sep}<span style="color: #8fb3d1">1×·2×·3× 정수배, 회전 없이 뒤집기만</span></div>`)}
${iff('isDraw', `<div style="display: flex; align-items: center; gap: 14px"><span>클릭하거나 끌어서 칠해요</span>${sep}<span>대칭을 켜면 좌우가 함께 그려져요</span>${sep}<span style="color: #8fb3d1">{{dSizeText}} 캔버스</span></div>`)}
${iff('isDone', `<div style="display: flex; align-items: center; gap: 14px"><span>사진은 PNG로 저장돼요</span>${sep}<span>폰에서는 공유하기로 인스타그램·카카오톡에 바로 올려요</span></div>`)}`;

function pcBody() {
  return `<div style="width: 1280px; height: 720px; box-sizing: border-box; background: #0b1a33; color: #ffffff; ${FONT}; display: flex; flex-direction: column; overflow: hidden">
<div style="height: 72px; flex: none; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 24px; box-sizing: border-box">
<div style="display: flex; align-items: center; gap: 12px">${svg16('logo', '0 0 16 20', 32, 40)}<span style="font-size: 26px; color: #ffffff">픽셀 눈사람 만들기</span></div>
<ol aria-label="진행 단계" style="display: flex; gap: 6px; margin: 0; padding: 0; list-style: none">
<sc-for list="{{steps}}" as="st" hint-placeholder-count="6"><li style="display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 12px; box-sizing: border-box; font-size: 17px; background: {{st.bg}}; color: {{st.fg}}; border: 2px solid {{st.bc}}"><span style="${MONO}; font-size: 11px">{{st.num}}</span>{{st.label}}</li></sc-for>
</ol>
<span style="${MONO}; font-size: 12px; color: #8fb3d1">PC 320x180 x3</span>
</div>
<div style="height: 548px; flex: none; display: flex; align-items: flex-start; gap: 20px; padding: 0 24px">
<div tabindex="0" role="application" aria-label="게임 화면. 눈밭에서는 끌거나 방향키로 굴리고 스페이스로 놓기. 쌓기에서는 눈덩이를 가운데로 끌어오기" onPointerDown="{{fDown}}" onPointerMove="{{fMove}}" onPointerUp="{{fUp}}" onPointerCancel="{{fCancel}}" onKeyDown="{{fKey}}" style="position: relative; width: 960px; height: 540px; flex: none; border: 4px solid #8fb3d1; box-shadow: 6px 6px 0 #1a1a24; overflow: hidden; background: #0b1a33; touch-action: none">
${pcGame}
</div>
<div style="width: 244px; height: 548px; flex: none; box-sizing: border-box; background: #1d3b66; border: 4px solid #8fb3d1; box-shadow: 6px 6px 0 #1a1a24; padding: 16px">
${pcPanel}
</div>
</div>
<div style="flex: 1; display: flex; align-items: center; padding: 0 24px; font-size: 17px; color: #cfe6f5">
${pcHints}
</div>
</div>`;
}

// ================= Phone markup =================
const at = (top, inner, extra = '') => `<div style="position: absolute; left: 15px; right: 15px; top: ${top}px; ${extra}">${inner}</div>`;
function phoneBody() {
  return `<div style="width: 390px; height: 844px; box-sizing: border-box; background: #0b1a33; color: #ffffff; ${FONT}; position: relative; overflow: hidden">
${iff('isGame', `${at(0, `<sc-if value="{{notMain}}" hint-placeholder-val="{{ true }}"><h1 style="margin: 0; font-size: 26px; font-weight: 400; color: #feae34">{{title}}</h1></sc-if>
${iff('isMain', `<span style="font-size: 20px; color: #ffffff">픽셀 눈사람</span>`)}
<span style="${MONO}; font-size: 12px; color: #8fb3d1">{{stepText}}</span>`, 'height: 56px; display: flex; align-items: center; justify-content: space-between')}
<div role="application" aria-label="게임 화면. 눈밭에서는 손가락으로 끌어서 굴리기. 쌓기에서는 눈덩이를 가운데로 끌어오기" onPointerDown="{{fDown}}" onPointerMove="{{fMove}}" onPointerUp="{{fUp}}" onPointerCancel="{{fCancel}}" style="position: absolute; left: 15px; top: 56px; width: 360px; height: 640px; overflow: hidden; box-shadow: 0 0 0 3px #8fb3d1; touch-action: none">
${svg16('g', '0 0 180 320', 360, 640, '게임 화면')}
${iff('santaOn', `<div class="santa ph" style="top: 227px; width: 100px; height: 26px; --u: 2px"><div class="sp bobB">${svg16('sp.body', '0 0 50 13', 100, 26)}</div><div class="sp bobB"><div class="sp nod">${svg16('sp.head', '0 0 50 13', 100, 26)}</div></div><div class="sp bobB">${svg16('sp.reins', '0 0 50 13', 100, 26)}</div><div class="sp bobA"><div class="sp legA">${svg16('sp.d1a', '0 0 50 13', 100, 26)}</div><div class="sp legB">${svg16('sp.d1b', '0 0 50 13', 100, 26)}</div></div><div class="sp bobA d2"><div class="sp legA">${svg16('sp.d2a', '0 0 50 13', 100, 26)}</div><div class="sp legB">${svg16('sp.d2b', '0 0 50 13', 100, 26)}</div></div></div>
<div aria-hidden="true" style="position: absolute; left: 266px; top: 214px; width: 52px; height: 52px; border-radius: 50%; overflow: hidden; pointer-events: none"><div style="position: absolute; left: -266px; top: -214px; width: 360px; height: 640px"><div class="santa ph" style="top: 227px; width: 100px; height: 26px; --u: 2px"><div class="sp bobB">${svg16('ss.body', '0 0 50 13', 100, 26)}</div><div class="sp bobB"><div class="sp nod">${svg16('ss.head', '0 0 50 13', 100, 26)}</div></div><div class="sp bobB">${svg16('ss.reins', '0 0 50 13', 100, 26)}</div><div class="sp bobA"><div class="sp legA">${svg16('ss.d1a', '0 0 50 13', 100, 26)}</div><div class="sp legB">${svg16('ss.d1b', '0 0 50 13', 100, 26)}</div></div><div class="sp bobA d2"><div class="sp legA">${svg16('ss.d2a', '0 0 50 13', 100, 26)}</div><div class="sp legB">${svg16('ss.d2b', '0 0 50 13', 100, 26)}</div></div></div></div></div>`)}
${iff('isMain', `<div style="position: absolute; left: 0; top: 0; pointer-events: none">${svg16('snowG', '0 0 180 320', 360, 640)}</div>
<div style="position: absolute; left: 24px; top: 56px; right: 24px; display: flex; flex-direction: column; gap: 10px">
<h1 style="margin: 0; font-size: 52px; font-weight: 400; line-height: 1.05; color: #ffffff; text-shadow: 4px 4px 0 #1a1a24; word-break: keep-all">픽셀 눈사람 만들기</h1>
<p style="margin: 0; font-size: 20px; color: #cfe6f5; text-shadow: 2px 2px 0 #1a1a24">굴려서 쌓고, 그려서 꾸며요</p>
</div>`)}
${iff('isField', `${iff('finger', `<div style="position: absolute; {{fingerStyle}}; width: 44px; height: 44px; margin: -22px 0 0 -22px; box-sizing: border-box; border: 3px dashed #feae34; border-radius: 50%; pointer-events: none"></div>`, 'true')}
${bubble}
${burstTag}
<div style="position: absolute; left: 8px; top: 8px; display: flex; gap: 6px; padding: 6px; background: #0b1a33; border: 2px solid #8fb3d1">
${slotBoxes(60, 50, '')}
</div>`)}
${iff('isStack', `<div style="position: absolute; left: 50%; top: 14px; transform: translateX(-50%); padding: 6px 12px; background: #0b1a33; color: #feae34; border: 3px solid #feae34; font-size: 18px; white-space: nowrap">{{sHint}}</div>
${failBubble.replace('max-width: 300px', 'max-width: 220px')}`)}
${iff('isDeco', `<div role="group" aria-label="크기를 바꿀 장식" onPointerDown="{{segStop}}" style="position: absolute; left: 8px; top: 8px; display: flex; gap: 4px"><sc-for list="{{selOpts}}" as="so" hint-placeholder-count="2"><button type="button" onClick="{{so.pick}}" aria-pressed="{{so.pressed}}" aria-label="{{so.aria}}" style="width: 58px; height: 44px; padding: 0; background: {{so.bg}}; color: {{so.fg}}; border: 3px solid {{so.bc}}; ${FONT}; font-size: 17px; cursor: pointer">{{so.label}}</button></sc-for></div>
${iff('sel', `<div style="position: absolute; {{selStyle}}; border: 3px dashed #feae34; pointer-events: none"><span style="position: absolute; left: -3px; bottom: 100%; margin-bottom: 4px; padding: 2px 8px; background: #feae34; color: #1a1a24; font-size: 14px; white-space: nowrap">{{selText}}</span></div>`, 'true')}`)}
${iff('isDone', `<div style="position: absolute; left: 0; top: 0; pointer-events: none">${svg16('snowG', '0 0 180 320', 360, 640)}</div>
<div style="position: absolute; left: 232px; top: 440px; width: 108px; height: 34px; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 22px; color: #ffffff; text-shadow: 2px 2px 0 #5c3a1e; white-space: nowrap">{{name}}</div>
${iff('shot', `<div style="position: absolute; inset: 0; background: #ffffff; opacity: 0; animation: flash 0.5s steps(4)"></div>`)}
${iff('saved', `<div style="position: absolute; left: 50%; top: 16px; transform: translateX(-50%); padding: 8px 14px; background: #0b1a33; color: #ffffff; border: 3px solid #feae34; font-size: 17px; white-space: nowrap">{{toastText}}</div>`)}`)}
</div>`, 'true')}
${iff('isMain', `${at(712, `<button type="button" onClick="{{start}}" style="${BTN1}; min-height: 60px; font-size: 26px">시작하기</button>
<div style="display: flex; gap: 8px"><button type="button" onClick="{{cont}}" style="${BTN2}; min-height: 52px; width: auto; flex: 1">이어하기</button><button type="button" onClick="{{howTo}}" style="${BTN2}; min-height: 52px; width: 118px; flex: none; font-size: 18px">게임 방법</button></div>`, 'display: flex; flex-direction: column; gap: 8px')}`, 'true')}
${iff('isField', `${at(708, `<span style="font-size: 16px; color: #8fb3d1">크기</span>
<div style="flex: 1; height: 20px; box-sizing: border-box; border: 3px solid #1a1a24; background: #1d3b66"><div style="height: 100%; background: #feae34; {{gaugeStyle}}"></div></div>
<span style="font-size: 18px; width: 48px; text-align: right">{{sizeText}}</span>`, 'height: 28px; display: flex; align-items: center; gap: 10px')}
${at(748, `<button type="button" onClick="{{newBall}}" style="${BTN2}; width: 100px; flex: none; min-height: 56px; padding: 0; font-size: 17px">새 눈덩이</button>
<button type="button" onClick="{{snowfall}}" style="${BTN2}; width: 100px; flex: none; min-height: 56px; padding: 0; font-size: 17px">함박눈</button>
${iff('notReady', `<button type="button" onClick="{{place}}" style="${BTN1}; min-height: 56px; font-size: 24px">놓기</button>`, 'true')}
${iff('ready', `<button type="button" onClick="{{toStack}}" style="${BTN1}; min-height: 56px; font-size: 20px">쌓으러 가기</button>`)}`, 'display: flex; gap: 6px')}
<p style="position: absolute; left: 15px; right: 15px; top: 814px; margin: 0; font-size: 15px; color: #cfe6f5; text-align: center; white-space: nowrap">{{slotHint}}</p>`)}
${iff('isStack', `${at(704, `<sc-for list="{{sRows}}" as="r" hint-placeholder-count="3"><button type="button" onClick="{{r.pick}}" disabled="{{r.off}}" aria-label="{{r.name}} {{r.status}}" style="flex: 1; min-width: 0; height: 66px; display: flex; align-items: center; gap: 4px; padding: 0 6px; box-sizing: border-box; background: #1d3b66; border: 3px solid {{r.bc}}; cursor: pointer; ${FONT}">${svg16('r.g', '0 0 50 50', 50, 50)}<span style="display: flex; flex-direction: column; gap: 2px; text-align: left"><span style="font-size: 16px; color: #ffffff">{{r.size}}</span><span style="font-size: 14px; color: {{r.fc}}">{{r.short}}</span></span></button></sc-for>`, 'display: flex; gap: 6px')}
${at(780, `<button type="button" onClick="{{reroll}}" style="${BTN2}; width: 108px; flex: none; min-height: 52px; padding: 0; font-size: 17px">다시 굴리기</button>
<button type="button" onClick="{{unstack}}" style="${BTN2}; width: 84px; flex: none; min-height: 52px; padding: 0; font-size: 17px">내리기</button>
<button type="button" onClick="{{toDeco}}" disabled="{{sNotDone}}" style="${BTN1}; min-height: 52px; padding: 0; font-size: 20px; opacity: {{sOp}}">꾸미러 가기</button>`, 'display: flex; gap: 6px')}`)}
${iff('isDeco', `<div class="tray" style="position: absolute; left: 0; right: 0; top: 704px; height: 74px; display: flex; gap: 6px; padding: 0 15px; box-sizing: border-box; overflow-x: auto">
${tile('base', 't')}
${tile('mine', 'm')}
<button type="button" onClick="{{toDraw}}" style="width: 64px; height: 64px; flex: none; padding: 0; background: #0b1a33; color: #feae34; border: 3px dashed #feae34; ${FONT}; font-size: 15px; cursor: pointer">+ 그리기</button>
</div>
${at(784, `<button type="button" onClick="{{toggleScale}}" style="${BTN2}; width: 74px; flex: none; min-height: 50px; padding: 0; font-size: 15px">{{scaleText}}</button>
<button type="button" onClick="{{flipIt}}" style="${BTN2}; width: 70px; flex: none; min-height: 50px; padding: 0; font-size: 16px">뒤집기</button>
<button type="button" onClick="{{detach}}" style="${BTN2}; width: 70px; flex: none; min-height: 50px; padding: 0; font-size: 16px">{{detachText}}</button>
<button type="button" onClick="{{toDone}}" style="${BTN1}; min-height: 50px; padding: 0; font-size: 21px">완성</button>`, 'display: flex; gap: 6px')}`)}
${iff('isDone', `<label style="position: absolute; left: 15px; right: 15px; top: 710px; display: flex; align-items: center; gap: 10px"><span style="font-size: 16px; color: #8fb3d1; flex: none">이름표</span>${input('name', 'onName', 6, 'flex: 1; min-width: 0; background: #1d3b66')}</label>
${at(766, `<button type="button" onClick="{{snap}}" style="${BTN1}; min-height: 56px; padding: 0 6px; font-size: 20px">사진 찍기</button>
<button type="button" onClick="{{openShare}}" style="${BTN2}; width: 112px; flex: none; min-height: 56px; padding: 0; gap: 4px; font-size: 18px">${icon('share', 20)}공유하기</button>
<button type="button" onClick="{{restart}}" style="${BTN2}; width: 92px; flex: none; min-height: 56px; padding: 0; font-size: 18px">처음부터</button>`, 'display: flex; gap: 6px')}
${iff('shareOpen', `<div onClick="{{closeShare}}" style="position: absolute; inset: 0; background: rgba(11,26,51,0.72)"></div>
<div role="dialog" aria-label="공유하기" style="position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px; padding: 10px 15px 18px; box-sizing: border-box; background: #0b1a33; border-top: 3px solid #8fb3d1">
<div style="align-self: center; width: 48px; height: 5px; background: #5a5f73"></div>
<div style="display: flex; align-items: center; justify-content: space-between"><h2 style="margin: 0; font-size: 24px; font-weight: 400; color: #feae34">공유하기</h2><button type="button" onClick="{{closeShare}}" aria-label="닫기" style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0; background: none; color: #ffffff; border: 0; cursor: pointer">${icon('close', 26)}</button></div>
<div style="display: flex; align-items: center; gap: 14px; padding: 10px; background: #1d3b66; border: 2px solid #5a5f73"><div style="flex: none; border: 2px solid #1a1a24">${svg16('g', '0 0 180 320', 72, 128, '공유할 눈사람 사진')}</div><div style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span style="font-size: 20px; color: #ffffff">{{shareTitle}}</span><span style="${MONO}; font-size: 11px; color: #8fb3d1">{{shareFile}}</span><span style="font-size: 14px; color: #cfe6f5">세로 사진이라 스토리에 딱 맞아요</span></div></div>
<div style="display: flex; justify-content: space-between"><button type="button" onClick="{{shInsta}}" style="width: 72px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; background: none; border: 0; color: #ffffff; ${FONT}; font-size: 14px; cursor: pointer"><span style="width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: #f6a5c0; color: #1a1a24; border: 3px solid #1a1a24; box-shadow: inset -3px -3px 0 rgba(0,0,0,0.25)">${icon('camera', 28)}</span>인스타그램</button>
<button type="button" onClick="{{shKakao}}" style="width: 72px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; background: none; border: 0; color: #ffffff; ${FONT}; font-size: 14px; cursor: pointer"><span style="width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: #feae34; color: #1a1a24; border: 3px solid #1a1a24; box-shadow: inset -3px -3px 0 rgba(0,0,0,0.25)">${icon('chat', 28)}</span>카카오톡</button>
<button type="button" onClick="{{shMsg}}" style="width: 72px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; background: none; border: 0; color: #ffffff; ${FONT}; font-size: 14px; cursor: pointer"><span style="width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: #3e8948; color: #ffffff; border: 3px solid #1a1a24; box-shadow: inset -3px -3px 0 rgba(0,0,0,0.25)">${icon('chat', 28)}</span>메시지</button>
<button type="button" onClick="{{shMore}}" style="width: 72px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; background: none; border: 0; color: #ffffff; ${FONT}; font-size: 14px; cursor: pointer"><span style="width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: #5a5f73; color: #ffffff; border: 3px solid #1a1a24; box-shadow: inset -3px -3px 0 rgba(0,0,0,0.25)">${icon('dots', 28)}</span>더 보기</button></div>
<div style="display: flex; flex-direction: column; gap: 6px"><button type="button" onClick="{{shSave}}" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 14px; background: #1d3b66; color: #ffffff; border: 3px solid #5a5f73; ${FONT}; font-size: 18px; text-align: left; cursor: pointer">${icon('download', 22)}사진 저장</button>
<button type="button" onClick="{{shLink}}" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 14px; background: #1d3b66; color: #ffffff; border: 3px solid #5a5f73; ${FONT}; font-size: 18px; text-align: left; cursor: pointer">${icon('link', 22)}링크 복사</button></div>
<p style="margin: 0; font-size: 13px; color: #8fb3d1; text-align: center">휴대폰 공유 창 예시 · 보이는 앱은 휴대폰마다 달라요</p>
</div>`)}`)}
${iff('isDraw', `${at(0, `<button type="button" onClick="{{dCancel}}" style="${BTN2}; width: 72px; min-height: 44px; padding: 0; font-size: 17px">취소</button>
<h1 style="margin: 0; font-size: 22px; font-weight: 400; color: #feae34">{{dTitle}}</h1>
<button type="button" onClick="{{dSave}}" style="${BTN1}; width: 72px; min-height: 44px; padding: 0; font-size: 18px">저장</button>`, 'height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 8px')}
<div style="position: absolute; left: 15px; right: 15px; top: 62px; display: flex; align-items: center; gap: 6px">
<sc-for list="{{dTargets}}" as="tg" hint-placeholder-count="2"><button type="button" onClick="{{tg.pick}}" aria-pressed="{{tg.pressed}}" aria-label="{{tg.short}} 그리기" style="width: 72px; flex: none; height: 44px; display: flex; align-items: center; justify-content: center; gap: 4px; padding: 0; background: {{tg.bg}}; color: {{tg.fg}}; border: 3px solid {{tg.bc}}; ${FONT}; font-size: 17px; cursor: pointer">{{tg.short}}</button></sc-for>
<label style="flex: 1; min-width: 0; display: flex"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">{{dNameLabel}}</span>${input('dName', 'onDName', 10, 'flex: 1; min-width: 0; background: #1d3b66')}</label>
</div>
<div style="position: absolute; left: 0; right: 0; top: 116px; display: flex; justify-content: center">
${board(0)}
</div>
${at(484, sizePills(84), 'display: flex; gap: 6px')}
${at(538, ['pencil|연필', 'eraser|지우개', 'fill|채우기', 'picker|스포이드', 'mirror|대칭', 'undo|되돌리기', 'redo|다시 하기'].map(x => toolBtn(x.split('|')[0], x.split('|')[1], 46, 50, false)).join('\n'), 'display: flex; gap: 6px; justify-content: space-between')}
<div style="position: absolute; left: 0; right: 0; top: 596px; height: 56px; display: flex; align-items: center; gap: 8px; padding: 0 15px; box-sizing: border-box; overflow-x: auto">${swatch(44)}</div>
<span style="position: absolute; left: 15px; top: 660px; font-size: 14px; color: #8fb3d1">미리보기 · {{colorName}}</span>
<div style="position: absolute; left: 15px; top: 682px">${svg16('prev', '0 0 48 60', 96, 120, '눈사람 머리 위 미리보기')}</div>
<div style="position: absolute; left: 123px; right: 15px; top: 682px; display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; gap: 6px">${editBtn('flipH', '좌우 뒤집기')}${editBtn('flipV', '상하 뒤집기')}</div>
${clearBtn}
</div>
<div style="position: absolute; left: 123px; right: 15px; top: 782px; display: flex; align-items: center; gap: 6px"><span style="width: 50px; flex: none; font-size: 12px; line-height: 1.2; color: #8fb3d1; white-space: nowrap">기본<br>가져오기</span>${tplBtns(50)}</div>`)}
</div>`;
}

// ================= files =================
const PC = [['Main', 'main', '시작 화면'], ['Field', 'field', '눈밭 - 눈 굴리기'], ['Stack', 'stack', '쌓기'], ['Decorate', 'decorate', '꾸미기'], ['Draw', 'draw', '그리기'], ['Done', 'done', '완성']];
const PH = [['PhoneField', 'field', '폰 - 눈밭'], ['PhoneStack', 'stack', '폰 - 쌓기'], ['PhoneDecorate', 'decorate', '폰 - 꾸미기'], ['PhoneDraw', 'draw', '폰 - 그리기'], ['PhoneDone', 'done', '폰 - 완성']];
module.exports = { pcBody, phoneBody, flowCode, PCG, PHG, CSS, PAL, ENGINE };
