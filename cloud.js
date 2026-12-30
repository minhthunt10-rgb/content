// Kết nối trang Kế hoạch Content (content.msminhthu.com) với Google Sheet "Quản lý học sinh".
// - Đăng nhập bằng tài khoản trợ giảng (cùng tên + mật khẩu với Phiếu học tập).
// - Tạo window.claude giả lập: db / user / assets / downloads, để các tab cũ chạy y như trong Claude.
// - Dữ liệu giữ tạm trong máy (đọc nhanh, mất mạng vẫn xem được), ghi thì gửi lên Sheet sau 0,8 giây.
// - Máy chủ chỉ trả về dữ liệu tab được xem và từ chối ghi vào tab chỉ xem.
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbyTeTQOBHySLBjd1FTP5st8gnoOdeK92T2gXVAsjWSyVsH4mxZkIDnXtlwO6p6MRQya/exec";
  var AK = "ct-auth", CK = "ct-cache";
  var auth = null;
  try { auth = JSON.parse(localStorage.getItem(AK) || "null"); } catch (e) {}
  try { if (location.search.indexOf("demo") >= 0 && /^(file:|http:\/\/(localhost|127\.0\.0\.1))/.test(location.href)) { auth = { token: "demo", user: "co", ten: "Cô (thử)", role: "co", demo: 1 }; } } catch (e) {}

  if (!auth || !auth.token) { showLogin(); return; }

  // ---------- bộ nhớ ----------
  var cache = { since: 0, me: null, docs: {} };
  try { var c0 = JSON.parse(localStorage.getItem(CK) || "null"); if (c0 && c0.user === auth.user) cache = c0; } catch (e) {}
  cache.user = auth.user;
  var mem = cache.docs;   // {coll: {id: data}}
  var pending = {};       // "coll\u0001id" -> op
  var listeners = [];
  function persist() { try { localStorage.setItem(CK, JSON.stringify(cache)); } catch (e) {} }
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
      if (l.col !== c || (l.doc && id != null && l.doc !== id)) return;
      setTimeout(function () { try { l.cb(l.doc ? docSnap(c, l.doc) : colSnap(c)); } catch (e) { console.error(e); } }, 0);
    });
  }
  function listen(c, d, cb) {
    var l = { col: c, doc: d, cb: cb }; listeners.push(l);
    ready.then(function () { try { cb(d ? docSnap(c, d) : colSnap(c)); } catch (e) { console.error(e); } });
    return function () { var i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
  }

  // ---------- quyền ----------
  var me = cache.me || { user: auth.user, ten: auth.ten, role: auth.role, perms: {} };
  var COLL = {
    addday: ["today", "backup"], approve: ["today"], chan: ["today"], edits: ["today", "backup"], plan: ["today"],
    posted: ["today"], sched: ["today", "backup"], scheduled: ["today"], sent: ["today"], swaps: ["today", "backup"],
    tophoto: ["today", "backup"], weekly: ["today"], bkhide: ["today", "backup"],
    mine: ["today", "backup", "diem"], myphotos: ["today", "backup", "diem"],
    vteam: ["tiktok"], ideapool: ["pillar"], ideadone: ["pillar"], mkt: ["chiso"]
  };
  function canWriteColl(c) {
    if (me.role === "co") return true;
    if (c === "data/users/" + me.user) return true;
    return (COLL[c] || []).some(function (t) { return me.perms[t] === "s"; });
  }

  // ---------- gọi máy chủ ----------
  function api(action, data) {
    if (auth.demo) return Promise.resolve(demoApi(action, data));
    var body = Object.assign({ action: action, code: auth.token }, data || {});
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.code === "badcode") { logout("Phiên đăng nhập đã hết, bạn đăng nhập lại nhé."); throw new Error("badcode"); }
        return j;
      });
  }
  function demoApi(action) {
    if (action === "ctPull" && location.search.indexOf("demo=tg") >= 0) return { ok: true, docs: [], me: { user: "trogiang1", ten: "Trợ giảng Lan", role: "tg", perms: { today: "s", diem: "x", tieuchi: "x" } }, now: Date.now() };
    if (action === "ctPull") return { ok: true, docs: [], me: { user: "co", ten: "Cô (thử)", role: "co", perms: { today: "s", backup: "s", todo: "s", notes: "s", tiktok: "s", tieuchi: "s", pillar: "s", diem: "s", chiso: "s" } }, now: Date.now() };
    if (action === "ctPush") return { ok: true, saved: [], denied: [] };
    if (action === "ctAccounts") return { ok: true, items: [{ user: "co", ten: "Cô Minh Thư", on: true, role: "co", ct: {} }, { user: "trogiang1", ten: "Trợ giảng Lan", on: true, role: "tg", ct: { today: "s", diem: "x", tieuchi: "x" } }, { user: "trogiang2", ten: "Trợ giảng Huy", on: true, role: "tg", ct: {} }] };
    if (action === "ctPerms") return { ok: true };
    return { ok: false, error: "demo" };
  }

  var pullBusy = false;
  function pull(full) {
    if (pullBusy) return Promise.resolve();
    pullBusy = true;
    return api("ctPull", { since: full ? 0 : cache.since }).then(function (j) {
      if (!j || !j.ok) return;
      if (j.me) { me = j.me; cache.me = j.me; window.claude.__cloud.me = me; document.dispatchEvent(new CustomEvent("ct-me", { detail: me })); }
      var touched = {};
      if (full) {   // bỏ những bộ sưu tập không còn được xem
        var keep = {}; (j.docs || []).forEach(function (o) { keep[o.c] = 1; });
        Object.keys(mem).forEach(function (c) { if (!keep[c] && !hasPending(c)) { delete mem[c]; touched[c] = 1; } });
      }
      (j.docs || []).forEach(function (o) {
        if (pending[o.c + "\u0001" + o.id]) return;   // máy này đang sửa: giữ bản của máy
        var m = colData(o.c);
        if (o.del) delete m[o.id]; else m[o.id] = o.d;
        touched[o.c] = 1;
      });
      cache.since = Math.max(cache.since || 0, j.now || 0);
      persist();
      Object.keys(touched).forEach(function (c) { notify(c, null); });
    }).catch(function (e) { if (String(e && e.message) !== "badcode") status("Đang mất mạng – dữ liệu đang xem là bản lưu trong máy."); })
      .then(function () { pullBusy = false; });
  }
  function hasPending(c) { return Object.keys(pending).some(function (k) { return k.split("\u0001")[0] === c; }); }

  var pushT = 0, pushing = false;
  function queue(c, id, data, del) {
    pending[c + "\u0001" + id] = del ? { c: c, id: id, del: 1 } : { c: c, id: id, d: clone(data) };
    clearTimeout(pushT); pushT = setTimeout(flush, 800);
    status("Đang lưu…");
  }
  function flush() {
    if (pushing) { clearTimeout(pushT); pushT = setTimeout(flush, 500); return; }
    var keys = Object.keys(pending); if (!keys.length) return;
    var ops = keys.map(function (k) { return pending[k]; }), sent = {};
    keys.forEach(function (k) { sent[k] = pending[k]; });
    pushing = true;
    api("ctPush", { ops: ops }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || "push");
      keys.forEach(function (k) { if (pending[k] === sent[k]) delete pending[k]; });
      if (j.denied && j.denied.length) { status("Tài khoản của bạn chỉ được XEM phần này – thay đổi không được lưu.", 1); pull(true); }
      else status("Đã lưu ✓");
    }).catch(function (e) {
      if (String(e && e.message) === "badcode") return;
      status("Chưa lưu lên được – máy sẽ thử lại.", 1);
      clearTimeout(pushT); pushT = setTimeout(flush, 8000);
    }).then(function () { pushing = false; });
  }
  window.addEventListener("beforeunload", function (e) {
    if (Object.keys(pending).length || pushing) { flush(); e.preventDefault(); e.returnValue = ""; }
  });

  // ---------- window.claude giả lập ----------
  function docRef(c, id) {
    return {
      id: id,
      get: function () { return ready.then(function () { return docSnap(c, id); }); },
      set: function (v, opt) {
        if (!canWriteColl(c)) { status("Tài khoản của bạn chỉ được XEM phần này.", 1); return Promise.reject({ code: "permission_denied" }); }
        var m = colData(c); m[id] = opt && opt.merge ? Object.assign({}, m[id] || {}, clone(v)) : clone(v);
        persist(); notify(c, id); queue(c, id, m[id]); return Promise.resolve();
      },
      update: function (v) { return this.set(v, { merge: true }); },
      delete: function () {
        if (!canWriteColl(c)) { status("Tài khoản của bạn chỉ được XEM phần này.", 1); return Promise.reject({ code: "permission_denied" }); }
        var m = colData(c); delete m[id]; persist(); notify(c, id); queue(c, id, null, true); return Promise.resolve();
      },
      onSnapshot: function (cb) { return listen(c, id, cb); }
    };
  }
  var db = {
    collection: function (c) {
      return {
        doc: function (id) { return docRef(c, String(id)); },
        add: function (v) { var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); var r = docRef(c, id); return r.set(v).then(function () { return r; }); },
        get: function () { return ready.then(function () { return colSnap(c); }); },
        onSnapshot: function (cb) { return listen(c, null, cb); }
      };
    }
  };
  function toB64(blob) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
      r.onerror = function () { no({ code: "read_failed" }); };
      r.readAsDataURL(blob);
    });
  }
  // ảnh to thì thu nhỏ còn cạnh dài 2000px trước khi gửi (nhẹ, nhanh hơn)
  function shrink(blob) {
    if (!/^image\/(jpeg|png|webp)$/.test(blob.type || "") || blob.size < 1.5 * 1024 * 1024) return Promise.resolve(blob);
    return new Promise(function (ok) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 2000 / Math.max(im.width, im.height)), cv = document.createElement("canvas");
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(u);
        cv.toBlob(function (b) { ok(b && b.size < blob.size ? b : blob); }, "image/jpeg", 0.88);
      };
      im.onerror = function () { URL.revokeObjectURL(u); ok(blob); };
      im.src = u;
    });
  }
  var assets = {
    upload: function (blob) {
      status("Đang tải ảnh lên Drive…");
      return shrink(blob).then(function (b) {
        return toB64(b).then(function (b64) { return api("ctUpload", { b64: b64, mime: b.type || "application/octet-stream", name: blob.name || "anh" }); })
          .then(function (j) {
            if (!j || !j.ok) { status((j && j.error) || "Chưa tải được ảnh.", 1); throw { code: (j && j.code) || "upload_failed" }; }
            status("Đã tải ảnh ✓");
            return { id: j.id, url: j.url, sizeBytes: j.size, contentType: j.type };
          });
      });
    },
    delete: function () { return Promise.resolve(); },   // ảnh cũ vẫn nằm trong thư mục Drive, cô tự dọn khi cần
    list: function () { return Promise.resolve({ assets: [], usage: {} }); }
  };
  var downloads = {
    save: function (o) {
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data]);
      var u = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = u; a.download = o.filename || "tai-ve"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      return Promise.resolve();
    }
  };
  var user = {
    id: function () { return Promise.resolve(me.user); },
    name: function () { return Promise.resolve(me.ten); },
    isOwner: function () { return Promise.resolve(me.role === "co"); },
    canEdit: function () { return Promise.resolve(me.role === "co"); },
    can: function () { return me.role === "co" || Object.keys(me.perms || {}).some(function (t) { return me.perms[t] === "s"; }); }
  };
  var readyRes; var ready = new Promise(function (r) { readyRes = r; });
  window.claude = {
    __cloud: { me: me, api: api, pull: pull, logout: function () { logout(); }, canWriteColl: canWriteColl },
    use: function (name) {
      var v = { db: db, user: user, assets: assets, downloads: downloads }[name] || null;
      return ready.then(function () { return v; });
    }
  };

  // lần đầu (máy chưa có dữ liệu) chờ tải xong; đã có thì mở ngay rồi cập nhật ngầm
  if (cache.since) { readyRes(); pull(false); }
  else pull(true).then(readyRes, readyRes);
  setInterval(function () { if (document.visibilityState === "visible" && !Object.keys(pending).length) pull(false); }, 30000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") pull(false); });

  // ---------- thanh trạng thái nhỏ ----------
  var stEl = null, stT = 0;
  function status(msg, warn) {
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { status(msg, warn); }); return; }
    if (!stEl) {
      stEl = document.createElement("div");
      stEl.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:200;font:600 13px/1.3 system-ui,sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.15);pointer-events:none;max-width:92vw;text-align:center";
      document.body.appendChild(stEl);
    }
    stEl.textContent = msg; stEl.hidden = false;
    stEl.style.background = warn ? "#fff1d6" : "#eef5e8"; stEl.style.color = warn ? "#8a5300" : "#3f6e2a";
    clearTimeout(stT); stT = setTimeout(function () { stEl.hidden = true; }, warn ? 4500 : 1600);
  }

  function logout(msg) {
    try { localStorage.removeItem(AK); localStorage.removeItem(CK); } catch (e) {}
    if (msg) try { sessionStorage.setItem("ct-msg", msg); } catch (e) {}
    location.reload();
  }

  // ---------- màn hình đăng nhập ----------
  function showLogin() {
    window.claude = { __cloud: { login: true }, use: function () { return new Promise(function () {}); } };   // các tab đứng yên
    function build() {
      var css = document.createElement("style");
      css.textContent =
        "body.ct-login > *:not(.ct-lg){display:none!important}" +
        ".ct-lg{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#eef5e8 0%,#fbf7ef 55%,#fdf0e6 100%);font-family:system-ui,'Segoe UI',sans-serif}" +
        ".ct-card{background:#fff;border:1px solid #e3e9dc;border-radius:20px;box-shadow:0 18px 40px rgba(63,110,42,.12);padding:28px 24px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px}" +
        ".ct-card img{width:64px;height:64px;border-radius:50%;align-self:center;object-fit:cover}" +
        ".ct-card h1{margin:0;text-align:center;font-size:21px;color:#3f6e2a}" +
        ".ct-card p{margin:-6px 0 4px;text-align:center;font-size:13.5px;color:#6b7065}" +
        ".ct-card label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700;color:#4b5046}" +
        ".ct-card input{font:inherit;font-size:16px;padding:11px 13px;border:1px solid #d6dccf;border-radius:12px;outline:none}" +
        ".ct-card input:focus{border-color:#5a923f;box-shadow:0 0 0 3px rgba(90,146,63,.15)}" +
        ".ct-card button{font:inherit;font-size:16px;font-weight:800;padding:12px;border:0;border-radius:12px;background:#3f6e2a;color:#fff;cursor:pointer}" +
        ".ct-card button:disabled{opacity:.6}" +
        ".ct-card label.ct-luu{flex-direction:row;align-items:center;gap:10px;font-size:14px;font-weight:500;cursor:pointer}.ct-card label.ct-luu[hidden]{display:none}" +
        ".ct-luu input{width:20px;height:20px;flex:none;margin:0;padding:0;accent-color:#3f6e2a}" +
        ".ct-err{background:#fff1d6;color:#8a5300;border-radius:10px;padding:8px 12px;font-size:13.5px;font-weight:600}" +
        ".ct-foot{text-align:center;font-size:12px;color:#8a8f84}";
      document.head.appendChild(css);
      var wrap = document.createElement("div"); wrap.className = "ct-lg";
      wrap.innerHTML = '<form class="ct-card" autocomplete="on">' +
        '<img src="assets/logo.png" alt="">' +
        '<h1>Kế hoạch Content</h1><p>Grow with English – Ms. Minh Thư</p>' +
        '<div class="ct-err" hidden></div>' +
        '<label>Tên đăng nhập<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>' +
        '<label>Mật khẩu<input name="password" type="password" autocomplete="current-password" required></label>' +
        '<label class="ct-luu" hidden><input type="checkbox" name="luu">Lưu mật khẩu trên máy này</label>' +
        '<button type="submit">Đăng nhập</button>' +
        '<div class="ct-foot">Dùng tài khoản trợ giảng cô đã cấp (giống trang Phiếu học tập).</div></form>';
      document.body.appendChild(wrap); document.body.classList.add("ct-login");
      var f = wrap.querySelector("form"), err = wrap.querySelector(".ct-err"), btn = wrap.querySelector("button");
      var m0 = ""; try { m0 = sessionStorage.getItem("ct-msg") || ""; sessionStorage.removeItem("ct-msg"); } catch (e) {}
      if (m0) { err.textContent = m0; err.hidden = false; }
      // Lưu mật khẩu: nhờ kho mật khẩu của trình duyệt giữ (Chrome, Edge), không ghi vào dữ liệu trang
      var coLuu = !!(window.PasswordCredential && navigator.credentials);
      wrap.querySelector(".ct-luu").hidden = !coLuu;
      function luuMk(user, pw, ten) {
        if (!coLuu || !f.luu.checked) return Promise.resolve();
        try {
          return Promise.race([navigator.credentials.store(new PasswordCredential({ id: user, password: pw, name: ten || user })), new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {});
        } catch (e) { return Promise.resolve(); }
      }
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        btn.disabled = true; btn.textContent = "Đang kiểm tra…"; err.hidden = true;
        fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "tgLogin", user: f.username.value, pw: f.password.value }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok) {
              localStorage.setItem(AK, JSON.stringify({ token: j.token, user: j.user, ten: j.ten, role: j.role }));
              return luuMk(j.user, f.password.value, j.ten).then(function () { location.reload(); });
            }
            var code = j && j.code;
            err.textContent = code === "wrong" ? "Sai tên đăng nhập hoặc mật khẩu." : code === "locked" ? "Nhập sai nhiều lần – chờ 15 phút rồi thử lại." : code === "off" ? "Tài khoản đang bị tắt – liên hệ cô." : "Chưa đăng nhập được, thử lại nhé.";
            err.hidden = false; btn.disabled = false; btn.textContent = "Đăng nhập";
          })
          .catch(function () { err.textContent = "Không kết nối được – kiểm tra mạng rồi thử lại."; err.hidden = false; btn.disabled = false; btn.textContent = "Đăng nhập"; });
      });
    }
    if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
  }
})();
