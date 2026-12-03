// Nơi lưu dự phòng: khi trang KHÔNG chạy trong Claude (mở file trên máy, hoặc đăng ở nơi khác),
// tạo một window.claude giả lập, lưu mọi thứ vào localStorage của trình duyệt.
// Khi trang được đăng lên Claude (có window.claude thật), file này không làm gì cả.
(function () {
  if (window.claude && window.claude.use) return;
  var KEY = "tpl-db";
  var mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { mem = {}; }
  var listeners = [];   // {col, doc, cb}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function colData(c) { return mem[c] || (mem[c] = {}); }
  function docSnap(c, id) {
    var d = (mem[c] || {})[id];
    return { id: id, exists: d !== undefined, data: function () { return clone(d); } };
  }
  function colSnap(c) {
    var m = mem[c] || {};
    var docs = Object.keys(m).map(function (id) { return docSnap(c, id); });
    return { docs: docs, size: docs.length, empty: !docs.length, forEach: function (f) { docs.forEach(f); } };
  }
  function notify(c, id) {
    listeners.slice().forEach(function (l) {
      if (l.col !== c) return;
      if (l.doc && l.doc !== id) return;
      setTimeout(function () { try { l.cb(l.doc ? docSnap(c, l.doc) : colSnap(c)); } catch (e) { console.error(e); } }, 0);
    });
  }
  function listen(c, d, cb) {
    var l = { col: c, doc: d, cb: cb }; listeners.push(l);
    setTimeout(function () { try { cb(d ? docSnap(c, d) : colSnap(c)); } catch (e) { console.error(e); } }, 0);
    return function () { var i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
  }
  function docRef(c, id) {
    return {
      id: id,
      get: function () { return Promise.resolve(docSnap(c, id)); },
      set: function (v, opt) { var m = colData(c); m[id] = opt && opt.merge ? Object.assign({}, m[id] || {}, clone(v)) : clone(v); persist(); notify(c, id); return Promise.resolve(); },
      update: function (v) { var m = colData(c); m[id] = Object.assign({}, m[id] || {}, clone(v)); persist(); notify(c, id); return Promise.resolve(); },
      delete: function () { var m = colData(c); delete m[id]; persist(); notify(c, id); return Promise.resolve(); },
      onSnapshot: function (cb) { return listen(c, id, cb); }
    };
  }
  var db = {
    collection: function (c) {
      return {
        doc: function (id) { return docRef(c, String(id)); },
        add: function (v) { var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return docRef(c, id).set(v).then(function () { return docRef(c, id); }); },
        get: function () { return Promise.resolve(colSnap(c)); },
        onSnapshot: function (cb) { return listen(c, null, cb); }
      };
    }
  };
  // Kho ảnh giả lập khi mở trên máy: giữ ảnh ngay trong trình duyệt (dạng data URL).
  var assets = {
    upload: function (blob) {
      return new Promise(function (ok, no) {
        var r = new FileReader();
        r.onload = function () { ok({ id: "local" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), url: r.result, sizeBytes: blob.size, contentType: blob.type }); };
        r.onerror = function () { no({ code: "read_failed" }); };
        r.readAsDataURL(blob);
      });
    },
    delete: function () { return Promise.resolve(); },
    list: function () { return Promise.resolve({ assets: [], usage: {} }); }
  };
  var user = { id: function () { return Promise.resolve("local"); }, can: function () { return true; } };
  window.claude = {
    __localShim: true,
    use: function (name) {
      if (name === "db") return Promise.resolve(db);
      if (name === "user") return Promise.resolve(user);
      if (name === "assets") return Promise.resolve(assets);
      return Promise.resolve(null);   // downloads, assets, sample...: không có khi mở ngoài Claude
    }
  };
})();
