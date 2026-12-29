// Tab "Kho video": video nào đã đăng / chưa đăng, theo mục nội dung và theo tuần (7 video/tuần).
// Danh sách: kho-video-data.js (tạo từ thư mục 3. HỌC LÀM VIDEO trên máy). Trạng thái: db "khovideo/{mã}" = {tiktok:{d},fb:{d},zalo:{d},hen:{tiktok|fb|zalo:"YYYY-MM-DDTHH:MM"},duyet}. (Trường "ra" cũ không còn dùng.)
(function () {
  "use strict";
  var K = window.KHO_VIDEO, root = document.getElementById("v-khovideo"), B = window.CH_BRIDGE;
  if (!K || !root || !B) return;
  var CH = [["tiktok", "TikTok"], ["fb", "Facebook"], ["zalo", "Zalo"]];
  var ST = {}, col = null, muc = "all", loc = "all", q = "", mo = null, ready = false, xep = "viec";
  try { xep = localStorage.getItem("kv-xep") === "tuan" ? "tuan" : "viec"; } catch (e) {}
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
    "#v-khovideo .kv-c.hen{background:var(--kvh-bg);border-color:var(--kvh);color:var(--kvh);font-weight:600}" +
    "#v-khovideo{--kvh:#2563a8;--kvh-bg:#e3eefb}" +
    "#v-khovideo .kv-ong{position:relative;display:flex;height:22px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;box-shadow:inset 0 2px 4px rgba(0,0,0,.08)}" +
    "#v-khovideo .kv-ong i{display:block;height:100%;transition:width .4s}#v-khovideo .kv-ong i.d{background:linear-gradient(180deg,#8cc97a,var(--g))}#v-khovideo .kv-ong i.h{background:linear-gradient(180deg,#a9cbf0,#5b93d3)}" +
    "#v-khovideo .kv-ong.s{height:12px}#v-khovideo .kv-ong.xs{height:8px;width:96px;flex:none}" +
    "#v-khovideo .kv-p{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:14px}" +
    "#v-khovideo .kv-ph{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 14px;margin-bottom:8px;font-size:15px}#v-khovideo .kv-ph b{font-size:26px;color:var(--g)}" +
    "#v-khovideo .kv-cg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:8px 0 12px;font-size:13px;color:var(--muted)}#v-khovideo .kv-cg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid var(--line)}" +
    "#v-khovideo .kv-ps{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 18px}#v-khovideo .kv-ps div.o{font-size:13px}#v-khovideo .kv-ps p{display:flex;justify-content:space-between;margin:0 0 4px}" +
    "#v-khovideo .kv-ps+.kv-ps{margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)}" +
    "#v-khovideo .kv-mt{display:flex;align-items:center;gap:8px;margin-top:5px;font-size:12px;color:var(--muted)}" +
    "#v-khovideo .kv-wh .kv-ong{flex:1 1 160px;max-width:340px;align-self:center}" +
    "#v-khovideo .kv-a{flex-wrap:nowrap;align-items:center;gap:10px}" +
    "#v-khovideo .kv-l{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:center;margin-top:2px;font-size:13px;color:var(--muted)}#v-khovideo .kv-l .w{color:var(--br)}#v-khovideo .kv-l .h{color:var(--kvh);font-weight:600}#v-khovideo .kv-l .ok{color:var(--g);font-weight:600}" +
    "#v-khovideo .kv-l a,#v-khovideo .kv-l button{background:none;border:0;padding:5px 0;color:var(--g);font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}" +
    "#v-khovideo .kv-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}#v-khovideo .kv-seg button{border:0;border-left:1px solid var(--line);background:transparent;color:var(--ink);font-size:13px;padding:0 11px;min-height:38px;white-space:nowrap}#v-khovideo .kv-seg button:first-child{border-left:0}" +
    "#v-khovideo .kv-seg .on{background:var(--gs);color:var(--g);font-weight:700}#v-khovideo .kv-seg .hen{background:var(--kvh-bg);color:var(--kvh);font-weight:600}#v-khovideo .kv-seg .ca{color:var(--muted)}" +
    "#v-khovideo .kv-go{border:1px solid var(--g);background:var(--g);color:#fff;font-size:13px;font-weight:700;border-radius:10px;min-height:38px;width:88px;padding:0 8px}#v-khovideo .kv-go.n{background:transparent;color:var(--g)}#v-khovideo .kv-go.x{visibility:hidden}" +
    "#v-khovideo .kv-ht{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:60;display:flex;gap:14px;align-items:center;background:#2b2420;color:#fff;border-radius:12px;padding:10px 16px;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.25);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box}#v-khovideo .kv-ht[hidden]{display:none}#v-khovideo .kv-ht button{background:none;border:0;color:#ffd08a;font-weight:700;text-decoration:underline;padding:4px;white-space:nowrap}" +
    "#v-khovideo .kv-r.no{opacity:.62}" +
    "#v-khovideo .kv-ed{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg);border-radius:12px;padding:10px 12px;font-size:14px}" +
    "#v-khovideo .kv-ed input{font:inherit;font-size:16px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}" +
    "#v-khovideo .kv-0{padding:22px;text-align:center;color:var(--muted);background:var(--surface);border:1px dashed var(--line);border-radius:16px}" +
    "@media(max-width:700px){#v-khovideo .kv-r{grid-template-columns:52px minmax(0,1fr)}#v-khovideo .kv-a{grid-column:1/-1;gap:8px}#v-khovideo .kv-seg{flex:1}#v-khovideo .kv-seg button{flex:1 1 auto;padding:0 6px;min-height:44px}#v-khovideo .kv-go{min-height:44px;width:78px}#v-khovideo .kv-go.x{display:none}#v-khovideo .kv-tiles{grid-template-columns:1fr 1fr}}";
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function kenh() { return CH; }   // video lẫn bộ ảnh đều đăng 3 kênh
  function s(v) { return ST[v.ma] || {}; }
  function dem(v) { return kenh(v).filter(function (c) { return s(v)[c[0]]; }).length; }
  function duyet(v) { var d = s(v).duyet; return d === undefined ? !!v.duyet : !!d; }
  // giờ hẹn gợi ý: tối gần nhất chưa có video nào hẹn (mỗi ngày 1 video), giờ lấy theo lần hẹn trước
  function goiY() {
    var g = "19:30", ban = {}, n = nay(); try { g = localStorage.getItem("kv-gio") || g; } catch (e) {}
    K.ds.forEach(function (v) { var h = hen(v); Object.keys(h).forEach(function (k) { ban[h[k].slice(0, 10)] = 1; }); });
    for (var i = 0; i < 400; i++) { var d = new Date(n.slice(0, 10) + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + i); var t = d.toISOString().slice(0, 10); if (!ban[t] && t + "T" + g > n) return t + "T" + g; }
  }
  function nay() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
  function hen(v) { var x = s(v), h = x.hen || {}, o = {}; kenh(v).forEach(function (c) { if (h[c[0]] && !x[c[0]]) o[c[0]] = h[c[0]]; }); return o; }
  function henSom(v) { var h = hen(v); return Object.keys(h).map(function (k) { return h[k]; }).sort()[0] || ""; }
  // giờ hẹn sớm nhất tính cả kênh đã đăng: để video đứng yên chỗ cũ tới khi đủ 3 kênh
  function henGoc(v) { var h = s(v).hen || {}; return kenh(v).map(function (c) { return h[c[0]]; }).filter(Boolean).sort()[0] || ""; }
  function gio(t) { return t.slice(8, 10) + "/" + t.slice(5, 7) + " " + t.slice(11, 16); }
  // nhóm việc: toi (tới giờ hẹn) → duyet (chờ duyệt) → kehoach (chưa hẹn, chưa đăng đủ) → hen → chualam → du
  var NHOM = [["toi", "Tới giờ đăng"], ["duyet", "Chờ Ms duyệt"], ["kehoach", "Đã duyệt, chưa lên kế hoạch"], ["hen", "Đã hẹn giờ đăng"], ["chualam", "Chưa hoàn thiện"], ["du", "Đã đăng đủ kênh"]];
  function nhom(v) {
    if (!v.co) return v.cho === 1 ? "duyet" : "chualam";
    if (dem(v) === kenh(v).length) return "du";
    var hs = henGoc(v); if (hs && hs <= nay()) return "toi";
    if (!duyet(v)) return "duyet";
    return hs ? "hen" : "kehoach";
  }
  function thuTu(a, b) {
    function i(v) { return NHOM.map(function (n) { return n[0]; }).indexOf(nhom(v)); }
    var d = i(a) - i(b); if (d) return d;
    if (nhom(a) === "hen") { var x = henGoc(a), y = henGoc(b); if (x !== y) return x < y ? -1 : 1; }
    return K.ds.indexOf(a) - K.ds.indexOf(b);
  }
  function pt(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function ong(d, h, n, cls) { return '<div class="kv-ong ' + (cls || "") + '" role="img" aria-label="Đã đăng ' + d + "/" + n + ", đã hẹn " + h + '"><i class="d" style="width:' + (n ? d * 100 / n : 0) + '%"></i><i class="h" style="width:' + (n ? h * 100 / n : 0) + '%"></i></div>'; }
  function demDs(ds) { var c = ds.filter(function (v) { return v.co; }), d = c.filter(function (v) { return dem(v) === kenh(v).length; }).length, h = c.filter(function (v) { return dem(v) < kenh(v).length && henSom(v); }).length; return { n: c.length, d: d, h: h }; }
  function dm(d) { return d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "trước đây"; }
  var htT = null, htV = null;
  function luu(v, patch, tb) {
    if (!ready || !col) { B.toast("Chưa tải xong dữ liệu, Ms chờ vài giây rồi bấm lại nha"); return; }
    var n = Object.assign({}, s(v), patch); Object.keys(n).forEach(function (k) { if (n[k] === null) delete n[k]; });
    var cu = s(v); ST[v.ma] = n; ve();
    if (tb) { htV = { v: v, cu: cu }; var o = root.querySelector(".kv-ht"); o.firstChild.textContent = tb; o.hidden = false; clearTimeout(htT); htT = setTimeout(function () { o.hidden = true; }, 7000); }
    col.doc(v.ma).set(n).catch(function () { B.toast("Chưa lưu được, Ms thử lại nha"); });
  }
  function hang(v) {
    var x = s(v), n = nhom(v), H = hen(v), hs = henSom(v), toi = hs && hs <= nay(), tt = "", h;
    if (!v.co) tt = v.cho === 1 ? "Đã lồng tiếng, chờ Ms duyệt" : v.cho === 2 ? "Đã có hình, chưa lồng tiếng" : "Chưa dựng hình";
    else if (n === "du") tt = '<span class="ok">' + "Đã đăng đủ 3 kênh" + "</span>";
    else if (toi) tt = '<span class="w">Tới giờ hẹn ' + gio(hs) + ", đăng rồi thì bấm Đã đăng</span>";
    else if (hs) tt = '<span class="h">Hẹn ' + gio(hs) + "</span>";
    h = '<div class="kv-r' + (v.co ? "" : " no") + '" data-ma="' + v.ma + '"><div class="kv-ma">' + v.ma + '</div><div><div class="kv-t">' + esc(v.ten) + '</div><div class="kv-l">' + tt;
    if (v.co) {
      if (v.anh) {
        if (v.dr) h += '<a class="kv-tai" href="https://drive.usercontent.google.com/download?id=' + encodeURIComponent(v.dr) + '&amp;export=download&amp;confirm=t">Tải ' + v.anh + " ảnh</a>";
        if (v.tm) h += '<a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/' + encodeURIComponent(v.tm) + '">Xem ảnh</a>';
      } else if (v.dr) h += '<a target="_blank" rel="noopener" href="https://drive.google.com/file/d/' + encodeURIComponent(v.dr) + '/view">Xem video</a><a class="kv-tai" href="https://drive.usercontent.google.com/download?id=' + encodeURIComponent(v.dr) + '&amp;export=download&amp;confirm=t">Tải về máy</a>';
      if (v.cap) h += '<button type="button" data-x="cap">' + (v.capfb ? "Caption TikTok" : "Chép caption") + "</button>";
      if (v.capfb) h += '<button type="button" data-x="capfb">Caption Facebook + Zalo</button>';
      h += '</div></div><div class="kv-a"><div class="kv-seg" role="group" aria-label="Đã đăng kênh nào">' + kenh(v).map(function (c) {
        var o = x[c[0]], g = H[c[0]];
        return '<button type="button" class="' + (o ? "on" : g ? "hen" : "") + '" data-k="' + c[0] + '" title="' + (o ? "Đã đăng " + dm(o.d) + ". Bấm để sửa" : (g ? "Hẹn " + gio(g) + ". " : "") + "Đăng xong thì bấm") + '">' + (o ? "✓ " : "") + c[1] + "</button>";
      }).join("") + (n === "du" ? "" : '<button type="button" class="ca" data-x="ca" title="Đã đăng cả 3 kênh">Cả 3</button>') + "</div>";
      // mỗi video đúng 1 nút: việc cần làm tiếp theo
      var g = n === "duyet" ? ["duyet", "Duyệt", ""] : toi ? ["ca", "Đã đăng", ""] : hs && n !== "du" ? ["hen", "Sửa hẹn", " n"] : n !== "du" ? ["hen", "Hẹn giờ", " n"] : ["", "", " x"];
      h += '<button type="button" class="kv-go' + g[2] + '" data-x="' + g[0] + '"' + (g[0] ? "" : " tabindex=-1 aria-hidden=true") + ">" + g[1] + "</button></div>";
      if (mo && mo.ma === v.ma && mo.hen) h += '<div class="kv-ed">Đăng lúc <input type="datetime-local" value="' + esc(mo.t) + '" aria-label="Ngày giờ hẹn đăng">' + kenh(v).filter(function (c) { return !x[c[0]]; }).map(function (c) { return '<button type="button" class="kv-c' + (mo.ks[c[0]] ? " hen" : "") + '" aria-pressed="' + !!mo.ks[c[0]] + '" data-hk="' + c[0] + '">' + (mo.ks[c[0]] ? "✓ " : "") + c[1] + "</button>"; }).join("") + '<button type="button" class="kv-go" data-x="luuhen">Lưu</button><span class="kv-l">' + (hs ? '<button type="button" data-x="bohen">Bỏ hẹn</button>' : "") + '<button type="button" data-x="boduyet">Trả về chờ duyệt</button><button type="button" data-x="dong">Đóng</button></span></div>';
      else if (mo && mo.ma === v.ma && x[mo.k]) h += '<div class="kv-ed">Ngày đăng ' + CH.filter(function (c) { return c[0] === mo.k; })[0][1] + ' <input type="date" value="' + esc(x[mo.k].d) + '" aria-label="Ngày đăng"><span class="kv-l"><button type="button" data-x="bo">Chưa đăng, bỏ đánh dấu</button><button type="button" data-x="dong">Đóng</button></span></div>';
      return h + "</div>";
    }
    return h + "</div></div></div>";
  }
  function bang(ds) {
    var a = demDs(ds), con = a.n - a.d - a.h, co = ds.filter(function (v) { return v.co; });
    var h = '<div class="kv-p"><div class="kv-ph"><span><b>' + pt(a.d, a.n) + '%</b> đã đăng đủ kênh</span><span>' + a.d + "/" + a.n + " bài · còn " + (a.n - a.d) + " bài (" + (a.n ? 100 - pt(a.d, a.n) : 0) + "%)</span></div>" + ong(a.d, a.h, a.n) +
      '<div class="kv-cg"><span><i style="background:var(--g)"></i>Đã đăng đủ: ' + a.d + '</span><span><i style="background:#5b93d3"></i>Đã hẹn giờ: ' + a.h + '</span><span><i style="background:var(--bg)"></i>Chưa lên kế hoạch: ' + con + '</span></div><div class="kv-ps">';
    CH.forEach(function (c) { var m = co.filter(function (v) { return kenh(v).indexOf(c) >= 0; }).length; if (!m) return; var d = co.filter(function (v) { return s(v)[c[0]]; }).length, g = co.filter(function (v) { return hen(v)[c[0]]; }).length; h += '<div class="o"><p><span>' + c[1] + "</span><b>" + d + "/" + m + " · " + pt(d, m) + "%</b></p>" + ong(d, g, m, "s") + "</div>"; });
    h += "</div>";
    if (muc !== "all" && ds.length > 7) {
      h += '<div class="kv-ps">';
      for (var t = 1; t <= Math.ceil(ds.length / 7); t++) { var w = demDs(ds.filter(function (v) { return v.tuan === t; })); h += '<div class="o"><p><span>Tuần ' + t + "</span><b>" + (w.n ? w.d + "/" + w.n + " · " + pt(w.d, w.n) + "%" : "chưa có video") + "</b></p>" + ong(w.d, w.h, w.n, "s") + "</div>"; }
      h += "</div>";
    }
    return h + "</div>";
  }
  function ve() {
    var trongMuc = K.ds.filter(function (v) { return muc === "all" || v.muc === muc; }), n = {};
    trongMuc.forEach(function (v) { var l = nhom(v); n[l] = (n[l] || 0) + 1; });
    var T = [["all", "Tất cả bài", trongMuc.length]].concat(NHOM.filter(function (g) { return g[0] !== "toi" || n.toi || loc === "toi"; }).map(function (g) { return [g[0], g[0] === "kehoach" ? "Chưa lên kế hoạch" : g[1], n[g[0]]]; }));
    root.querySelector(".kv-bang").innerHTML = bang(trongMuc);
    root.querySelector(".kv-tiles").innerHTML = T.map(function (t) { return '<button type="button" class="kv-tile" data-loc="' + t[0] + '" aria-pressed="' + (loc === t[0]) + '"><b>' + (t[2] || 0) + "</b><span>" + t[1] + "</span></button>"; }).join("");
    root.querySelector(".kv-mucs").innerHTML = [{ id: "all", ten: "Tất cả mục" }].concat(K.muc).map(function (m, i) { return '<button type="button" class="kv-pill" data-muc="' + m.id + '" aria-pressed="' + (muc === m.id) + '">' + (i ? i + ". " : "") + m.ten + "</button>"; }).join("");
    root.querySelector(".kv-xep").innerHTML = [["viec", "Việc cần làm"], ["tuan", "Theo tuần"]].map(function (x) { return '<button type="button" class="kv-pill" data-xep="' + x[0] + '" aria-pressed="' + (xep === x[0]) + '">' + x[1] + "</button>"; }).join("");
    var tim = q.trim().toLowerCase(), h = "";
    function khop(v) { return (loc === "all" || nhom(v) === loc) && (!tim || (v.ma + " " + v.ten).toLowerCase().indexOf(tim) >= 0); }
    if (xep === "viec") NHOM.forEach(function (g) {
      var c = trongMuc.filter(function (v) { return nhom(v) === g[0] && khop(v); }).sort(thuTu); if (!c.length) return;
      h += '<div class="kv-w"><div class="kv-wh"><b>' + g[1] + "</b><span>" + c.length + " bài</span></div>" + c.map(hang).join("") + "</div>";
    });
    else K.muc.forEach(function (m, i) {
      if (muc !== "all" && muc !== m.id) return;
      var ds = K.ds.filter(function (v) { return v.muc === m.id; }), hop = ds.filter(khop);
      if (!hop.length && (loc !== "all" || tim)) return;
      h += '<div class="kv-m">' + (i + 1) + ". " + m.ten + "</div>";
      if (!ds.length) { h += '<div class="kv-0">Mục này chưa có video nào hoàn thành.</div>'; return; }
      for (var t = 1; t <= Math.ceil(ds.length / 7); t++) {
        var c = hop.filter(function (v) { return v.tuan === t; }).sort(thuTu); if (!c.length) continue;
        var w = demDs(ds.filter(function (v) { return v.tuan === t; }));
        h += '<div class="kv-w"><div class="kv-wh"><b>Tuần ' + t + "</b>" + (w.n ? ong(w.d, w.h, w.n, "s") : "") + "<span>" + (w.n ? "Đã đăng " + w.d + "/" + w.n + " · " + pt(w.d, w.n) + "%" : "Chưa có video hoàn thiện") + "</span></div>" + c.map(hang).join("") + "</div>";
      }
    });
    root.querySelector(".kv-list").innerHTML = h || '<div class="kv-0">Không có video nào khớp.</div>';
  }
  root.innerHTML = '<h2>Kho video</h2><p class="kv-sub">Đăng kênh nào xong thì bấm tên kênh đó. Mã video (TV-01, CS-01…) trùng với tên file trong thư mục 3. HỌC LÀM VIDEO trên máy.</p>' +
    '<div class="kv-bang"></div><div class="kv-tiles"></div><div class="kv-bar kv-mucs"></div><div class="kv-bar kv-tim"><input class="kv-q" type="search" placeholder="Tìm theo tên hoặc mã video" aria-label="Tìm video"><div class="kv-xep" style="display:flex;gap:8px"></div></div><div class="kv-list"></div><div class="kv-ht" role="status" hidden><span></span><button type="button" data-x="hoantac">Hoàn tác</button></div><div class="kv-ht kv-hd" role="status" hidden></div>';
  ve();
  root.querySelector(".kv-q").addEventListener("input", function (e) { q = e.target.value; ve(); });
  var hdT = null;
  root.addEventListener("click", function (e) {
    if (e.target.closest("a.kv-tai")) {   // link tự tải; chỉ hiện lời nhắc
      var hd = root.querySelector(".kv-hd"), ip = /iPhone|iPad/.test(navigator.userAgent);
      hd.textContent = ip ? "Tải xong: mở ứng dụng Tệp, bấm Chia sẻ, chọn Lưu video. Zalo sẽ thấy video trong Ảnh." : "Video đang tải. Tải xong sẽ nằm trong thư mục Tải xuống.";
      hd.hidden = false; clearTimeout(hdT); hdT = setTimeout(function () { hd.hidden = true; }, ip ? 12000 : 6000); return;
    }
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.loc) { loc = b.dataset.loc; ve(); return; }
    if (b.dataset.muc) { muc = b.dataset.muc; try { localStorage.setItem("kv-muc", muc); } catch (er) {} ve(); return; }
    if (b.dataset.xep) { xep = b.dataset.xep; try { localStorage.setItem("kv-xep", xep); } catch (er) {} ve(); return; }
    if (b.dataset.x === "hoantac") { b.parentNode.hidden = true; if (htV) { var c0 = htV; htV = null; ST[c0.v.ma] = c0.cu; ve(); col.doc(c0.v.ma).set(c0.cu).catch(function () { B.toast("Chưa lưu được, Ms thử lại nha"); }); } return; }
    var r = b.closest(".kv-r"); if (!r) return;
    var v = K.ds.filter(function (o) { return o.ma === r.dataset.ma; })[0], k = b.dataset.k, x = b.dataset.x, p = {};
    function dang(ks) {   // đánh dấu đã đăng; giữ nguyên duyệt + giờ hẹn để video không nhảy chỗ, đủ 3 kênh mới dọn
      var du = kenh(v).every(function (c) { return s(v)[c[0]] || ks.indexOf(c[0]) >= 0; });
      ks.forEach(function (c) { var g = hen(v)[c]; p[c] = { d: g && g <= nay() ? g.slice(0, 10) : B.today() }; });
      if (du) { p.hen = null; p.duyet = true; } mo = null;
      luu(v, p, v.ma + ": đã đăng " + ks.map(function (c) { return CH.filter(function (y) { return y[0] === c; })[0][1]; }).join(", "));
    }
    if (k) {
      if (s(v)[k]) { mo = mo && mo.ma === v.ma && mo.k === k ? null : { ma: v.ma, k: k }; ve(); return; }   // đã đăng rồi: chỉ mở ô sửa, không ghi đè
      dang([k]);
    } else if (x === "ca") {
      var toi = henSom(v) && henSom(v) <= nay(), con = kenh(v).map(function (c) { return c[0]; }).filter(function (c) { return !s(v)[c] && (b.className.indexOf("kv-go") < 0 || !toi || (hen(v)[c] && hen(v)[c] <= nay())); });
      dang(con);
    } else if (b.dataset.hk) { mo.ks[b.dataset.hk] = !mo.ks[b.dataset.hk]; ve(); }
    else if (x === "hen") {
      if (mo && mo.hen && mo.ma === v.ma) { mo = null; ve(); return; }
      var h0 = hen(v), co = Object.keys(h0).length, ks = {}; kenh(v).forEach(function (c) { if (!s(v)[c[0]] && (!co || h0[c[0]] === henSom(v))) ks[c[0]] = true; });
      mo = { ma: v.ma, hen: true, t: henSom(v) || goiY(), ks: ks }; ve();
    } else if (x === "luuhen") {
      var chon = Object.keys(mo.ks).filter(function (c) { return mo.ks[c]; });
      if (!mo.t || !chon.length) { B.toast("Ms chọn ngày giờ và ít nhất một kênh nha"); return; }
      if (mo.t <= nay()) { B.toast("Giờ hẹn đã qua, Ms chọn giờ sau bây giờ nha"); return; }
      if (!ready) { luu(v, {}); return; }
      p.hen = Object.assign({}, hen(v)); chon.forEach(function (c) { p.hen[c] = mo.t; });
      try { localStorage.setItem("kv-gio", mo.t.slice(11, 16)); } catch (er) {}
      var tb = v.ma + ": hẹn " + gio(mo.t); mo = null; luu(v, p, tb);
    } else if (x === "bohen") { p.hen = null; mo = null; luu(v, p, v.ma + ": đã bỏ hẹn"); }
    else if (x === "duyet") luu(v, { duyet: true }, v.ma + ": đã duyệt");
    else if (x === "boduyet") { mo = null; luu(v, { duyet: false }, v.ma + ": trả về chờ duyệt"); }
    else if (x === "bo") { p[mo.k] = null; mo = null; luu(v, p, v.ma + ": đã bỏ đánh dấu"); }
    else if (x === "dong") { mo = null; ve(); }
    else if (x === "cap" || x === "capfb") {
      var da = CH.filter(function (c) { return s(v)[c[0]]; }).map(function (c) { return c[1]; });
      navigator.clipboard.writeText(v[x]).then(function () { B.toast("Đã chép caption " + (x === "capfb" ? "Facebook + Zalo " : v.capfb ? "TikTok " : "") + v.ma + (da.length ? ". Lưu ý: bài này ĐÃ đăng " + da.join(", ") : "")); }, function () { B.toast("Chưa chép được, Ms thử lại nha"); });
    }
  });
  root.addEventListener("input", function (e) { if (e.target.type === "datetime-local" && mo) mo.t = e.target.value.slice(0, 16); });
  root.addEventListener("change", function (e) {
    if (e.target.type !== "date" || !mo) return;
    var v = K.ds.filter(function (o) { return o.ma === mo.ma; })[0], p = {}; p[mo.k] = { d: e.target.value }; luu(v, p);
  });
  if (window.claude && window.claude.use) window.claude.use("db").then(function (db) {
    if (!db) return;
    col = db.collection("khovideo");
    col.onSnapshot(function (qs) { var m = {}; qs.docs.forEach(function (d) { if (d.exists) m[d.id] = d.data(); }); ST = m; ready = true; if (!root.contains(document.activeElement) || String(document.activeElement.type).indexOf("date") !== 0) ve(); }, function () {});
  });
})();
