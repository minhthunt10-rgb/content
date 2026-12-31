// "List từ HK2" trong tab Kho video: 39 Unit lớp 6–12, Unit nào đã có video 100 từ, Unit nào chưa.
// Từ: tu-vung-hk2.json {l:lớp, u:unit, ten, vd:[100 từ trong video], tu:[từ khác]}, mỗi từ [từ, loại, phiên âm, nghĩa].
// Đã làm / chưa làm: tự đọc từ kho-video-data.js (mục TV, tên "Lớp X Unit Y"), không đánh dấu tay.
(function () {
  "use strict";
  var root = document.getElementById("v-khovideo"), K = window.KHO_VIDEO, B = window.CH_BRIDGE;
  if (!root || !K || !B || !root.querySelector(".kv-sub")) return;
  var D = null, lop = "all", loc = "all", q = "", mo = "", box, sw;
  var css = document.createElement("style");
  css.textContent =
    "#v-khovideo.tl-on>:not(h2):not(.tl-sw):not(.tl-box){display:none}" +
    "#v-khovideo .tl-sw{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px}" +
    "#v-khovideo .tl-u{border-top:1px solid var(--line)}" +
    "#v-khovideo .tl-h{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:6px 12px;align-items:center;width:100%;text-align:left;border:0;background:transparent;color:var(--ink);padding:12px 16px;min-height:48px}" +
    "#v-khovideo .tl-h b{font-size:15px;line-height:1.4}#v-khovideo .tl-h small{display:block;font-size:13px;color:var(--muted);font-weight:400}" +
    "#v-khovideo .tl-n{font-weight:700;font-size:14px;color:var(--br)}" +
    "#v-khovideo .tl-t{font-size:13px;font-weight:700;border-radius:999px;padding:5px 12px;white-space:nowrap;background:var(--br-bg);color:var(--br)}#v-khovideo .tl-t.ok{background:var(--gs);color:var(--g)}" +
    "#v-khovideo .tl-w{padding:0 16px 16px}#v-khovideo .tl-w h4{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;font-size:14px;color:var(--g)}" +
    "#v-khovideo .tl-w ol{margin:0;padding:0;list-style:none;columns:2;column-gap:28px;font-size:14px;line-height:1.5}" +
    "#v-khovideo .tl-w li{break-inside:avoid;padding:5px 0 5px 34px;position:relative;border-bottom:1px solid var(--line)}#v-khovideo .tl-w li>i{position:absolute;left:0;font-style:normal;color:var(--muted)}" +
    "#v-khovideo .tl-w li span{color:var(--muted);font-size:13px}#v-khovideo .tl-w mark{background:#ffe89a;color:#2b2420}" +
    "@media(max-width:700px){#v-khovideo .tl-w ol{columns:1}#v-khovideo .tl-h{grid-template-columns:52px minmax(0,1fr) auto;padding:12px}#v-khovideo .tl-box .kv-tiles{grid-template-columns:repeat(3,1fr)}}";
  document.head.appendChild(css);
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function video(o) { return K.ds.filter(function (v) { return v.muc === "TV" && v.co && new RegExp("^Lớp " + o.l + " Unit " + o.u + "(?!\\d)").test(v.ten); })[0]; }
  function tim() { return q.trim().toLowerCase(); }
  function khopTu(w) { var t = tim(); return t && (w[0].toLowerCase().indexOf(t) >= 0 || w[3].toLowerCase().indexOf(t) >= 0); }
  function moi(o) { return (o.vd || []).concat(o.tu); }
  function ds(ten, a, k) {
    if (!a.length) return "";
    return "<h4><span>" + ten + '</span><button type="button" class="kv-c" data-chep="' + k + '">Chép list</button></h4><ol>' + a.map(function (w, i) {
      var x = esc(w[0]); if (khopTu(w)) x = "<mark>" + x + "</mark>";
      return "<li><i>" + (i + 1) + ".</i><b>" + x + "</b>" + (w[1] ? " (" + esc(w[1].replace(/^\((.*)\)$/, "$1")) + ")" : "") + (w[2] ? " <span>" + esc(w[2]) + "</span>" : "") + ": " + esc(w[3]) + "</li>";
    }).join("") + "</ol>";
  }
  function ve() {
    var trong = D.filter(function (o) { return lop === "all" || o.l === +lop; }), lam = trong.filter(video).length, t = tim(), h = "";
    box.querySelector(".kv-tiles").innerHTML = [["all", "Tất cả Unit", trong.length], ["roi", "Đã làm video", lam], ["chua", "Chưa làm video", trong.length - lam]].map(function (x) { return '<button type="button" class="kv-tile" data-tl="' + x[0] + '" aria-pressed="' + (loc === x[0]) + '"><b>' + x[2] + "</b><span>" + x[1] + "</span></button>"; }).join("");
    box.querySelector(".tl-lop").innerHTML = ["all", 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button type="button" class="kv-pill" data-lop="' + x + '" aria-pressed="' + (lop === String(x)) + '">' + (x === "all" ? "Tất cả lớp" : "Lớp " + x) + "</button>"; }).join("");
    [6, 7, 8, 9, 10, 11, 12].forEach(function (l) {
      var c = trong.filter(function (o) { return o.l === l && (loc === "all" || !!video(o) === (loc === "roi")) && (!t || ("unit " + o.u + " " + o.ten).toLowerCase().indexOf(t) >= 0 || moi(o).some(khopTu)); });
      if (!c.length) return;
      var ca = D.filter(function (o) { return o.l === l; });
      h += '<div class="kv-w"><div class="kv-wh"><b>Lớp ' + l + "</b><span>Đã làm " + ca.filter(video).length + "/" + ca.length + " Unit</span></div>" + c.map(function (o) {
        var v = video(o), id = o.l + "-" + o.u, m = mo === id, n = moi(o).length, co = t ? moi(o).filter(khopTu).length : 0;
        return '<div class="tl-u" data-id="' + id + '"><button type="button" class="tl-h" aria-expanded="' + m + '"><span class="tl-n">Unit ' + o.u + "</span><b>" + esc(o.ten || "Chưa có bài soạn") + "<small>" + (n ? n + " từ" + (co ? " · " + co + " từ khớp" : "") + (m ? " · bấm để đóng" : " · bấm để xem") : "Chưa có list từ, cần soạn trước") + '</small></b><span class="tl-t' + (v ? " ok" : "") + '">' + (v ? "✓ Đã làm · " + v.ma : "Chưa làm") + "</span></button>" +
          (m && n ? '<div class="tl-w">' + ds("100 từ trong video", o.vd || [], "vd") + ds(o.vd ? "Từ khác của Unit" : "List từ của Unit", o.tu, "tu") + "</div>" : "") + "</div>";
      }).join("") + "</div>";
    });
    box.querySelector(".tl-ds").innerHTML = h || '<div class="kv-0">Không có Unit hay từ nào khớp.</div>';
  }
  function mode(on) {
    root.classList.toggle("tl-on", on); box.hidden = !on;
    sw.innerHTML = [["0", "Video đăng"], ["1", "List từ HK2"]].map(function (x) { return '<button type="button" class="kv-pill" data-che="' + x[0] + '" aria-pressed="' + ((x[0] === "1") === on) + '">' + x[1] + "</button>"; }).join("");
    if (on && !D) {
      box.querySelector(".tl-ds").innerHTML = '<div class="kv-0">Đang tải list từ…</div>';
      fetch("tu-vung-hk2.json?v=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { D = d; ve(); }).catch(function () { box.querySelector(".tl-ds").innerHTML = '<div class="kv-0">Chưa tải được list từ. Ms kiểm tra mạng rồi bấm lại "List từ HK2" nha.</div>'; });
    }
  }
  sw = document.createElement("div"); sw.className = "tl-sw"; box = document.createElement("div"); box.className = "tl-box";
  box.innerHTML = '<div class="kv-tiles"></div><div class="kv-bar tl-lop"></div><div class="kv-bar"><input class="kv-q" type="search" placeholder="Tìm Unit, từ tiếng Anh hoặc nghĩa" aria-label="Tìm trong list từ"></div><div class="tl-ds"></div>';
  root.insertBefore(sw, root.querySelector("h2").nextSibling); root.insertBefore(box, sw.nextSibling); mode(false);
  sw.addEventListener("click", function (e) { var b = e.target.closest("button"); e.stopPropagation(); if (b) mode(b.dataset.che === "1"); });
  box.addEventListener("input", function (e) { e.stopPropagation(); q = e.target.value; if (D) ve(); });
  box.addEventListener("click", function (e) {
    e.stopPropagation(); var b = e.target.closest("button"); if (!b || !D) return;
    if (b.dataset.tl) loc = b.dataset.tl;
    else if (b.dataset.lop) lop = b.dataset.lop;
    else {
      var id = b.closest(".tl-u").dataset.id;
      if (b.dataset.chep) {
        var o = D.filter(function (x) { return x.l + "-" + x.u === id; })[0];
        navigator.clipboard.writeText("Lớp " + o.l + " Unit " + o.u + ": " + o.ten + "\n" + o[b.dataset.chep].map(function (w, i) { return (i + 1) + ". " + w[0] + (w[1] ? " (" + w[1].replace(/^\((.*)\)$/, "$1") + ")" : "") + ": " + w[3]; }).join("\n")).then(function () { B.toast("Đã chép " + o[b.dataset.chep].length + " từ của lớp " + o.l + " Unit " + o.u); }, function () { B.toast("Chưa chép được, Ms thử lại nha"); });
        return;
      }
      mo = mo === id ? "" : id;
    }
    ve();
  });
})();
