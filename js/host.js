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
  // returns 'peek' when the picture is shown to long-press instead of downloaded
  function download(A, CFG, name) {
    if (needsPeek(CFG)) { peek(picture(A, CFG, name), name); return 'peek'; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blobOf(picture(A, CFG, name)));
    a.download = fileName(name);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    return 'file';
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
    if (download(A, CFG, name) === 'peek') return Promise.resolve('');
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

  // ---------- small dialogs: new-game warning, picture to long-press ----------
  var modalEl = null;
  var MBTN = "min-height: 52px; padding: 0 14px; box-sizing: border-box; font-family: 'Do Hyeon', sans-serif; font-size: 19px; cursor: pointer; border: 3px solid #1a1a24; text-decoration: none; display: flex; align-items: center; justify-content: center;";
  var MBTN1 = MBTN + ' background: #feae34; color: #1a1a24; box-shadow: inset -4px -4px 0 #f77622;';
  var MBTN2 = MBTN + ' background: #0b1a33; color: #ffffff; border-color: #8fb3d1;';
  function modal(label, inner, width) {
    var el = document.createElement('div');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label);
    el.style.cssText = 'position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(11,26,51,0.88);';
    el.innerHTML = '<div style="width: ' + width + 'px; max-height: 100%; box-sizing: border-box; padding: 20px; display: flex; flex-direction: column; gap: 14px; background: #1d3b66; color: #ffffff; border: 4px solid #8fb3d1; box-shadow: 6px 6px 0 #1a1a24; font-family: \'Do Hyeon\', sans-serif; word-break: keep-all">' + inner + '</div>';
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } e.stopPropagation(); }
    function close() { document.removeEventListener('keydown', key, true); el.remove(); if (modalEl === el) modalEl = null; }
    document.addEventListener('keydown', key, true);
    document.getElementById('app').appendChild(el);
    modalEl = el;
    return { el: el, close: close, q: function (k) { return el.querySelector('[data-k="' + k + '"]'); } };
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // 시작하기 while a snowman is saved: ask before it gets replaced
  function confirmNew(onNew, onCont) {
    var S = load();
    if (!S) { onNew(); return; }
    var m = modal('새로 시작할까요?',
      '<h2 style="margin: 0; font-size: 28px; font-weight: 400; color: #feae34">새로 시작할까요?</h2>' +
      '<p style="margin: 0; font-size: 19px; line-height: 1.45; color: #cfe6f5">저장된 눈사람: <b style="font-weight: 400; color: #ffffff">' + esc(S.name || '눈사람') + '</b><br>새 눈사람을 만들면 저장된 눈사람은 지워져요.</p>' +
      '<div style="display: flex; gap: 8px"><button type="button" data-k="cont" style="' + MBTN1 + ' flex: 1">이어하기</button>' +
      '<button type="button" data-k="new" style="' + MBTN2 + ' flex: 1">새로 시작</button></div>', layout === 'phone' ? 350 : 460);
    m.q('cont').addEventListener('click', function () { m.close(); onCont(); });
    m.q('new').addEventListener('click', function () { m.close(); onNew(); });
    setTimeout(function () { m.q('cont').focus({ preventScroll: true }); }, 0);
  }
  // apps' built-in browsers (KakaoTalk, Instagram, ...) often drop downloads: show the picture to long-press instead
  function inApp() { return /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|DaumApps|; wv\)/i.test(navigator.userAgent); }
  function needsPeek(CFG) { return !!CFG.PHONE && (inApp() || !navigator.share || !navigator.canShare); }
  function peek(canvas, name) {
    var url = canvas.toDataURL('image/png');
    var m = modal('사진 저장',
      '<h2 style="margin: 0; font-size: 26px; font-weight: 400; color: #feae34">사진을 길게 눌러 저장해요</h2>' +
      '<img data-k="img" alt="' + esc(name || '눈사람') + ' 사진" style="display: block; align-self: center; width: 270px; height: 480px; border: 3px solid #1a1a24; image-rendering: pixelated; -webkit-touch-callout: default; -webkit-user-select: auto; user-select: auto">' +
      '<p style="margin: 0; font-size: 16px; line-height: 1.4; color: #cfe6f5">카카오톡이나 인스타 안에서 열었다면, 오른쪽 위 메뉴에서 다른 브라우저로 열면 바로 공유할 수 있어요.</p>' +
      '<div style="display: flex; gap: 8px"><a data-k="dl" style="' + MBTN2 + ' flex: 1">내려받기</a>' +
      '<button type="button" data-k="close" style="' + MBTN1 + ' flex: 1">닫기</button></div>', 330);
    m.q('img').src = url;
    m.q('dl').href = url; m.q('dl').setAttribute('download', fileName(name));
    m.q('close').addEventListener('click', m.close);
    setTimeout(function () { m.q('close').focus({ preventScroll: true }); }, 0);
  }

  // ---------- tutorial (first start, or 게임 방법) ----------
  var TUT_KEY = 'pixel-snowman-tut-v1', tutEl = null;
  function tutSeen() { try { return localStorage.getItem(TUT_KEY) === '1'; } catch (e) { return true; } }
  function tutPic(n) {
    var b = new Buf(64, 48);
    b.rect(0, 0, 64, 48, 2); b.rect(0, 22, 64, 26, 3);
    for (var k = 0; k < 18; k++) b.px((k * 37) % 64, 24 + (k * 13) % 22, 4);
    for (k = 0; k < 9; k++) b.px((k * 23 + 5) % 64, (k * 7) % 18, 3);
    if (n === 0) { b.rect(4, 39, 36, 3, 15); b.rect(4, 39, 36, 1, 14); shadowUnder(b, 48, 44, 16); b.ball(48, 36, 16); b.spr(['...d...', '...dd..', 'dddddd.', 'ddddddd', 'dddddd.', '...dd..', '...d...'], 19, 29); }
    else if (n === 1) snowman(b, 32, 44, [14, 18, 12], {});
    else if (n === 2) snowman(b, 32, 45, [18, 15, 12], { eyes: 1, nose: 1, mouth: 1, arms: 1, scarf: 1, hat: 1 });
    else {
      var g = []; for (var i = 0; i < 64; i++) g.push((i % 8 + (i >> 3)) % 2 ? 4 : 5);
      ['........', '...33...', '..8888..', '..8888..', '..8888..', '.999999.', '33333333', '........'].forEach(function (row, y) {
        for (var i = 0; i < 8; i++) { var c = PCH.indexOf(row.charAt(i)); if (c > 0) g[y * 8 + i] = c; } });
      b.rect(5, 15, 18, 18, 6); b.grid(g, 8, 6, 16, 2);
      snowman(b, 44, 45, [18, 15, 12], { eyes: 1, nose: 1, mouth: 1, arms: 1, top: { g: rowsToGrid(STAR), gw: 16, s: 1 } });
    }
    var c = document.createElement('canvas'); c.width = 64; c.height = 48;
    var x = c.getContext('2d'), im = x.createImageData(64, 48);
    for (var p = 0; p < b.a.length; p++) {
      var hex = PAL[b.a[p]] || '#000000';
      im.data[p * 4] = parseInt(hex.substr(1, 2), 16); im.data[p * 4 + 1] = parseInt(hex.substr(3, 2), 16);
      im.data[p * 4 + 2] = parseInt(hex.substr(5, 2), 16); im.data[p * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  function tutorial(done, replay) {
    if (!replay && tutSeen()) { if (done) done(); return; }
    if (tutEl) return;
    var phone = layout === 'phone', step = 0;
    var STEPS = [
      ['눈 굴리기', phone ? '손가락으로 끌어서 눈덩이를 굴려요. 눈 위를 지날수록 커지고, 놓기를 누르면 하나 완성! 3개를 만들어요.'
        : '방향키(WASD)나 마우스로 눈덩이를 굴려요. 눈 위를 지날수록 커지고, 스페이스로 놓으면 하나 완성! 3개를 만들어요.'],
      ['쌓기', '만든 눈덩이를 가운데로 끌어와 차례로 올려요. 크기 순서는 자유예요.'],
      ['꾸미기', '장식을 눌러 붙이고 떼요. 모자와 얼굴은 1×·2×·3×로 크기를 바꾸고 뒤집을 수 있어요.'],
      ['그리기 · 완성', '내 모자와 얼굴을 픽셀로 직접 그려요. 완성하면 이름을 붙이고 사진을 저장하거나 공유해요.']
    ];
    var W = phone ? 350 : 620, PS = phone ? 4 : 5, FS = phone ? 18 : 20;
    var BTN = "min-height: 52px; padding: 0 16px; box-sizing: border-box; font-family: 'Do Hyeon', sans-serif; font-size: 20px; cursor: pointer; border: 3px solid #1a1a24;";
    var el = document.createElement('div');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '게임 방법');
    el.style.cssText = 'position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(11,26,51,0.88);';
    el.innerHTML =
      '<div style="width: ' + W + 'px; box-sizing: border-box; padding: ' + (phone ? 18 : 24) + 'px; display: flex; flex-direction: column; gap: 14px; background: #1d3b66; color: #ffffff; border: 4px solid #8fb3d1; box-shadow: 6px 6px 0 #1a1a24; font-family: \'Do Hyeon\', sans-serif; word-break: keep-all">' +
      '<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-size: 17px; color: #8fb3d1">게임 방법</span><span data-k="dots" style="display: flex; gap: 6px"></span></div>' +
      '<div data-k="pic" style="align-self: center; border: 3px solid #1a1a24; line-height: 0"></div>' +
      '<h2 data-k="title" style="margin: 0; font-size: ' + (phone ? 28 : 32) + 'px; font-weight: 400; color: #feae34"></h2>' +
      '<p data-k="text" style="margin: 0; min-height: ' + (FS * 3) + 'px; font-size: ' + FS + 'px; line-height: 1.45; color: #cfe6f5"></p>' +
      '<div style="display: flex; gap: 8px"><button type="button" data-k="skip" style="' + BTN + ' flex: none; background: #0b1a33; color: #ffffff; border-color: #8fb3d1">건너뛰기</button>' +
      '<button type="button" data-k="next" style="' + BTN + ' flex: 1; background: #feae34; color: #1a1a24; box-shadow: inset -4px -4px 0 #f77622"></button></div></div>';
    function q(k) { return el.querySelector('[data-k="' + k + '"]'); }
    var pics = STEPS.map(function (_, i) { var c = tutPic(i); c.style.cssText = 'width: ' + 64 * PS + 'px; height: ' + 48 * PS + 'px; image-rendering: pixelated; display: block'; return c; });
    function show() {
      q('pic').innerHTML = ''; q('pic').appendChild(pics[step]);
      q('title').textContent = (step + 1) + '. ' + STEPS[step][0];
      q('text').textContent = STEPS[step][1];
      q('dots').innerHTML = STEPS.map(function (_, i) { return '<span style="width: 12px; height: 12px; background: ' + (i === step ? '#feae34' : '#0b1a33') + '; border: 2px solid #1a1a24"></span>'; }).join('');
      var last = step === STEPS.length - 1;
      q('next').textContent = last ? (replay ? '닫기' : '시작하기!') : '다음';
      q('skip').style.display = last ? 'none' : '';
    }
    function close(go) {
      try { localStorage.setItem(TUT_KEY, '1'); } catch (e) {}
      document.removeEventListener('keydown', key, true);
      el.remove(); tutEl = null;
      if (go && done) done();
    }
    function next() { if (step < STEPS.length - 1) { step++; show(); } else close(true); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' && step > 0) { e.preventDefault(); step--; show(); }
      e.stopPropagation();
    }
    q('next').addEventListener('click', next);
    q('skip').addEventListener('click', function () { close(true); });
    document.addEventListener('keydown', key, true);
    document.getElementById('app').appendChild(el);
    tutEl = el; show();
    setTimeout(function () { q('next').focus({ preventScroll: true }); }, 0);
  }

  // ---------- keyboard (PC) ----------
  function onKey(e) {
    if (!rt || !rt.v || layout !== 'pc' || tutEl || modalEl) return;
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
    download: download, share: share, canShare: canShare, copyLink: copyLink, tutorial: tutorial, confirmNew: confirmNew,
    boot: function () {
      start(wanted());
      window.addEventListener('resize', onResize);
      document.addEventListener('keydown', onKey);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (rt) rt.schedule(); });
    }
  };
})();
