// Host glue: layout choice and scaling, saving, PNG export, sharing, keyboard.
(function () {
  'use strict';
  var KEY = 'pixel-snowman-save-v1';
  var LAYOUT = {
    pc: { w: 1280, h: 720, tpl: 'tpl-pc' },
    phone: { w: 390, h: 844, tpl: 'tpl-phone' }
  };
  var rt = null, layout = null, saveTimer = null;

  // ---------- saving ----------
  var FIELDS = ['slots', 'snowAt', 'order', 'on', 'dk', 'sel', 'fscale', 'fflip', 'scale', 'flip', 'name', 'topSrc', 'faceSrc'];
  function pickDrawing(d) { return { n: d.n, g: d.g.slice(), color: d.color, name: d.name }; }
  function save(M) {
    if (!M || !M.slots || !M.slots.length) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      var o = { v: 1, at: Date.now() };
      FIELDS.forEach(function (k) { o[k] = M[k]; });
      o.fc = pickDrawing(M.fc); o.dr = pickDrawing(M.dr);
      try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage full or blocked */ }
    }, 400);
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      return s && s.v === 1 && s.slots && s.slots.length ? s : null;
    } catch (e) { return null; }
  }
  function apply(M, S) {
    FIELDS.forEach(function (k) { if (S[k] !== undefined) M[k] = S[k]; });
    ['fc', 'dr'].forEach(function (k) {
      var d = S[k]; if (!d) return;
      M[k].n = d.n; M[k].g = d.g.slice(); M[k].color = d.color; M[k].name = d.name;
      M[k].hist = []; M[k].fut = [];
    });
  }
  function summary() {
    var S = load();
    if (!S) return { name: '아직 없어요', info: '시작하기를 눌러 첫 눈사람을 만들어요' };
    var base = 0, mine = 0, on = S.on || {};
    ['eyes', 'nose', 'mouth', 'arms', 'scarf', 'hat'].forEach(function (k) { if (on[k]) base++; });
    var top = S.topSrc === 'mine' ? 'mine' : 'base', face = S.faceSrc === 'mine' ? 'mine' : 'base';
    if (on.star) { if (top === 'mine') mine++; else base++; }
    if (on.face) { if (face === 'mine') mine++; else base++; }
    ['glasses', 'cheeks'].forEach(function (k) { if (on[k]) mine++; });
    var info = S.order.length === 3 ? '장식 ' + base + '개 · 내 장식 ' + mine + '개' : '눈덩이 ' + S.slots.length + '개 굴리는 중';
    return { name: S.name || '눈사람', info: info };
  }

  // ---------- picture ----------
  function picture(A, CFG, name) {
    // phone: 1080x1920, the size Instagram stories use
    var s = CFG.PHONE ? 6 : 3, W = CFG.W, H = CFG.H;
    var c = document.createElement('canvas');
    c.width = W * s; c.height = H * s;
    var x = c.getContext('2d');
    var img = x.createImageData(W, H), d = img.data;
    for (var i = 0; i < W * H; i++) {
      var hex = PAL[A[i]] || '#000000';
      d[i * 4] = parseInt(hex.substr(1, 2), 16);
      d[i * 4 + 1] = parseInt(hex.substr(3, 2), 16);
      d[i * 4 + 2] = parseInt(hex.substr(5, 2), 16);
      d[i * 4 + 3] = 255;
    }
    var t = document.createElement('canvas'); t.width = W; t.height = H;
    t.getContext('2d').putImageData(img, 0, 0);
    x.imageSmoothingEnabled = false;
    x.drawImage(t, 0, 0, W * s, H * s);
    // name tag, same spot as on screen
    var tag = CFG.PHONE ? { x: 116, y: 220, w: 54, h: 17, f: 11 } : { x: 191, y: 95, w: 44, h: 17, f: 10 };
    if (name) {
      x.save();
      x.beginPath(); x.rect(tag.x * s, tag.y * s, tag.w * s, tag.h * s); x.clip();
      x.font = (tag.f * s) + "px 'Do Hyeon', sans-serif";
      x.textAlign = 'center'; x.textBaseline = 'middle';
      var cx = (tag.x + tag.w / 2) * s, cy = (tag.y + tag.h / 2) * s;
      x.fillStyle = '#5c3a1e'; x.fillText(name, cx + s, cy + s);
      x.fillStyle = '#ffffff'; x.fillText(name, cx, cy);
      x.restore();
    }
    return c;
  }
  function blobOf(canvas) {
    var url = canvas.toDataURL('image/png'), bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: 'image/png' });
  }
  function fileName(name) { return (name || '눈사람').replace(/[\\/:*?"<>|]/g, '') + '.png'; }
  function download(A, CFG, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blobOf(picture(A, CFG, name)));
    a.download = fileName(name);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  // shared files get a plain ASCII name: some share targets (Instagram on Android) fail on other names
  var lastFile = null;
  function fileOf(A, CFG, name) {
    if (lastFile && lastFile.A === A && lastFile.name === name && Date.now() - lastFile.at < 3000) return lastFile.file;
    try {
      var f = new File([blobOf(picture(A, CFG, name))], 'pixel-snowman-' + Date.now() + '.png', { type: 'image/png' });
      lastFile = { A: A, name: name, at: Date.now(), file: f };
      return f;
    } catch (e) { return null; }
  }
  function canShare(A, CFG, name) {
    if (!navigator.share || !navigator.canShare) return false;
    var f = fileOf(A, CFG, name);
    return !!(f && navigator.canShare({ files: [f] }));
  }
  function share(A, CFG, name) {
    var f = fileOf(A, CFG, name);
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
      // files only: Instagram rejects shares that also carry a title or text
      return navigator.share({ files: [f] })
        .then(function () { return '공유했어요'; })
        .catch(function (e) { return e && e.name === 'AbortError' ? '' : '공유하지 못했어요. 사진을 내려받아 올려 주세요'; });
    }
    download(A, CFG, name);
    return Promise.resolve('이 기기에서는 바로 공유가 안 돼서 사진을 내려받았어요');
  }
  function copyLink() {
    var url = location.href.split('#')[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url).then(function () { return '링크를 복사했어요'; }, function () { return '링크: ' + url; });
    }
    return Promise.resolve('링크: ' + url);
  }

  // ---------- layout ----------
  function wanted() {
    var q = /[?&]layout=(pc|phone)/.exec(location.search);
    if (q) return q[1];
    return window.innerWidth < window.innerHeight && window.innerWidth < 820 ? 'phone' : 'pc';
  }
  function fit() {
    var L = LAYOUT[layout], stage = document.getElementById('stage'), app = document.getElementById('app');
    var s = Math.min(window.innerWidth / L.w, window.innerHeight / L.h);
    app.style.width = L.w + 'px'; app.style.height = L.h + 'px';
    app.style.transform = 'scale(' + s + ')';
    stage.style.width = Math.floor(L.w * s) + 'px'; stage.style.height = Math.floor(L.h * s) + 'px';
  }
  function start(kind) {
    var app = document.getElementById('app');
    if (rt && rt.comp.componentWillUnmount) rt.comp.componentWillUnmount();
    app.innerHTML = '';
    layout = kind;
    document.documentElement.setAttribute('data-layout', kind);
    rt = DCRuntime.mount(document.getElementById(LAYOUT[kind].tpl), app, window.SNOW_GAMES[kind]);
    fit();
  }
  function onResize() {
    var w = wanted();
    if (w !== layout && rt && rt.comp.M && rt.comp.M.scene === 'main') start(w); else fit();
  }

  // ---------- keyboard (PC) ----------
  function onKey(e) {
    if (!rt || !rt.v || layout !== 'pc') return;
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, [role="application"]')) return;
    var isPress = e.key === ' ' || e.key === 'Enter';
    if (isPress && t && t.closest && t.closest('button, a')) return;
    var sc = rt.comp.M && rt.comp.M.scene;
    if (sc === 'main' && e.key === 'Enter' && rt.v.start) { e.preventDefault(); rt.v.start(); }
    else if (sc === 'field' && rt.v.fKey) rt.v.fKey(e);
  }

  window.SnowHost = {
    save: save, load: load, apply: apply, summary: summary,
    download: download, share: share, canShare: canShare, copyLink: copyLink,
    boot: function () {
      start(wanted());
      window.addEventListener('resize', onResize);
      document.addEventListener('keydown', onKey);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (rt) rt.schedule(); });
    }
  };
})();
