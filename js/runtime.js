// Tiny template runtime: renders <template> markup with {{holes}}, <sc-if> and <sc-for>
// against the values a component's renderVals() returns. No dependencies.
(function () {
  'use strict';

  function DCLogic() {}
  DCLogic.prototype.forceUpdate = function () { if (this.__rt) this.__rt.schedule(); };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{([^}]*)\}\}/g;
  var cache = {};
  function getter(expr) {
    expr = expr.trim();
    if (cache[expr]) return cache[expr];
    var fn;
    if (/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/.test(expr)) {
      var parts = expr.split('.');
      fn = function (ctx) {
        var o = ctx;
        for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; }
        return o;
      };
    } else {
      var f = new Function('ctx', 'with (ctx) { return (' + expr + '); }');
      fn = function (ctx) { try { return f(ctx); } catch (e) { return undefined; } };
    }
    return (cache[expr] = fn);
  }
  function parseParts(str) {
    var out = [], last = 0, m;
    HOLE.lastIndex = 0;
    while ((m = HOLE.exec(str))) {
      if (m.index > last) out.push(str.slice(last, m.index));
      out.push(getter(m[1]));
      last = m.index + m[0].length;
    }
    if (last < str.length) out.push(str.slice(last));
    return out;
  }
  function joinParts(parts, ctx) {
    if (parts.length === 1 && typeof parts[0] === 'function') { var v = parts[0](ctx); return v == null ? '' : String(v); }
    var s = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (typeof p === 'function') { var x = p(ctx); s += x == null ? '' : x; } else s += p;
    }
    return s;
  }
  var EVENTS = { change: 'input' };
  var BOOL = { disabled: 1, checked: 1, hidden: 1, readonly: 1 };

  // build(tplNode, parent, before, binds): clones tplNode into parent and records updaters in binds
  function build(t, parent, before, binds) {
    if (t.nodeType === 3) {
      var text = t.nodeValue;
      var node = document.createTextNode(text.indexOf('{{') >= 0 ? '' : text);
      parent.insertBefore(node, before);
      if (text.indexOf('{{') >= 0) {
        var tp = parseParts(text), lastT = null;
        binds.push(function (ctx) { var s = joinParts(tp, ctx); if (s !== lastT) { node.nodeValue = s; lastT = s; } });
      }
      return;
    }
    if (t.nodeType !== 1) return;
    var tag = t.localName;
    if (tag === 'sc-if') return buildIf(t, parent, before, binds);
    if (tag === 'sc-for') return buildFor(t, parent, before, binds);

    var el = document.importNode(t, false);
    var attrs = Array.prototype.slice.call(t.attributes);
    attrs.forEach(function (a) {
      var name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); return; }
      if (val.indexOf('{{') < 0) return;
      el.removeAttribute(name);
      var lname = name.toLowerCase();
      if (lname.length > 2 && lname.indexOf('on') === 0) {
        var ev = lname.slice(2); ev = EVENTS[ev] || ev;
        var g = getter(val.replace(/^\s*\{\{|\}\}\s*$/g, ''));
        var h = { fn: null };
        el.addEventListener(ev, function (e) { if (typeof h.fn === 'function') h.fn(e); });
        binds.push(function (ctx) { h.fn = g(ctx); });
        return;
      }
      if (lname.indexOf('x-') === 0) name = lname === 'x-viewbox' ? 'viewBox' : lname.slice(2);
      var parts = parseParts(val), last = null;
      if (BOOL[lname] && parts.length === 1 && typeof parts[0] === 'function') {
        var gb = parts[0];
        binds.push(function (ctx) {
          var on = !!gb(ctx) && gb(ctx) !== 'false';
          if (on !== last) { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); last = on; }
        });
        return;
      }
      if (lname === 'value' && (tag === 'input' || tag === 'textarea')) {
        binds.push(function (ctx) {
          var s = joinParts(parts, ctx);
          if (s !== last && document.activeElement !== el) { el.value = s; last = s; }
        });
        return;
      }
      binds.push(function (ctx) { var s = joinParts(parts, ctx); if (s !== last) { el.setAttribute(name, s); last = s; } });
    });
    parent.insertBefore(el, before);
    var kids = t.localName === 'template' ? t.content.childNodes : t.childNodes;
    for (var i = 0; i < kids.length; i++) build(kids[i], el, null, binds);
  }

  function mountChildren(t, parent, anchor) {
    var binds = [], start = document.createComment('['), end = document.createComment(']');
    parent.insertBefore(start, anchor);
    parent.insertBefore(end, anchor);
    for (var i = 0; i < t.childNodes.length; i++) build(t.childNodes[i], parent, end, binds);
    return {
      update: function (ctx) { for (var k = 0; k < binds.length; k++) binds[k](ctx); },
      remove: function () {
        var p = start.parentNode, n = start;
        while (n) { var nx = n.nextSibling; p.removeChild(n); if (n === end) break; n = nx; }
      }
    };
  }

  function buildIf(t, parent, before, binds) {
    var anchor = document.createComment('if');
    parent.insertBefore(anchor, before);
    var g = getter(t.getAttribute('value').replace(/^\s*\{\{|\}\}\s*$/g, ''));
    var inst = null;
    binds.push(function (ctx) {
      var on = !!g(ctx);
      if (on && !inst) inst = mountChildren(t, anchor.parentNode, anchor);
      else if (!on && inst) { inst.remove(); inst = null; }
      if (inst) inst.update(ctx);
    });
  }

  function buildFor(t, parent, before, binds) {
    var anchor = document.createComment('for');
    parent.insertBefore(anchor, before);
    var g = getter(t.getAttribute('list').replace(/^\s*\{\{|\}\}\s*$/g, ''));
    var as = t.getAttribute('as') || 'item';
    var insts = [];
    binds.push(function (ctx) {
      var list = g(ctx) || [];
      while (insts.length > list.length) insts.pop().remove();
      for (var i = 0; i < list.length; i++) {
        if (!insts[i]) insts[i] = mountChildren(t, anchor.parentNode, anchor);
        var c = Object.create(ctx); c[as] = list[i]; c.index = i;
        insts[i].update(c);
      }
    });
  }

  // mount(templateEl, container, ComponentClass) -> runtime
  function mount(tpl, container, Comp) {
    var comp = new Comp();
    var rt = { comp: comp, v: null, queued: false };
    comp.__rt = rt;
    var binds = [];
    var kids = tpl.content.childNodes;
    for (var i = 0; i < kids.length; i++) build(kids[i], container, null, binds);
    rt.render = function () {
      rt.queued = false;
      var v = comp.renderVals();
      rt.v = v;
      for (var k = 0; k < binds.length; k++) binds[k](v);
    };
    rt.schedule = function () {
      if (rt.queued) return;
      rt.queued = true;
      requestAnimationFrame(rt.render);
    };
    rt.render();
    if (comp.componentDidMount) comp.componentDidMount();
    return rt;
  }
  window.DCRuntime = { mount: mount };
})();
