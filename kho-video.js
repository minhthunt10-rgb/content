// Tab "Kho video": video nào đã đăng / chưa đăng, theo mục nội dung và theo tuần (7 video/tuần).
// Danh sách: kho-video-data.js (tạo từ thư mục 3. HỌC LÀM VIDEO trên máy). Trạng thái: db "khovideo/{mã}" = {tiktok:{d},fb:{d},zalo:{d},ra,duyet}.
(function () {
  "use strict";
  var K = window.KHO_VIDEO, root = document.getElementById("v-khovideo"), B = window.CH_BRIDGE;
  if (!K || !root || !B) return;
  var CH = [["tiktok", "TikTok"], ["fb", "Facebook"], ["zalo", "Zalo"]];
  var ST = {}, col = null, muc = "all", loc = "all", q = "", mo = null, ready = false;
  try { muc = localStorage.getItem("kv-muc") || "all"; } catch (e) {}
  if (muc !== "all" && !K.muc.some(function (m) { return m.id === muc; })) muc = "all";

  var css = document.createElement("style");
  css.textContent =
    "#v-khovideo{--g:var(--hv);--gs:var(--hv-bg)}" +
    "#v-khovideo h2{font-family:var(--display);font-size:28px;font-weight:600;margin:4px 0;color:var(--g)}" +
    "#v-khovideo .kv-sub{margin:0 0 14px;color:var(--muted);font-size:14px;line-height:1.55}" +
    "#v-khovideo button{font:inherit;cursor:pointer}" +
    "#v-khovideo .kv-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}" +
    "#v-khovideo .kv-tile{text-align:left;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:12px 14px}" +
    "#v-khovideo .kv-tile b{display:block;font-size:26px;line-height:1.1}#v-khovideo .kv-tile span{font-size:13px;color:var(--muted)}" +
    "#v-khovideo .kv-tile[aria-pressed=true]{border-color:var(--g);background:var(--gs)}" +
    "#v-khovideo .kv-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}" +
    "#v-khovideo .kv-pill{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px 14px;font-size:14px}" +
    "#v-khovideo .kv-pill[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff;font-weight:600}" +
    "#v-khovideo .kv-q{flex:1;min-width:180px;font:inherit;font-size:16px;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink)}" +
    "#v-khovideo .kv-m{font-family:var(--display);font-size:20px;font-weight:600;margin:20px 0 8px;color:var(--ink)}" +
    "#v-khovideo .kv-w{background:var(--surface);border:1px solid var(--line);border-radius:16px;margin-bottom:12px;overflow:hidden}" +
    "#v-khovideo .kv-wh{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 16px;background:var(--gs);font-size:14px}#v-khovideo .kv-wh b{color:var(--g)}" +
    "#v-khovideo .kv-r{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:11px 16px;border-top:1px solid var(--line)}" +
    "#v-khovideo .kv-ma{font-weight:700;font-size:14px;color:var(--br)}#v-khovideo .kv-t{font-size:15px;font-weight:600;line-height:1.4}" +
    "#v-khovideo .kv-s{font-size:13px;color:var(--muted);margin-top:2px}#v-khovideo .kv-s.w{color:var(--br)}#v-khovideo .kv-s.ok{color:var(--g)}" +
    "#v-khovideo .kv-a{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}" +
    "#v-khovideo .kv-c{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:10px;padding:7px 11px;font-size:13px;min-height:36px}" +
    "#v-khovideo a.kv-c{display:inline-flex;align-items:center;text-decoration:none;box-sizing:border-box}" +
    "#v-khovideo .kv-c.on{background:var(--gs);border-color:var(--g);color:var(--g);font-weight:700}" +
    "#v-khovideo .kv-c.go{background:var(--br-bg);border-color:var(--br);color:var(--br);font-weight:600}" +
    "#v-khovideo .kv-r.no{opacity:.62}" +
    "#v-khovideo .kv-ed{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg);border-radius:12px;padding:10px 12px;font-size:14px}" +
    "#v-khovideo .kv-ed input{font:inherit;font-size:16px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}" +
    "#v-khovideo .kv-0{padding:22px;text-align:center;color:var(--muted);background:var(--surface);border:1px dashed var(--line);border-radius:16px}" +
    "@media(max-width:700px){#v-khovideo .kv-r{grid-template-columns:52px minmax(0,1fr)}#v-khovideo .kv-a{grid-column:1/-1;justify-content:flex-start}#v-khovideo .kv-tiles{grid-template-columns:1fr 1fr}}";
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function s(v) { return ST[v.ma] || {}; }
  function dem(v) { return CH.filter(function (c) { return s(v)[c[0]]; }).length; }
  function duyet(v) { var d = s(v).duyet; return d === undefined ? !!v.duyet : !!d; }
  // chualam | ra (video cũ, chưa biết đã đăng chưa) | chua | thieu | du
  function loai(v) {
    if (!v.co) return "chualam";
    if (v.cu && !s(v).ra) return "ra";
    var n = dem(v); return !n ? "chua" : n < CH.length ? "thieu" : "du";
  }
  function dm(d) { return d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "trước đây"; }
  function luu(v, patch) {
    if (!ready || !col) { B.toast("Chưa tải xong dữ liệu, Ms chờ vài giây rồi bấm lại nha"); return; }
    var n = Object.assign({}, s(v), patch); Object.keys(n).forEach(function (k) { if (n[k] === null) delete n[k]; });
    ST[v.ma] = n; ve();
    col.doc(v.ma).set(n).catch(function () { B.toast("Chưa lưu được, Ms thử lại nha"); });
  }
  function hang(v) {
    var l = loai(v), x = s(v), note, cls = "";
    if (l === "chualam") note = v.cho === 1 ? "Đã lồng tiếng, chờ Ms duyệt" : v.cho === 2 ? "Đã có hình, chưa lồng tiếng" : "Chưa dựng hình";
    else if (l === "ra") { note = "Cần rà: đã đăng kênh nào thì bấm kênh đó, rồi bấm “Rà xong”"; cls = "w"; }
    else if (l === "chua") note = "Chưa đăng kênh nào";
    else if (l === "thieu") { note = "Còn thiếu: " + CH.filter(function (c) { return !x[c[0]]; }).map(function (c) { return c[1]; }).join(", "); cls = "w"; }
    else { note = "Đã đăng đủ 3 kênh"; cls = "ok"; }
    var h = '<div class="kv-r' + (v.co ? "" : " no") + '" data-ma="' + v.ma + '"><div class="kv-ma">' + v.ma + '</div><div><div class="kv-t">' + esc(v.ten) + '</div><div class="kv-s ' + cls + '">' + note + "</div></div>";
    if (v.co) {
      h += '<div class="kv-a">' + CH.map(function (c) { var o = x[c[0]]; return '<button type="button" class="kv-c' + (o ? " on" : "") + '" data-k="' + c[0] + '">' + c[1] + (o ? " ✓ " + dm(o.d) : "") + "</button>"; }).join("");
      if (l === "ra") h += '<button type="button" class="kv-c go" data-x="ra">Rà xong</button>';
      h += '<button type="button" class="kv-c' + (duyet(v) ? "" : " go") + '" data-x="duyet">' + (duyet(v) ? "Đã duyệt" : "Chờ duyệt") + "</button>";
      if (v.dr) h += '<a class="kv-c" target="_blank" rel="noopener" href="https://drive.google.com/file/d/' + encodeURIComponent(v.dr) + '/view">Mở video</a>';
      if (v.cap) h += '<button type="button" class="kv-c" data-x="cap">Chép caption</button>';
      h += "</div>";
      if (mo && mo.ma === v.ma && x[mo.k]) h += '<div class="kv-ed">Ngày đăng ' + CH.filter(function (c) { return c[0] === mo.k; })[0][1] + ' <input type="date" value="' + esc(x[mo.k].d) + '" aria-label="Ngày đăng"><button type="button" class="kv-c" data-x="bo">Bỏ đánh dấu</button><button type="button" class="kv-c" data-x="dong">Đóng</button></div>';
    }
    return h + "</div>";
  }
  function ve() {
    var trongMuc = K.ds.filter(function (v) { return muc === "all" || v.muc === muc; }), n = {};
    trongMuc.forEach(function (v) { var l = loai(v); n[l] = (n[l] || 0) + 1; });
    var T = [["all", "Tất cả video", trongMuc.length], ["ra", "Cần Ms rà lại", n.ra], ["chua", "Chưa đăng", n.chua], ["thieu", "Còn thiếu kênh", n.thieu], ["du", "Đăng đủ 3 kênh", n.du], ["chualam", "Chưa hoàn thiện", n.chualam]];
    root.querySelector(".kv-tiles").innerHTML = T.map(function (t) { return '<button type="button" class="kv-tile" data-loc="' + t[0] + '" aria-pressed="' + (loc === t[0]) + '"><b>' + (t[2] || 0) + "</b><span>" + t[1] + "</span></button>"; }).join("");
    root.querySelector(".kv-mucs").innerHTML = [{ id: "all", ten: "Tất cả mục" }].concat(K.muc).map(function (m, i) { return '<button type="button" class="kv-pill" data-muc="' + m.id + '" aria-pressed="' + (muc === m.id) + '">' + (i ? i + ". " : "") + m.ten + "</button>"; }).join("");
    var tim = q.trim().toLowerCase(), h = "";
    K.muc.forEach(function (m, i) {
      if (muc !== "all" && muc !== m.id) return;
      var ds = K.ds.filter(function (v) { return v.muc === m.id; }), hop = ds.filter(function (v) { return (loc === "all" || loai(v) === loc) && (!tim || (v.ma + " " + v.ten).toLowerCase().indexOf(tim) >= 0); });
      if (!hop.length && (loc !== "all" || tim)) return;
      h += '<div class="kv-m">' + (i + 1) + ". " + m.ten + "</div>";
      if (!ds.length) { h += '<div class="kv-0">Mục này chưa có video nào hoàn thành.</div>'; return; }
      for (var t = 1; t <= Math.ceil(ds.length / 7); t++) {
        var c = hop.filter(function (v) { return v.tuan === t; }); if (!c.length) continue;
        var w = ds.filter(function (v) { return v.tuan === t; }), dang = w.filter(function (v) { return dem(v) > 0; }).length, xong = w.filter(function (v) { return v.co; }).length;
        h += '<div class="kv-w"><div class="kv-wh"><b>Tuần ' + t + "</b><span>Dựng xong " + xong + "/7 · Đã đăng " + dang + "/7</span></div>" + c.map(hang).join("") + "</div>";
      }
    });
    root.querySelector(".kv-list").innerHTML = h || '<div class="kv-0">Không có video nào khớp.</div>';
  }
  root.innerHTML = '<h2>Kho video</h2><p class="kv-sub">Đăng xong kênh nào thì bấm kênh đó, ngày đăng tự ghi. Mã video (TV-01, CS-01…) trùng với tên file trong thư mục 3. HỌC LÀM VIDEO trên máy.</p>' +
    '<div class="kv-tiles"></div><div class="kv-bar kv-mucs"></div><div class="kv-bar"><input class="kv-q" type="search" placeholder="Tìm theo tên hoặc mã video" aria-label="Tìm video"></div><div class="kv-list"></div>';
  ve();
  root.querySelector(".kv-q").addEventListener("input", function (e) { q = e.target.value; ve(); });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.loc) { loc = b.dataset.loc; ve(); return; }
    if (b.dataset.muc) { muc = b.dataset.muc; try { localStorage.setItem("kv-muc", muc); } catch (er) {} ve(); return; }
    var r = b.closest(".kv-r"); if (!r) return;
    var v = K.ds.filter(function (o) { return o.ma === r.dataset.ma; })[0], k = b.dataset.k, x = b.dataset.x, p = {};
    if (k) {
      if (s(v)[k]) { mo = mo && mo.ma === v.ma && mo.k === k ? null : { ma: v.ma, k: k }; ve(); return; }   // đã đăng rồi: chỉ mở ô sửa, không ghi đè
      p[k] = { d: loai(v) === "ra" ? "" : B.today() }; luu(v, p);
    } else if (x === "ra") luu(v, { ra: true });
    else if (x === "duyet") luu(v, { duyet: !duyet(v) });
    else if (x === "bo") { p[mo.k] = null; mo = null; luu(v, p); }
    else if (x === "dong") { mo = null; ve(); }
    else if (x === "cap") {
      var da = CH.filter(function (c) { return s(v)[c[0]]; }).map(function (c) { return c[1]; });
      navigator.clipboard.writeText(v.cap).then(function () { B.toast("Đã chép caption " + v.ma + (da.length ? ". Lưu ý: video này ĐÃ đăng " + da.join(", ") : loai(v) === "ra" ? ". Lưu ý: video này chưa rà đã đăng hay chưa" : "")); }, function () { B.toast("Chưa chép được, Ms thử lại nha"); });
    }
  });
  root.addEventListener("change", function (e) {
    if (e.target.type !== "date" || !mo) return;
    var v = K.ds.filter(function (o) { return o.ma === mo.ma; })[0], p = {}; p[mo.k] = { d: e.target.value }; luu(v, p);
  });
  if (window.claude && window.claude.use) window.claude.use("db").then(function (db) {
    if (!db) return;
    col = db.collection("khovideo");
    col.onSnapshot(function (qs) { var m = {}; qs.docs.forEach(function (d) { if (d.exists) m[d.id] = d.data(); }); ST = m; ready = true; if (!root.contains(document.activeElement) || document.activeElement.type !== "date") ve(); }, function () {});
  });
})();
