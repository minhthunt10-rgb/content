// Phân quyền + Chỉ số tuần cho "Kế hoạch Content".
// - Chủ trang (owner) thấy đủ, có nút "Phân quyền" để chọn tab nào trợ giảng được xem.
// - Người khác (trợ giảng) vào ở chế độ chỉ xem, chỉ thấy các tab chủ đã bật.
// - Thêm tab "Chỉ số tuần" để ghi số liệu marketing mỗi tuần.
// Lưu ý: quyền ghi thật được khóa bởi mức chia sẻ (Viewer) và luật db, giao diện chỉ để dễ dùng.
(function () {
  "use strict";
  var ALL = [
    ["today", "Lịch đăng", ""],
    ["backup", "Dự phòng", ""],
    ["todo", "To-do", "Có thể chứa việc cá nhân"],
    ["notes", "Ghi chú", "Có thể chứa ghi chú riêng"],
    ["tiktok", "TikTok", ""],
    ["tieuchi", "Tiêu chí", "Hướng dẫn làm bài, video, đăng bài"],
    ["pillar", "Định hướng", ""],
    ["diem", "Điểm HS", "Có điểm của học sinh"],
    ["chiso", "Chỉ số tuần", "Số liệu marketing mỗi tuần"],
    ["khovideo", "Kho video", ""]
  ];
  var DEFAULT_VIEWER = ["today", "tieuchi"];
  var state = { role: "loading", views: DEFAULT_VIEWER.slice(), preview: false, cfgReady: false, perms: {} };
  var CLOUD = window.claude && window.claude.__cloud;
  if (CLOUD && CLOUD.login) return;   // đang ở màn hình đăng nhập
  var dbApi = null, cfgDoc = null, mktDoc = null, ROWS = {}, saveT = null;
  var body = document.body;
  var nav = document.querySelector("nav.tabs");
  var header = document.querySelector("header.top");
  if (!nav) return;

  body.classList.add("acc-pending");

  var css = document.createElement("style");
  css.textContent =
    "body.acc-pending nav.tabs, body.acc-pending section.view { visibility: hidden; }" +
    "#v-chiso { display: none; flex-direction: column; gap: 16px; padding-top: 18px; }" +
    "body[data-acc-view] section.view { display: none !important; }" +
    "body[data-acc-view=\"chiso\"] #v-chiso, body[data-acc-view=\"tieuchi\"] #v-tieuchi { display: flex !important; }" +
    "#v-tieuchi { display: none; flex-direction: column; gap: 14px; padding-top: 18px; }" +
    ".tc-card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }" +
    ".tc-card h3 { margin: 0; font-size: 16px; } .tc-card p { margin: 0; font-size: 14.5px; }" +
    ".tc-card ul, .tc-card ol { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; font-size: 14.5px; }" +
    ".tc-table { width: 100%; border-collapse: collapse; font-size: 13.5px; } .tc-table th { background: var(--accent); color: #fff; padding: 6px; text-align: left; } .tc-table td { border-top: 1px solid var(--line); padding: 6px; vertical-align: top; }" +
    ".acc-btn { position: absolute; top: 10px; right: 54px; z-index: 2; font: inherit; font-size: 13px; font-weight: 700; border: 1px solid var(--line); background: #fff; color: #8f4414; border-radius: 999px; padding: 6px 12px; cursor: pointer; }" +
    ".acc-badge { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 600; background: #eef4ff; color: #1e3a8a; border-radius: 12px; padding: 7px 12px; margin-top: 8px; }" +
    ".acc-badge.warn { background: #fff1d6; color: #8a5300; }" +
    ".acc-badge button { font: inherit; font-size: 12.5px; font-weight: 700; border: 1px solid currentColor; background: transparent; color: inherit; border-radius: 99px; padding: 2px 10px; cursor: pointer; }" +
    ".acc-modal { position: fixed; inset: 0; z-index: 120; background: rgba(20,18,35,.55); display: flex; align-items: center; justify-content: center; padding: 16px; }" +
    ".acc-box { background: var(--surface); color: var(--ink); border-radius: 18px; max-width: 520px; width: 100%; max-height: 90vh; overflow: auto; padding: 18px; display: flex; flex-direction: column; gap: 12px; }" +
    ".acc-box h3 { margin: 0; font-size: 18px; }" +
    ".acc-box p { margin: 0; font-size: 14px; color: var(--muted); }" +
    ".acc-list { display: flex; flex-direction: column; gap: 6px; }" +
    ".acc-row { display: flex; align-items: flex-start; gap: 10px; border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; cursor: pointer; }" +
    ".acc-row input { margin-top: 3px; width: 18px; height: 18px; }" +
    ".acc-row b { display: block; font-size: 14.5px; } .acc-row small { color: #8a5300; font-size: 12.5px; }" +
    ".acc-foot { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }" +
    ".acc-foot button { font: inherit; font-weight: 700; border-radius: 10px; padding: 9px 14px; cursor: pointer; border: 1px solid var(--line); background: var(--surface); color: var(--ink); }" +
    ".acc-foot button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }" +
    ".cs-wrap { overflow-x: auto; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; }" +
    ".cs-table { width: 100%; border-collapse: collapse; min-width: 640px; font-size: 14px; }" +
    ".cs-table th { background: var(--accent); color: #fff; font-size: 12.5px; padding: 8px 6px; text-align: center; }" +
    ".cs-table td { border-top: 1px solid var(--line); padding: 4px; text-align: center; }" +
    ".cs-table input { width: 100%; font: inherit; font-size: 14px; text-align: center; border: 1px solid transparent; border-radius: 8px; padding: 6px 4px; background: transparent; color: var(--ink); }" +
    ".cs-table input.src { text-align: left; min-width: 110px; }" +
    ".cs-table input:not([readonly]):hover, .cs-table input:not([readonly]):focus { border-color: var(--line); background: var(--bg); outline: none; }" +
    ".cs-x { font: inherit; border: 0; background: transparent; color: var(--muted); cursor: pointer; }" +
    ".cs-sum { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }" +
    ".cs-sum div { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 10px; text-align: center; display: flex; flex-direction: column; }" +
    ".cs-sum b { font-family: var(--display); font-size: 22px; } .cs-sum span { font-size: 12px; color: var(--muted); }" +
    "@media (max-width: 480px) { .cs-sum { grid-template-columns: repeat(2, 1fr); } }" +
    ".acc-box.acc-wide { max-width: 620px; }" +
    ".acc-load { font-size: 14px; color: var(--muted); padding: 8px 0; }" +
    ".acc-acct { border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }" +
    ".acc-acct-h { display: flex; align-items: baseline; gap: 8px; padding-bottom: 4px; border-bottom: 1px dashed var(--line); margin-bottom: 2px; }" +
    ".acc-acct-h b { font-size: 15.5px; } .acc-acct-h small { color: var(--muted); font-size: 12.5px; }" +
    ".acc-perm { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; padding: 2px 0; }" +
    ".acc-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; overflow: hidden; flex: none; }" +
    ".acc-seg button { font: inherit; font-size: 12.5px; font-weight: 700; border: 0; background: transparent; color: var(--muted); padding: 5px 12px; cursor: pointer; }" +
    ".acc-seg button + button { border-left: 1px solid var(--line); }" +
    ".acc-seg button.on { background: #3f6e2a; color: #fff; }" +
    ".acc-seg button.on:first-child { background: #9aa093; }" +
    ".acc-seg button.on:nth-child(2) { background: #e8742f; }";
  document.head.appendChild(css);
  var hideCss = document.createElement("style");
  document.head.appendChild(hideCss);

  // ---------- thêm tab Chỉ số tuần ----------
  var chisoBtn = document.createElement("button");
  chisoBtn.setAttribute("role", "tab");
  chisoBtn.setAttribute("data-view", "chiso");
  chisoBtn.setAttribute("aria-selected", "false");
  chisoBtn.innerHTML = '<img src="assets/ui/bar_chart.svg" alt="">Chỉ số';
  nav.appendChild(chisoBtn);
  var chisoSec = document.createElement("section");
  chisoSec.className = "view";
  chisoSec.id = "v-chiso";
  var secs = document.querySelectorAll("section.view");
  var lastSec = secs[secs.length - 1];
  if (lastSec && lastSec.parentNode) lastSec.parentNode.insertBefore(chisoSec, lastSec.nextSibling);
  else document.body.appendChild(chisoSec);

  var tcBtn = document.createElement("button");
  tcBtn.setAttribute("role", "tab"); tcBtn.setAttribute("data-view", "tieuchi"); tcBtn.setAttribute("aria-selected", "false");
  tcBtn.innerHTML = '<img src="assets/ui/light_bulb.svg" alt="">Tiêu chí';
  nav.insertBefore(tcBtn, chisoBtn);
  var tcSec = document.createElement("section");
  tcSec.className = "view"; tcSec.id = "v-tieuchi";
  chisoSec.parentNode.insertBefore(tcSec, chisoSec.nextSibling);

  nav.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-view]");
    if (!b) return;
    var v = b.getAttribute("data-view");
    if (v === "chiso" || v === "tieuchi") {
      e.preventDefault(); e.stopPropagation();
      showCustom(v);
    } else {
      body.removeAttribute("data-acc-view");
      chisoBtn.setAttribute("aria-selected", "false"); tcBtn.setAttribute("aria-selected", "false");
    }
  }, true);

  function showCustom(v) {
    Array.prototype.forEach.call(nav.querySelectorAll("button"), function (x) { x.setAttribute("aria-selected", "false"); });
    (v === "chiso" ? chisoBtn : tcBtn).setAttribute("aria-selected", "true");
    body.setAttribute("data-acc-view", v);
    if (v === "chiso") renderChiso(); else renderTieuchi();
    window.scrollTo(0, 0);
  }

  // ---------- vai trò và quyền ----------
  function mode() {
    if (state.role === "unknown") return "locked";
    if (state.role === "tg") return "tg";
    if ((state.role === "owner" || state.role === "editor") && !state.preview) return "full";
    return "viewer";
  }
  function allowed() {
    var m = mode();
    if (m === "full") return ALL.map(function (v) { return v[0]; });
    if (m === "locked") return [];
    if (m === "tg") return ALL.map(function (v) { return v[0]; }).filter(function (k) { return state.perms[k] === "s" || state.perms[k] === "x"; });
    return state.views.filter(function (k) { return ALL.some(function (v) { return v[0] === k; }); });
  }
  var badge = document.createElement("div");
  badge.className = "acc-badge acc-ui";
  badge.hidden = true;
  nav.parentNode.insertBefore(badge, nav);

  function applyAll() {
    var m = mode(), ok = allowed(), hide = [];
    Array.prototype.forEach.call(nav.querySelectorAll("button[data-view]"), function (b) {
      var k = b.getAttribute("data-view"), on = ok.indexOf(k) >= 0;
      b.style.display = on ? "" : "none";
      if (!on) hide.push("#v-" + k + "{display:none!important}");
    });
    hideCss.textContent = hide.join("\n");
    applyRO();
    // thông báo trạng thái
    badge.hidden = false;
    badge.className = "acc-badge acc-ui" + (m === "locked" ? " warn" : "");
    badge.textContent = "";
    var t = document.createElement("span");
    if (m === "locked") t.textContent = "Chưa xác định được tài khoản của bạn. Hãy đăng nhập Claude rồi tải lại trang.";
    else if (m === "viewer" && state.preview) t.textContent = "Đang xem thử như trợ giảng (chỉ xem, các tab đã chọn).";
    else if (m === "viewer") t.textContent = ok.length ? "Bạn đang xem ở chế độ chỉ xem." : "Chủ trang chưa mở phần nào cho bạn xem.";
    else if (m === "tg") t.textContent = ok.length ? "Xin chào " + (CLOUD.me.ten || CLOUD.me.user) + " · " + (curEditable() ? "tab này bạn được sửa" : "tab này bạn chỉ được xem") : "Xin chào " + (CLOUD.me.ten || CLOUD.me.user) + " · cô chưa mở tab nào cho bạn.";
    else if (CLOUD) t.textContent = "Đang đăng nhập: " + (CLOUD.me.ten || CLOUD.me.user);
    else badge.hidden = true;
    badge.appendChild(t);
    if (CLOUD) {
      var lo = document.createElement("button"); lo.textContent = "Đăng xuất";
      lo.onclick = function () { if (confirm("Đăng xuất khỏi máy này?")) CLOUD.logout(); };
      badge.appendChild(lo);
    }
    if (state.preview) {
      var x = document.createElement("button"); x.textContent = "Thoát xem thử";
      x.onclick = function () { state.preview = false; applyAll(); };
      badge.appendChild(x);
    }
    if (accBtn) accBtn.hidden = !(state.role === "owner" && !state.preview);
    // chọn tab hợp lệ
    var cur = nav.querySelector('button[aria-selected="true"]');
    var curKey = cur && cur.getAttribute("data-view");
    if (!curKey || ok.indexOf(curKey) < 0) {
      body.removeAttribute("data-acc-view");
      var first = ok.length ? nav.querySelector('button[data-view="' + ok[0] + '"]') : null;
      if (first) first.click();
    }
    if (body.getAttribute("data-acc-view") === "chiso" && ok.indexOf("chiso") >= 0) renderChiso();
    if (state.role !== "loading" && (state.role !== "viewer" || state.cfgReady)) body.classList.remove("acc-pending");
  }

  function curKey() {
    var a = body.getAttribute("data-acc-view"); if (a) return a;
    var c = nav.querySelector('button[aria-selected="true"]'); return c ? c.getAttribute("data-view") : "";
  }
  function curEditable() { return state.perms[curKey()] === "s"; }
  function applyRO() {
    var m = mode();
    setRO(m === "tg" ? !curEditable() : m !== "full");
    if (m === "tg" && badge.firstChild && allowed().length) badge.firstChild.textContent = "Xin chào " + (CLOUD.me.ten || CLOUD.me.user) + " · " + (curEditable() ? "tab này bạn được sửa" : "tab này bạn chỉ được xem");
  }
  nav.addEventListener("click", function () { if (mode() === "tg") setTimeout(applyRO, 0); });

  // ---------- chế độ chỉ xem ----------
  var ALLOW = "nav.tabs button, [data-copy], summary, .pfilter button, .lf button, .pexp, .foldbtn, .daynav button, #prevDay, #nextDay, #goToday, .mp-tabs button, .seg button, .capmore, #helpBtn, .helpbtn, .backbtn, .lb button, .modal-top button, button.lrow, .cpost, .apv-wk button, .wknav button, .bk-cats button, .mp-days button, .acc-ui button, .acc-ui input, .acc-ui label";
  function ro() { return body.classList.contains("acc-ro"); }
  function toast() {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = "Bạn chỉ có quyền xem."; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 1800);
  }
  document.addEventListener("click", function (e) {
    if (!ro()) return;
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest("button, input, select, textarea, [role=button]");
    if (!b || b.matches(ALLOW)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); toast();
  }, true);
  ["paste", "drop", "dragstart"].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (!ro()) return;
      if (e.target && e.target.closest && e.target.closest(".acc-ui")) return;
      e.preventDefault(); e.stopPropagation();
    }, true);
  });
  var scanT = null, obs = null;
  function roScan() {
    Array.prototype.forEach.call(document.querySelectorAll("textarea, input, select"), function (el) {
      if (el.closest(".acc-ui") || el.hasAttribute("data-acc-ro")) return;
      var ty = (el.getAttribute("type") || "").toLowerCase();
      if (el.tagName === "SELECT" || ty === "checkbox" || ty === "radio" || ty === "file" || ty === "button") {
        if (!el.disabled) { el.disabled = true; el.setAttribute("data-acc-ro", "dis"); }
      } else if (!el.readOnly) { el.readOnly = true; el.setAttribute("data-acc-ro", "ro"); }
    });
  }
  function setRO(on) {
    if (on) {
      body.classList.add("acc-ro"); roScan();
      if (!obs) { obs = new MutationObserver(function () { clearTimeout(scanT); scanT = setTimeout(roScan, 200); }); obs.observe(body, { childList: true, subtree: true }); }
    } else {
      body.classList.remove("acc-ro");
      if (obs) { obs.disconnect(); obs = null; }
      Array.prototype.forEach.call(document.querySelectorAll("[data-acc-ro]"), function (el) {
        if (el.getAttribute("data-acc-ro") === "dis") el.disabled = false; else el.readOnly = false;
        el.removeAttribute("data-acc-ro");
      });
    }
  }

  // ---------- nút và hộp Phân quyền (chỉ chủ trang) ----------
  var accBtn = null;
  if (header) {
    accBtn = document.createElement("button");
    accBtn.className = "acc-btn acc-ui"; accBtn.textContent = "👥 Phân quyền"; accBtn.hidden = true;
    accBtn.onclick = function () { if (CLOUD) openCloudPanel(); else openPanel(); }; header.appendChild(accBtn);
  }
  function openPanel() {
    var wrap = document.createElement("div"); wrap.className = "acc-modal acc-ui";
    var box = document.createElement("div"); box.className = "acc-box"; wrap.appendChild(box);
    var h = document.createElement("h3"); h.textContent = "Phân quyền cho trợ giảng"; box.appendChild(h);
    var p1 = document.createElement("p");
    p1.textContent = "Tài khoản đăng nhập là tài khoản Claude của trợ giảng. Cô mở nút Chia sẻ của trang này, mời bạn ấy và chọn quyền Xem (Viewer). Tick bên dưới là những tab trợ giảng được thấy. Tab không tick sẽ bị ẩn.";
    box.appendChild(p1);
    var list = document.createElement("div"); list.className = "acc-list"; box.appendChild(list);
    var checks = {};
    ALL.forEach(function (v) {
      var row = document.createElement("label"); row.className = "acc-row";
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = state.views.indexOf(v[0]) >= 0; checks[v[0]] = cb;
      var d = document.createElement("div"); var b = document.createElement("b"); b.textContent = v[1]; d.appendChild(b);
      if (v[2]) { var s = document.createElement("small"); s.textContent = v[2]; d.appendChild(s); }
      row.appendChild(cb); row.appendChild(d); list.appendChild(row);
    });
    var p2 = document.createElement("p");
    p2.textContent = "Lưu ý: ẩn tab chỉ ẩn trên giao diện. Muốn chắc chắn không ai đọc được, đừng mời người đó vào trang.";
    box.appendChild(p2);
    var foot = document.createElement("div"); foot.className = "acc-foot"; box.appendChild(foot);
    function btn(label, cls, fn) { var b = document.createElement("button"); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; foot.appendChild(b); }
    btn("Đóng", "", function () { wrap.remove(); });
    btn("Xem thử như trợ giảng", "", function () { collect(); state.preview = true; wrap.remove(); applyAll(); });
    btn("Lưu", "primary", function () {
      collect();
      if (!cfgDoc) { wrap.remove(); applyAll(); return; }
      cfgDoc.set({ viewerViews: state.views, at: Date.now() }).then(function () { wrap.remove(); applyAll(); },
        function () { alert("Không lưu được. Hãy chắc chắn cô đang đăng nhập bằng tài khoản chủ trang."); });
    });
    function collect() { state.views = ALL.map(function (v) { return v[0]; }).filter(function (k) { return checks[k].checked; }); }
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  }

  // ---------- Phân quyền bản content.msminhthu.com: theo tài khoản trợ giảng ----------
  function openCloudPanel() {
    var wrap = document.createElement("div"); wrap.className = "acc-modal acc-ui";
    var box = document.createElement("div"); box.className = "acc-box acc-wide"; wrap.appendChild(box);
    box.innerHTML = "<h3>Phân quyền cho trợ giảng</h3><p>Tài khoản dùng chung với trang Phiếu học tập (tạo / đổi mật khẩu ở đó). Với mỗi trợ giảng, chọn từng tab: <b>Ẩn</b> – không thấy, <b>Xem</b> – chỉ xem, <b>Sửa</b> – xem và sửa. Máy chủ chặn luôn: tab Ẩn không tải dữ liệu về, tab Xem không ghi được.</p><div class=\"acc-load\">Đang tải danh sách tài khoản…</div>";
    var foot = document.createElement("div"); foot.className = "acc-foot";
    var ch = {};
    function btn(label, cls, fn) { var b = document.createElement("button"); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; foot.appendChild(b); return b; }
    btn("Nhập dữ liệu cũ", "", function () {
      var inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
      inp.onchange = function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        f.text().then(function (t) {
          var j = JSON.parse(t); if (!j || j.kind !== "ct-import" || !j.docs) throw new Error("File không đúng loại");
          return window.claude.use("db").then(function (db) {
            var n = 0;
            Object.keys(j.docs).forEach(function (c) {
              var col = db.collection(c === "@me" ? "data/users/" + CLOUD.me.user : c);
              Object.keys(j.docs[c]).forEach(function (id) { col.doc(id).set(j.docs[c][id]); n++; });
            });
            wrap.remove(); toastMsg("Đã nhập " + n + " mục từ trang cũ ✓ Đang gửi lên Sheet…");
          });
        }).catch(function (e) { alert("Chưa nhập được: " + e.message); });
      };
      inp.click();
    });
    btn("Đóng", "", function () { wrap.remove(); });
    var sv = btn("Lưu", "primary", function () {
      var users = Object.keys(ch); if (!users.length) { wrap.remove(); return; }
      sv.disabled = true; sv.textContent = "Đang lưu…";
      users.reduce(function (p, u) { return p.then(function () { return CLOUD.api("ctPerms", { user: u, ct: ch[u] }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Lỗi"); }); }); }, Promise.resolve())
        .then(function () { wrap.remove(); toastMsg("Đã lưu phân quyền ✓ Trợ giảng tải lại trang là thấy."); },
          function (e) { sv.disabled = false; sv.textContent = "Lưu"; alert("Chưa lưu được: " + e.message); });
    });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
    CLOUD.api("ctAccounts", {}).then(function (j) {
      var ld = box.querySelector(".acc-load");
      if (!j || !j.ok) { ld.textContent = "Chưa tải được: " + ((j && j.error) || "thử lại sau"); return; }
      var tgs = (j.items || []).filter(function (a) { return a.role !== "co"; });
      if (!tgs.length) { ld.textContent = "Chưa có tài khoản trợ giảng nào. Cô tạo ở trang Phiếu học tập → Sao lưu & cài đặt → Tài khoản trợ giảng."; box.appendChild(foot); return; }
      ld.remove();
      tgs.forEach(function (a) {
        var card = document.createElement("div"); card.className = "acc-acct";
        var h = document.createElement("div"); h.className = "acc-acct-h";
        h.innerHTML = "<b></b><small></small>"; h.firstChild.textContent = a.ten || a.user; h.lastChild.textContent = a.user + (a.on ? "" : " · đang tắt");
        card.appendChild(h);
        var cur = Object.assign({}, a.ct || {});
        ALL.forEach(function (v) {
          if (v[0] === "khovideo") return;   // máy chủ chưa có quyền này: chỉ cô thấy tab Kho video
          var row = document.createElement("div"); row.className = "acc-perm";
          var nm = document.createElement("span"); nm.textContent = v[1]; if (v[2]) nm.title = v[2]; row.appendChild(nm);
          var seg = document.createElement("div"); seg.className = "acc-seg";
          [["", "Ẩn"], ["x", "Xem"], ["s", "Sửa"]].forEach(function (o) {
            var b = document.createElement("button"); b.type = "button"; b.textContent = o[1];
            if ((cur[v[0]] || "") === o[0]) b.className = "on";
            b.onclick = function () {
              if (o[0]) cur[v[0]] = o[0]; else delete cur[v[0]];
              ch[a.user] = Object.assign({}, cur);
              Array.prototype.forEach.call(seg.children, function (x) { x.className = x === b ? "on" : ""; });
            };
            seg.appendChild(b);
          });
          row.appendChild(seg); card.appendChild(row);
        });
        box.appendChild(card);
      });
      box.appendChild(foot);
    }, function () { box.querySelector(".acc-load").textContent = "Không kết nối được, thử lại sau."; });
  }

  // ---------- tab Chỉ số tuần ----------
  var FIELDS = [["posts", "Bài đã đăng"], ["msgs", "Tin nhắn / liên hệ mới"], ["trials", "Đăng ký học thử"], ["enrolled", "Đóng học phí"]];
  function monday() {
    var s = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
    var d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }
  function fmt(iso) { var p = iso.split("-"); return p[2] + "/" + p[1]; }
  function num(v) { var n = Number(v); return isFinite(n) && n >= 0 ? n : 0; }
  function canEditMkt() { return mode() === "full" || (mode() === "tg" && state.perms.chiso === "s"); }
  function save() {
    if (!mktDoc || !canEditMkt()) return;
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      mktDoc.set({ rows: ROWS, at: Date.now() }).catch(function () { toastMsg("Không lưu được chỉ số."); });
    }, 400);
  }
  function toastMsg(m) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = m; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2200);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function renderChiso() {
    var editable = canEditMkt();
    chisoSec.textContent = "";
    chisoSec.appendChild(el("h2", "", "Chỉ số marketing theo tuần"));
    chisoSec.appendChild(el("p", "sub", editable ? "Cuối mỗi tuần ghi số liệu vào đây để biết bài nào, kênh nào có hiệu quả." : "Số liệu marketing mỗi tuần (chỉ xem)."));
    var keys = Object.keys(ROWS).sort().reverse();
    // tổng 4 tuần gần nhất
    var last4 = keys.slice(0, 4), tot = { posts: 0, msgs: 0, trials: 0, enrolled: 0 };
    last4.forEach(function (k) { FIELDS.forEach(function (f) { tot[f[0]] += num(ROWS[k][f[0]]); }); });
    var sum = el("div", "cs-sum");
    FIELDS.forEach(function (f) { var d = el("div"); d.appendChild(el("b", "", String(tot[f[0]]))); d.appendChild(el("span", "", f[1] + " (4 tuần gần nhất)")); sum.appendChild(d); });
    chisoSec.appendChild(sum);
    var wrap = el("div", "cs-wrap"), table = el("table", "cs-table");
    var thead = el("thead"), hr = el("tr");
    ["Tuần bắt đầu"].concat(FIELDS.map(function (f) { return f[1]; })).concat(["Đóng / liên hệ", "Học sinh biết lớp từ đâu", ""]).forEach(function (t) { hr.appendChild(el("th", "", t)); });
    thead.appendChild(hr); table.appendChild(thead);
    var tb = el("tbody");
    if (!keys.length) { var er = el("tr"), ec = el("td", "", editable ? "Chưa có tuần nào. Bấm + Thêm tuần này." : "Chưa có số liệu."); ec.colSpan = 7; er.appendChild(ec); tb.appendChild(er); }
    keys.forEach(function (k) {
      var r = ROWS[k], tr = el("tr");
      tr.appendChild(el("td", "", "Tuần " + fmt(k)));
      FIELDS.forEach(function (f) {
        var td = el("td"), inp = el("input"); inp.type = "number"; inp.min = "0"; inp.value = r[f[0]] != null ? r[f[0]] : "";
        inp.readOnly = !editable;
        inp.onchange = function () { r[f[0]] = num(inp.value); save(); renderChiso(); };
        td.appendChild(inp); tr.appendChild(td);
      });
      var rate = num(r.msgs) > 0 ? Math.round(num(r.enrolled) / num(r.msgs) * 100) + "%" : "–";
      tr.appendChild(el("td", "", rate));
      var ts = el("td"), si = el("input", "src"); si.type = "text"; si.value = r.source || ""; si.readOnly = !editable;
      si.onchange = function () { r.source = si.value.slice(0, 200); save(); };
      ts.appendChild(si); tr.appendChild(ts);
      var tx = el("td");
      if (editable) { var x = el("button", "cs-x", "✕"); x.title = "Xóa tuần này"; x.onclick = function () { if (confirm("Xóa số liệu tuần " + fmt(k) + "?")) { delete ROWS[k]; save(); renderChiso(); } }; tx.appendChild(x); }
      tr.appendChild(tx); tb.appendChild(tr);
    });
    table.appendChild(tb); wrap.appendChild(table); chisoSec.appendChild(wrap);
    if (editable) {
      var add = el("button", "btn primary", "+ Thêm tuần này");
      add.onclick = function () { var m = monday(); if (!ROWS[m]) ROWS[m] = { posts: 0, msgs: 0, trials: 0, enrolled: 0, source: "" }; save(); renderChiso(); };
      chisoSec.appendChild(add);
    }
    chisoSec.appendChild(el("p", "hint", "Cách ghi: ghi số tin nhắn mới và số học thử sau mỗi bài đăng. Khi phụ huynh mới đăng ký, hỏi “Anh/chị biết cô qua đâu?” rồi ghi vào cột nguồn."));
  }


  // ---------- tab Tiêu chí (hướng dẫn làm marketing) ----------
  var TC = [
    { h: "1. Mình làm marketing để làm gì", p: "Mục tiêu là để phụ huynh và học sinh tin cô Minh Thư dạy được, rồi nhắn Zalo đăng ký học thử. Đăng nhiều chưa phải mục tiêu.", ul: ["Lớp nhỏ, cô và trợ giảng kèm sát từng bạn.", "Học để điểm tiếng Anh ở trường tăng thật (lớp 4–12).", "Phụ huynh được báo cáo tiến độ, nên yên tâm biết con học thế nào.", "Có học thử miễn phí, nên không phải quyết định mù."], p2: "Trước khi làm bất cứ thứ gì, tự hỏi: người xem được gì sau 30 giây, và họ sẽ làm gì tiếp theo? Chưa trả lời được thì chưa làm." },
    { h: "2. Mình nói với ai", p: "Mỗi bài chỉ nói với một nhóm: phụ huynh hoặc học sinh. Học sinh gọi cô là “miss”.", table: [["", "Phụ huynh", "Học sinh"], ["Họ lo gì", "Con học mà điểm không lên, không biết con học thế nào", "Điểm kiểm tra thấp, mất gốc, sợ nói"], ["Họ muốn gì", "Thấy kết quả rõ, được báo cáo, yên tâm", "Hiểu bài, làm được bài kiểm tra"], ["Kiểu bài hợp", "Cách đồng hành cùng con, cách chọn lớp, dấu hiệu con cần hỗ trợ", "Mẹo học, lỗi sai hay gặp, mini-test, mẫu câu"]] },
    { h: "3. Checklist trước khi đăng bất kỳ bài nào", ol: ["Đánh đúng nỗi đau: bài bắt đầu từ vấn đề thật của phụ huynh hoặc học sinh.", "Cho giá trị ngay trong bài: mẹo, lỗi sai hoặc cách làm dùng được liền.", "Có link học tập hoặc công cụ kèm theo (quy tắc cô đặt cho mọi bài).", "Đúng giọng cô Minh Thư: gần gũi, như cô đang nói chuyện, không giống quảng cáo.", "Có bằng chứng thật: tình huống thật trong lớp. Dùng tên, ảnh, điểm học sinh thì phải xin phép trước.", "Một thông điệp, một lời kêu gọi hành động (ví dụ: nhắn Zalo đăng ký học thử).", "Đúng đối tượng: nói với phụ huynh hoặc học sinh, không trộn cả hai."] },
    { h: "4. Làm video ngắn (TikTok)", p: "Mỗi video dạy một điểm nhỏ, xem xong hiểu và dùng được.", ol: ["Mở (2–3 giây đầu): nêu đúng nỗi đau hoặc một lỗi sai hay gặp.", "Thân: giải thích đúng một điểm, có ví dụ cụ thể, hiện chữ trên màn hình.", "Áp dụng: cho 1–2 câu để người xem tự thử.", "Kết: một lời kêu gọi duy nhất, ví dụ “Muốn làm thêm bài tập thì nhắn Zalo cô”."], ul: ["Dạng nên làm luân phiên: mẹo ngữ pháp/từ vựng cho điểm ở trường; chữ lỗi sai học sinh hay gặp; một góc buổi học thật (xin phép trước khi quay); trả lời một câu hỏi thật của phụ huynh.", "Trước khi đăng: chữ đọc được, âm thanh rõ; không lộ thông tin riêng của học sinh khi chưa được phép; cô Minh Thư xem lại kiến thức; có caption ngắn nêu điểm chính và lời kêu gọi."] },
    { h: "5. Đăng Facebook và Zalo", p: "Nhịp đăng: 3 bài Facebook và 3 bài Zalo mỗi tuần, thêm TikTok. Mỗi nền tảng một vai trò, không đăng cùng một bản cho cả ba.", table: [["Nền tảng", "Vai trò", "Kiểu bài"], ["Facebook", "Tạo niềm tin với phụ huynh", "Bài dài có chiều sâu, có ảnh"], ["Zalo", "Gần gũi, chạm đúng người quan tâm", "Bài ngắn, dễ đọc trên điện thoại"], ["TikTok", "Đến với người mới", "Video ngắn dạy một điểm"]], ul: ["Đăng theo lịch trong tracker, bài nào đã đăng thì tick, bài trễ thì báo cô.", "Mỗi bài có ảnh hoặc hình phù hợp, dùng chung bộ nhận diện Grow with English.", "Link học tập đặt ở đoạn cuối bài, trước lời kêu gọi hành động.", "Có người bình luận hoặc nhắn tin thì trả lời trong ngày, rồi chuyển sang Zalo cô nếu họ muốn tìm hiểu lớp."] },
    { h: "6. Giọng văn và những điều không làm", table: [["Nên", "Không nên"], ["Câu ngắn, gần gũi, nói thẳng vấn đề", "Văn quảng cáo, khẩu hiệu sáo rỗng"], ["Ví dụ cụ thể từ lớp học", "Hứa chắc kết quả (“cam kết lên điểm”)"], ["Nói đúng điều lớp đang làm: lớp nhỏ, kèm sát, báo cáo cho phụ huynh", "So sánh, nói xấu trung tâm hay giáo viên khác"], ["Xin phép trước khi dùng ảnh, tên, điểm của học sinh", "Đăng thông tin cá nhân học sinh khi chưa được phép"], ["Hỏi cô khi chưa chắc về kiến thức", "Tự đoán rồi đăng"]] },
    { h: "7. Quy trình mỗi tuần", ol: ["Cuối tuần trước: chọn 6–9 ý tưởng cho tuần sau. Mỗi ý ghi rõ: nói với phụ huynh hay học sinh, nỗi đau nào, cho gì, link nào.", "Viết hoặc quay theo checklist ở mục 3 và mục 4.", "Gửi cô duyệt trước ít nhất 1 ngày so với ngày đăng. Cô chỉ xem kiến thức có đúng không và giọng có đúng cô không.", "Đăng và cập nhật tracker.", "Cuối tuần: xem bài nào có nhiều người nhắn tin nhất và làm tiếp kiểu đó tuần sau; ghi số liệu ở tab Chỉ số."] },
    { h: "8. Chỉ số theo dõi", p: "Ghi ở tab Chỉ số mỗi cuối tuần. Các mốc chưa đặt, cô và trợ giảng thống nhất sau 3–4 tuần đo thử.", ul: ["Đăng đúng kế hoạch: số bài đã đăng / số bài trong kế hoạch tuần.", "Tương tác: bình luận, tin nhắn, lượt lưu/chia sẻ (ưu tiên hơn lượt thích).", "Liên hệ mới: số người nhắn Zalo sau bài đăng.", "Đăng ký học thử và đóng học phí mỗi tuần.", "Nguồn biết lớp: hỏi mỗi phụ huynh mới “Anh/chị biết cô qua đâu?” rồi ghi lại.", "Bài nào dẫn đến nhiều tin nhắn thì làm thêm bài cùng kiểu. Bài nào 3 lần không ai phản hồi thì đổi cách mở bài."] }
  ];
  function renderTieuchi() {
    tcSec.textContent = "";
    tcSec.appendChild(el("h2", "", "Tiêu chí làm marketing"));
    tcSec.appendChild(el("p", "sub", "Bộ hướng dẫn khi làm bài đăng và video cho Grow with English."));
    TC.forEach(function (c) {
      var card = el("div", "tc-card");
      card.appendChild(el("h3", "", c.h));
      if (c.p) card.appendChild(el("p", "", c.p));
      if (c.table) {
        var t = el("table", "tc-table"), tr = el("tr");
        c.table[0].forEach(function (x) { tr.appendChild(el("th", "", x)); });
        t.appendChild(tr);
        c.table.slice(1).forEach(function (r) { var row = el("tr"); r.forEach(function (x) { row.appendChild(el("td", "", x)); }); t.appendChild(row); });
        card.appendChild(t);
      }
      [["ol", c.ol], ["ul", c.ul]].forEach(function (pair) {
        if (!pair[1]) return;
        var l = el(pair[0]); pair[1].forEach(function (x) { l.appendChild(el("li", "", x)); }); card.appendChild(l);
      });
      if (c.p2) card.appendChild(el("p", "", c.p2));
      tcSec.appendChild(card);
    });
  }

  // ---------- khởi động ----------
  function readSnap(snap) {
    var ex = typeof snap.exists === "function" ? snap.exists() : snap.exists;
    return ex ? (snap.data() || {}) : null;
  }
  function start() {
    var c = window.claude;
    if (!c || !c.use) { state.role = "owner"; state.cfgReady = true; applyAll(); return; }
    if (c.__localShim) { state.role = "owner"; state.cfgReady = true; applyAll(); return; }
    if (CLOUD) {
      var setMe = function (m) { state.role = m.role === "co" ? "owner" : "tg"; state.perms = m.perms || {}; state.cfgReady = true; applyAll(); };
      document.addEventListener("ct-me", function (e) { setMe(e.detail); });
      c.use("db").then(function (db) {
        setMe(CLOUD.me);
        mktDoc = db.collection("mkt").doc("weeks");
        mktDoc.onSnapshot(function (snap) {
          var d = readSnap(snap); ROWS = d && d.rows ? d.rows : {};
          var a = document.activeElement;
          if (body.getAttribute("data-acc-view") === "chiso" && !(a && chisoSec.contains(a))) renderChiso();
        });
      });
      return;
    }
    c.use("user").then(function (user) {
      if (!user) { state.role = "unknown"; applyAll(); return; }
      return Promise.all([
        Promise.resolve(user.isOwner && user.isOwner()).catch(function () { return false; }),
        Promise.resolve(user.canEdit && user.canEdit()).catch(function () { return false; })
      ]).then(function (r) {
        state.role = r[0] ? "owner" : (r[1] ? "editor" : "viewer");
        if (state.role !== "viewer") state.cfgReady = true;
        applyAll();
        return c.use("db");
      });
    }).then(function (db) {
      if (state.role === "loading" || state.role === "unknown") return;
      if (!db) { state.cfgReady = true; applyAll(); return; }
      dbApi = db;
      cfgDoc = db.collection("access").doc("config");
      mktDoc = db.collection("mkt").doc("weeks");
      cfgDoc.onSnapshot(function (snap) {
        var d = readSnap(snap);
        state.views = d && Array.isArray(d.viewerViews) ? d.viewerViews.slice() : DEFAULT_VIEWER.slice();
        state.cfgReady = true; applyAll();
      });
      mktDoc.onSnapshot(function (snap) {
        var d = readSnap(snap);
        ROWS = d && d.rows ? d.rows : {};
        var a = document.activeElement;
        if (body.getAttribute("data-acc-view") === "chiso" && !(a && chisoSec.contains(a))) renderChiso();
      });
    }).catch(function () { state.cfgReady = true; if (state.role === "loading") state.role = "unknown"; applyAll(); });
    // chốt thời gian chờ: người xem không tải được cấu hình thì dùng mặc định
    setTimeout(function () { if (!state.cfgReady) { state.cfgReady = true; applyAll(); } }, 8000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
