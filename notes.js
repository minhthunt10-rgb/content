// Ghi chú: ghi note có in đậm, gạch chân, đổi màu chữ, tô highlight; lưu theo ngày để sau dễ tìm lại.
// Mỗi ghi chú là 1 tài liệu riêng "n-<mã>" trong db: data/users/<id> (chỉ người viết thấy), cạnh to-do và nhật ký.
// Chưa kết nối thì giữ tạm trong máy, kết nối được sẽ tự đưa lên.
(function () {
  const box = document.getElementById("v-notes"); if (!box) return;
  const LS = "tpl-notes";
  // thanh màu gọn: bấm A / ab mới xổ bảng màu, chọn xong tự đóng; nút ít dùng nằm trong ⋯
  let pane = null, lastFg = "#e03131", lastBg = "#ffe066";
  let N = {}, col = null, open = null, q = "", fday = "", saveT = 0, sel = null, sure = 0;
  try { N = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) {}
  const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dkey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => dkey(new Date());
  const dLabel = k => {
    const t = new Date(); if (k === dkey(t)) return "Hôm nay"; t.setDate(t.getDate() - 1); if (k === dkey(t)) return "Hôm qua";
    const d = new Date(k + "T00:00"); return ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][d.getDay()] + ", " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear();
  };
  const plain = h => { const t = document.createElement("div"); t.innerHTML = h || ""; t.querySelectorAll("div,p,li,br,h3").forEach(e => e.insertAdjacentText("beforebegin", " ")); return t.textContent.replace(/\s+/g, " ").trim(); };
  const fold = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
  const titleOf = n => (n.t || "").trim() || plain(n.h).slice(0, 60) || "Ghi chú trống";
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(N)); } catch (e) {} };

  // màu chữ + màu highlight (đọc rõ cả nền sáng lẫn nền tối)
  const FG = [["#e8742f", "Hồng"], ["#e03131", "Đỏ"], ["#e8590c", "Cam"], ["#2f9e44", "Xanh lá"], ["#1971c2", "Xanh dương"], ["#7048e8", "Tím"]];
  const BG = [["#ffe066", "Vàng"], ["#ffc9de", "Hồng"], ["#b2f2bb", "Xanh lá"], ["#a5d8ff", "Xanh dương"], ["#e5dbff", "Tím"]];

  // chỉ giữ định dạng chữ, bỏ mọi thứ khác (dán từ web khác vào cũng an toàn)
  const OKTAG = /^(B|STRONG|I|EM|U|S|STRIKE|SPAN|FONT|BR|DIV|P|UL|OL|LI|H3)$/, DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|svg|IMG|VIDEO|AUDIO|INPUT|BUTTON|SELECT|TEXTAREA|FORM)$/i;
  const OKCSS = /^(color|background-color|font-weight|font-style|text-decoration|text-decoration-line)$/;
  function clean(h) {
    const t = document.createElement("template"); t.innerHTML = h || "";
    (function walk(p) {
      [...p.childNodes].forEach(n => {
        if (n.nodeType === 3) return;
        if (n.nodeType !== 1 || DROP.test(n.tagName)) { n.remove(); return; }
        walk(n);
        if (!OKTAG.test(n.tagName)) { n.replaceWith(...n.childNodes); return; }
        const st = [];
        if (n.style) for (const k of [...n.style]) if (OKCSS.test(k)) { const v = n.style.getPropertyValue(k); if (!/url|expression/i.test(v)) st.push(k + ":" + v); }
        const c = n.tagName === "FONT" && n.getAttribute("color");
        [...n.attributes].forEach(a => n.removeAttribute(a.name));
        if (c && /^#?[\w(),. %]+$/.test(c)) n.setAttribute("color", c);
        if (st.length) n.setAttribute("style", st.join(";"));
      });
    })(t.content);
    return t.innerHTML;
  }

  // ---- lưu ----
  function put(id) {
    const n = N[id]; if (!n) return; n.up = Date.now(); keep();
    if (col) col.doc("n-" + id).set(JSON.parse(JSON.stringify(n))).then(() => mark("Đã lưu ✓")).catch(() => mark("Chưa lưu được, thử lại sau"));
    else mark("Đã lưu trong máy ✓");
  }
  function mark(s) { const m = $("#ntSaved"); if (m) m.textContent = s; }
  function grab() {   // chép chữ đang gõ trong khung vào ghi chú
    if (!open || !N[open]) return;
    const ed = $("#ntEd"), ti = $("#ntTi"), dd = $("#ntDate");
    if (ed) N[open].h = clean(ed.innerHTML);
    if (ti) N[open].t = ti.value;
    if (dd && /^\d{4}-\d\d-\d\d$/.test(dd.value)) N[open].d = dd.value;
  }
  function later() { mark("Đang lưu…"); clearTimeout(saveT); saveT = setTimeout(() => { grab(); put(open); }, 700); }
  function flush() { if (saveT) { clearTimeout(saveT); saveT = 0; grab(); if (open && N[open]) { const n = N[open]; if (!n.t && !plain(n.h)) { del(open); return; } put(open); } } }
  function del(id) { delete N[id]; keep(); if (col) col.doc("n-" + id).delete().catch(() => {}); }

  // ---- danh sách ----
  function list() {
    const qq = fold(q.trim());
    let all = Object.entries(N).map(([id, n]) => ({ id, ...n }));
    if (fday) all = all.filter(n => n.d === fday);
    if (qq) all = all.filter(n => fold(titleOf(n) + " " + plain(n.h) + " " + dLabel(n.d) + " " + n.d.split("-").reverse().join("/")).includes(qq));
    all.sort((a, b) => (b.d || "").localeCompare(a.d || "") || (b.up || 0) - (a.up || 0));
    const pins = all.filter(n => n.pin), rest = all.filter(n => !n.pin);
    const card = n => {
      const tx = plain(n.h), t = titleOf(n);
      let sn = tx === t ? "" : tx;
      if (qq) { const i = fold(sn).indexOf(qq); if (i > 30) sn = "…" + sn.slice(i - 20); }
      sn = esc(sn.slice(0, 140));
      if (qq) { const f = fold(sn), i = f.indexOf(qq); if (i >= 0) sn = sn.slice(0, i) + "<mark>" + sn.slice(i, i + qq.length) + "</mark>" + sn.slice(i + qq.length); }
      return `<button class="nt-card" data-open="${n.id}">${n.pin ? '<span class="nt-pin">📌</span>' : ""}<b>${esc(t)}</b>${sn ? `<span>${sn}</span>` : ""}<small>${esc(dLabel(n.d))}</small></button>`;
    };
    let body = "";
    if (pins.length) body += `<h3 class="nt-day">📌 Ghim lên đầu</h3><div class="nt-grid">${pins.map(card).join("")}</div>`;
    let last = null, grp = [];
    const out = () => { if (grp.length) body += `<h3 class="nt-day">${esc(dLabel(last))}</h3><div class="nt-grid">${grp.map(card).join("")}</div>`; grp = []; };
    rest.forEach(n => { if (n.d !== last) { out(); last = n.d; } grp.push(n); }); out();
    if (!all.length) body = Object.keys(N).length ? `<p class="nt-empty">Không thấy ghi chú nào khớp. Thử chữ khác nha 🔍</p>` : `<p class="nt-empty">Chưa có ghi chú nào.<br>Bấm <b>＋ Ghi chú mới</b> để bắt đầu nha ✍️</p>`;
    box.innerHTML = `
      <div class="nt-head"><div><h2>🗒️ Ghi chú</h2><p class="sub">Ghi gì cũng được, tự lưu theo ngày. Tìm lại bằng chữ hoặc chọn ngày.</p></div>
        <button class="btn primary" id="ntNew">＋ Ghi chú mới</button></div>
      <div class="nt-find">
        <input type="search" id="ntQ" placeholder="🔍 Tìm chữ trong ghi chú…" value="${esc(q)}" autocomplete="off">
        <label class="nt-dpick${fday ? " on" : ""}">📅 <input type="date" id="ntDay" value="${fday}" aria-label="Lọc theo ngày"> <span>Lọc ngày</span></label>
        ${fday ? `<button class="nt-x" id="ntDayX">✕ ${esc(dLabel(fday))}</button>` : ""}
      </div>
      <div id="ntList">${body}</div>
      ${col === false ? `<p class="nt-note">Đang lưu tạm trong máy này. Kết nối được sẽ tự đưa lên.</p>` : ""}`;
    $("#ntNew").onclick = () => { const id = Date.now().toString(36); N[id] = { d: fday || today(), t: "", h: "", up: Date.now() }; open = id; render(); setTimeout(() => { const e = $("#ntEd"); if (e) e.focus(); }, 30); };
    const qi = $("#ntQ"); qi.oninput = () => { q = qi.value; const p = qi.selectionStart; render(); const n = $("#ntQ"); n.focus(); try { n.setSelectionRange(p, p); } catch (e) {} };
    $("#ntDay").onchange = e => { fday = e.target.value; render(); };
    if ($("#ntDayX")) $("#ntDayX").onclick = () => { fday = ""; render(); };
    $$("[data-open]").forEach(b => b.onclick = () => { open = b.dataset.open; render(); window.scrollTo(0, box.offsetTop - 60); });
  }

  // ---- khung viết ----
  function editor() {
    const n = N[open];
    const sw = (arr, k) => arr.map(([c, nm]) => `<button class="nt-sw" data-${k}="${c}" style="--c:${c}" title="${k === "fg" ? "Chữ " : "Tô "}${nm}" aria-label="${k === "fg" ? "Chữ màu " : "Tô màu "}${nm}"></button>`).join("");
    box.innerHTML = `
      <div class="nt-bar"><button class="btn small" id="ntBack">← Tất cả ghi chú</button><span id="ntSaved" class="nt-saved"></span></div>
      <div class="nt-paper">
        <div class="nt-meta"><label>📅 <input type="date" id="ntDate" value="${esc(n.d)}"></label>
          <button class="nt-pinb${n.pin ? " on" : ""}" id="ntPin">${n.pin ? "📌 Đã ghim" : "📌 Ghim"}</button></div>
        <input class="nt-title" id="ntTi" placeholder="Tiêu đề (không bắt buộc)" value="${esc(n.t || "")}">
        <div class="nt-tools" role="toolbar" aria-label="Định dạng chữ">
          <div class="nt-row">
            <button data-cmd="bold" title="In đậm"><b>B</b></button>
            <button data-cmd="italic" title="In nghiêng"><i>I</i></button>
            <button data-cmd="underline" title="Gạch chân"><u>U</u></button>
            <button data-pane="fg" title="Màu chữ" aria-label="Màu chữ"><span class="nt-a">A<i style="background:${lastFg}"></i></span></button>
            <button data-pane="bg" title="Highlight" aria-label="Highlight"><span class="nt-hl" style="background:${lastBg}">ab</span></button>
            <button data-cmd="insertUnorderedList" title="Gạch đầu dòng">•≡</button>
            <button data-pane="more" title="Thêm" aria-label="Thêm nút">⋯</button>
          </div>
          <div class="nt-row nt-pane" data-for="fg" hidden>${sw(FG, "fg")}</div>
          <div class="nt-row nt-pane" data-for="bg" hidden>${sw(BG, "bg")}<button class="nt-sw none" data-bg="transparent" title="Bỏ highlight" aria-label="Bỏ highlight">✕</button></div>
          <div class="nt-row nt-pane" data-for="more" hidden>
            <button data-cmd="strikeThrough" title="Gạch ngang"><s>S</s></button>
            <button data-cmd="big" title="Chữ to (tiêu đề nhỏ)">A<sup>+</sup></button>
            <button data-cmd="insertOrderedList" title="Đánh số">1.</button>
            <button data-cmd="undo" title="Hoàn tác">↶</button>
            <button data-cmd="removeFormat" title="Xóa định dạng">⌫ Bỏ</button>
          </div>
        </div>
        <div class="nt-ed" id="ntEd" contenteditable="true" spellcheck="false" data-ph="Viết ghi chú ở đây… Bôi đen chữ rồi bấm nút ở trên để in đậm, đổi màu, highlight.">${clean(n.h)}</div>
      </div>
      <div class="nt-foot"><button class="btn small danger" id="ntDel">🗑️ Xóa ghi chú</button></div>`;
    const ed = $("#ntEd"); pane = null;
    const closePane = () => { pane = null; $$(".nt-pane").forEach(x => x.hidden = true); $$("[data-pane]").forEach(x => x.classList.remove("on")); };
    // nhớ đoạn đang bôi đen (trên điện thoại bấm nút hay làm mất vùng chọn)
    const remember = () => { const s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode)) sel = s.getRangeAt(0).cloneRange(); };
    document.onselectionchange = () => { if (open && ed.isConnected) remember(); };
    const restore = () => { ed.focus(); if (sel) { const s = getSelection(); s.removeAllRanges(); s.addRange(sel); } };
    const exec = (c, v) => { restore(); try { document.execCommand("styleWithCSS", false, true); } catch (e) {} document.execCommand(c, false, v); remember(); later(); sync(); };
    $$(".nt-tools button").forEach(b => {
      b.addEventListener("mousedown", e => e.preventDefault());
      b.onclick = () => {
        if (b.dataset.pane) { const p = b.dataset.pane, on = pane !== p; pane = on ? p : null; $$(".nt-pane").forEach(x => x.hidden = x.dataset.for !== pane); $$("[data-pane]").forEach(x => x.classList.toggle("on", x.dataset.pane === pane)); return; }
        if (b.dataset.fg) { lastFg = b.dataset.fg; $(".nt-a i").style.background = lastFg; closePane(); return exec("foreColor", lastFg); }
        if (b.dataset.bg) { if (b.dataset.bg !== "transparent") { lastBg = b.dataset.bg; $(".nt-hl").style.background = lastBg; } closePane(); return exec("hiliteColor", b.dataset.bg); }
        const c = b.dataset.cmd;
        if (c === "big") { restore(); const blk = (getSelection().anchorNode || {}).parentElement; return exec("formatBlock", blk && blk.closest && blk.closest("h3") ? "<div>" : "<h3>"); }
        exec(c);
      };
    });
    const sync = () => ["bold", "italic", "underline", "strikeThrough"].forEach(c => { const b = $(`[data-cmd="${c}"]`); let on = false; try { on = document.queryCommandState(c); } catch (e) {} if (b) b.classList.toggle("on", on && ed.contains(document.activeElement)); });
    ed.addEventListener("keyup", sync); ed.addEventListener("mouseup", sync); ed.addEventListener("focus", sync);
    ed.addEventListener("input", later);
    ed.addEventListener("paste", e => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData("text/plain"); document.execCommand("insertText", false, t); });
    ed.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && /^[bui]$/i.test(e.key)) setTimeout(later, 0); });
    $("#ntTi").oninput = later;
    $("#ntDate").onchange = later;
    $("#ntPin").onclick = () => { grab(); N[open].pin = !N[open].pin; put(open); const b = $("#ntPin"); b.classList.toggle("on", !!N[open].pin); b.textContent = N[open].pin ? "📌 Đã ghim" : "📌 Ghim"; };
    $("#ntBack").onclick = () => { flush(); grab(); const n = N[open]; if (n && !n.t && !plain(n.h)) del(open); open = null; sel = null; document.onselectionchange = null; render(); };
    $("#ntDel").onclick = () => {
      const b = $("#ntDel");
      if (!sure) { sure = 1; b.textContent = "Chắc chưa? Bấm lần nữa để xóa"; setTimeout(() => { sure = 0; if (b.isConnected) b.textContent = "🗑️ Xóa ghi chú"; }, 4000); return; }
      sure = 0; clearTimeout(saveT); saveT = 0; del(open); open = null; render(); toast("Đã xóa ghi chú");
    };
  }

  function toast(s) { const t = document.createElement("div"); t.className = "nt-toast"; t.textContent = s; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  function render() { if (open && N[open]) editor(); else { open = null; list(); } }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });

  render();
  if (window.claude && window.claude.use) {
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(async ([db, user]) => {
      if (!db || !user || !user.id) { col = false; render(); return; }
      const id = await user.id(); if (!id) { col = false; render(); return; }
      const c = db.collection("data/users/" + id);
      c.onSnapshot(qs => {
        const m = {};
        qs.docs.forEach(d => { if (d.exists && d.id.startsWith("n-")) m[d.id.slice(2)] = JSON.parse(JSON.stringify(d.data())); });
        Object.keys(N).forEach(k => { if (!m[k] && !N[k].sv && k !== open) { N[k].sv = 1; c.doc("n-" + k).set(JSON.parse(JSON.stringify(N[k]))).catch(() => {}); m[k] = N[k]; } });   // ghi lúc chưa kết nối: đưa lên
        Object.keys(m).forEach(k => m[k].sv = 1);
        const busy = open && box.contains(document.activeElement);
        if (open && N[open]) m[open] = busy || saveT ? N[open] : (m[open] || N[open]);   // đang gõ thì giữ bản trên màn hình
        N = m; keep();
        if (!col) { col = c; }
        if (!busy) render();
      }, () => { col = false; render(); });
    }).catch(() => { col = false; render(); });
  } else { col = false; render(); }
})();
