// Bảng "Video tuần": lên kịch bản 7 video/tuần (T2 → CN), rồi quay + edit + đăng.
// Trình bày kiểu bảng Content Planner: mỗi ngày 1 dòng, bấm tiêu đề mới xổ full script,
// 4 ô trạng thái Script / Ghi âm / Edit / Đăng; đã đăng thì gạch ngang tiêu đề.
// Lưu ở db "vteam" (doc id = <thứ Hai tuần>_<1..7>); người cùng làm thấy chung tiến độ.
(function () {
  const ROWS = 7, WD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const STEPS = [["script", "✍️", "Script"], ["rec", "🎙️", "Ghi âm"], ["edit", "✂️", "Edit"], ["post", "🚀", "Đăng"]];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const vnToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const monOf = iso => addDays(iso, -((new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7));
  const dm = iso => iso.slice(8) + "/" + iso.slice(5, 7);

  let DATA = {}, col = null, wk = monOf(vnToday()), openId = null, editId = null, linkId = null, auId = null;
  const LS = "tpl-vteam";
  try { DATA = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(DATA)); } catch (e) {} };
  const get = id => DATA[id] || { title: "", script: "", s: {} };
  function save(id, patch) {
    const d = Object.assign({}, get(id), patch, { at: new Date().toISOString() });
    d.s = Object.assign({}, d.s || {});
    DATA[id] = d; keep();
    if (col) col.doc(id).set(d).catch(() => toast("Chưa lưu được, thử lại nhé"));
  }
  let assets = null, dl = null;
  function audioHTML(d) {
    const a = d.audio;
    if (a && a.url) return '<div class="vt-au"><b>🎙️ Ghi âm</b><video src="' + esc(a.url) + '" controls playsinline preload="metadata"></video>' +
      '<div class="vt-act"><button class="pri" data-dla>⬇ Tải ghi âm</button>' + (assets ? '<label class="vt-up">🔁 Thay file<input type="file" accept="video/mp4,video/webm" hidden data-upa></label>' : "") + '</div></div>';
    return '<div class="vt-au empty"><b>🎙️ Ghi âm</b><span>Chưa có file. Gửi file ghi âm cho Claude trong chat, Claude sẽ gắn vào đây' + (assets ? ', hoặc up file video (mp4) tại đây' : "") + '.</span>' +
      (assets ? '<label class="vt-up">⬆ Up file mp4<input type="file" accept="video/mp4,video/webm" hidden data-upa></label>' : "") + '</div>';
  }
  function toast(s) { const t = document.createElement("div"); t.className = "nt-toast"; t.textContent = s; document.body.appendChild(t); setTimeout(() => t.remove(), 2000); }

  const st = document.createElement("style");
  st.textContent = `
  .vt { background: #fff; border: 2px solid #f9d2b2; border-radius: 20px; overflow: hidden; color: #2e2a22; box-shadow: 0 8px 22px rgba(232,116,47,.12); }
  .vt-top { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: linear-gradient(135deg, #fff4e8, #fff8e1 60%, #eef6ff); }
  .vt-top img { width: 40px; height: 40px; flex: none; }
  .vt-top h2 { font-size: 19px; color: #2e2a22; line-height: 1.15; }
  .vt-top p { margin: 1px 0 0; font-size: 12.5px; color: #6f6458; font-weight: 600; }
  .vt-nav { margin-left: auto; display: flex; align-items: center; gap: 4px; flex: none; }
  .vt-nav button { font: inherit; font-weight: 900; width: 30px; height: 30px; border: 1.5px solid #f9d2b2; background: #fff; color: #d0621f; border-radius: 50%; cursor: pointer; }
  .vt-wk { padding: 7px 14px; background: #fff6ec; border-top: 1px solid #fde5d3; font-size: 13.5px; font-weight: 700; color: #a8501a; }
  .vt-wk b { color: #2e2a22; }
  .vt-new { padding: 6px 14px; background: #eafaf2; border-top: 1px solid #c9eedb; font-size: 12.5px; font-weight: 600; color: #157a47; }
  .vt-tb { width: 100%; border-collapse: collapse; font-size: 14px; }
  .vt-tb th { background: #e8742f; color: #fff; font-size: 12px; font-weight: 800; padding: 7px 4px; text-align: center; letter-spacing: .02em; white-space: nowrap; }
  .vt-tb th.vt-tl { text-align: left; padding-left: 10px; }
  .vt-tb td { border-bottom: 1px solid #f6e3eb; padding: 0; vertical-align: middle; }
  .vt-tb tr.r:nth-child(4n+1) td { background: #fff8ef; }
  .vt-d { width: 50px; text-align: center; line-height: 1.15; padding: 8px 2px !important; }
  .vt-d b { display: block; font-size: 13px; color: #d0621f; } .vt-d span { font-size: 11.5px; color: #8f8577; font-weight: 600; }
  tr.today .vt-d { background: #fde5d3 !important; }
  .vt-t { font: inherit; text-align: left; width: 100%; background: none; border: 0; padding: 9px 6px 9px 10px; cursor: pointer; color: #2e2a22; font-weight: 700; display: flex; align-items: center; gap: 6px; }
  .vt-t i { font-style: normal; flex: none; font-size: 10px; color: #d0621f; transition: transform .2s; }
  tr.open .vt-t i { transform: rotate(90deg); }
  .vt-t .ph { color: #bfb2a0; font-weight: 600; font-style: italic; }
  tr.posted .vt-t span { text-decoration: line-through; text-decoration-thickness: 2px; text-decoration-color: #e8742f; color: #a59fb5; }
  .vt-lk { display: flex; align-items: center; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
  .vt-lk input { flex: 1; min-width: 160px; font: inherit; font-size: 13.5px; border: 1.5px solid #f9d2b2; border-radius: 99px; padding: 6px 12px; background: #fff; color: #2e2a22; }
  .vt-lk button, .vt-lk a { font: inherit; font-size: 12.5px; font-weight: 700; border-radius: 99px; padding: 5px 12px; cursor: pointer; border: 1.5px solid #2b2219; background: #2b2219; color: #fff; text-decoration: none; }
  .vt-lk a.go { background: #fff; color: #2b2219; }
  .vt-k.vt-au-btn { background: #ffc21a; border: 1.5px solid #ffc21a; color: #5a3d00; font-size: 11px; box-shadow: 0 2px 6px rgba(255,170,0,.35); }
  .vt-k.vt-au-btn.cur { outline: 2px solid #e8742f; outline-offset: 2px; }
  .vt-x .vt-au { margin-top: 0; }
  .vt-k.vt-lb { color: #bfb2a0; font-size: 11px; }
  .vt-k.vt-lb.has { border: 1.5px solid #2b2219; background: #2b2219; color: #fff; box-shadow: -2px 0 0 #25f4ee, 2px 0 0 #fe2c55; }
  .vt-k.vt-lb.cur { outline: 2px solid #e8742f; outline-offset: 2px; }
  .vt-pl { display: flex; gap: 2px 4px; align-items: center; flex-wrap: wrap; padding: 0 6px 8px 26px; margin-top: -6px; font-size: 11.5px; }
  .vt-pl i { font-style: normal; font-weight: 700; white-space: nowrap; } .vt-pl span { color: #c9c1d6; }
  .vt-c { width: 40px; text-align: center; }
  .vt-k { width: 26px; height: 26px; border-radius: 50%; border: 1.5px dashed #d9cfe3; background: #fff; cursor: pointer; font-size: 12px; font-weight: 900; color: transparent; display: inline-grid; place-items: center; padding: 0; }
  .vt-k.on { border-style: solid; color: #fff; }
  .vt-k.on[data-st="script"] { background: #f39a5f; border-color: #f39a5f; }
  .vt-k.on[data-st="rec"] { background: #ffa94d; border-color: #ffa94d; }
  .vt-k.on[data-st="edit"] { background: #9b7bff; border-color: #9b7bff; }
  .vt-k.on[data-st="post"] { background: #2bb673; border-color: #2bb673; }
  .vt-x td { background: #fffbf5 !important; padding: 0 10px 12px 60px; }
  .vt-sc { white-space: pre-wrap; font: inherit; font-size: 14px; line-height: 1.6; margin: 0; background: #fff; border: 1.5px solid #fde5d3; border-radius: 12px; padding: 10px 12px; color: #2e2a22; }
  .vt-ed { display: flex; flex-direction: column; gap: 6px; }
  .vt-ed input, .vt-ed textarea { font: inherit; font-size: 14px; width: 100%; box-sizing: border-box; border: 1.5px solid #f9d2b2; border-radius: 10px; padding: 8px 10px; background: #fff; color: #2e2a22; }
  .vt-ed input { font-weight: 700; } .vt-ed textarea { min-height: 150px; line-height: 1.55; resize: vertical; }
  .vt-act { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
  .vt-act button { font: inherit; font-size: 12.5px; font-weight: 700; border-radius: 99px; padding: 5px 12px; cursor: pointer; border: 1.5px solid #f9d2b2; background: #fff; color: #a8501a; }
  .vt-act button.pri { background: #e8742f; border-color: #e8742f; color: #fff; }
  .vt-au { margin-top: 10px; background: #fff; border: 1.5px solid #fde5d3; border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
  .vt-au b { font-size: 13.5px; color: #a8501a; }
  .vt-au video { width: 100%; max-width: 420px; max-height: 240px; border-radius: 10px; background: #fff4e8; }
  .vt-au.empty span { font-size: 13px; color: #6f6458; }
  .vt-up { align-self: flex-start; font-size: 12.5px; font-weight: 700; border-radius: 99px; padding: 5px 12px; cursor: pointer; border: 1.5px solid #f9d2b2; background: #fff; color: #a8501a; }
  .vt-sum { display: flex; gap: 6px; padding: 10px; background: #fff6ec; }
  .vt-sum div { flex: 1; min-width: 0; border-radius: 12px; padding: 6px 8px; text-align: center; font-size: 12px; font-weight: 700; }
  .vt-sum b { display: block; font-size: 18px; font-family: var(--display, inherit); }
  .vt-s1 { background: #e8742f; color: #fff; } .vt-s2 { background: #fde5d3; color: #a8501a; } .vt-s3 { background: #dcf7e8; color: #157a47; } .vt-s4 { background: #fff1c7; color: #7a5a00; }
  @media (max-width: 480px) { .vt-top p { display: none; } .vt-c { width: 30px; } .vt-k { width: 23px; height: 23px; } .vt-d { width: 40px; } .vt-x td { padding-left: 10px; } .vt-tb th { font-size: 10.5px; padding: 6px 1px; white-space: nowrap; } .vt-sum div { padding: 6px 2px; font-size: 11px; } .vt-sum b { font-size: 16px; } }`;
  document.head.appendChild(st);

  const el = document.createElement("section");
  el.className = "vt";
  window.VTEAM = el;

  const pilTag = i => { const w = window.PILLAR_WEEK && window.PILLAR_WEEK[i - 1]; return w ? '<div class="vt-pl" title="Trụ cột nội dung hôm nay">' + w.map(p => '<i style="color:' + p.d + '">' + p.ic + " " + esc(p.sh) + '</i>').join('<span>·</span>') + '</div>' : ""; };
  function rowHTML(i) {
    const id = wk + "_" + i, d = get(id), s = d.s || {}, date = addDays(wk, i - 1);
    const open = openId === id, ed = editId === id;
    let h = '<tr class="r' + (s.post ? " posted" : "") + (open ? " open" : "") + (date === vnToday() ? " today" : "") + '" data-id="' + id + '">' +
      '<td class="vt-d"><b>' + WD[i - 1] + '</b><span>' + dm(date) + '</span></td>' +
      '<td><button class="vt-t" data-op><i>▶</i>' + (d.title ? '<span>' + esc(d.title) + '</span>' : '<span class="ph">＋ Kịch bản</span>') + '</button>' + pilTag(i) + '</td>' +
      STEPS.map(([k, , lb]) => k === "rec" && d.audio && d.audio.url
        ? '<td class="vt-c"><button class="vt-k on vt-au-btn' + (auId === id ? " cur" : "") + '" data-au title="Nghe / tải ghi âm" aria-label="Nghe ghi âm">▶</button></td>'
        : '<td class="vt-c"><button class="vt-k' + (s[k] ? " on" : "") + '" data-st="' + k + '" title="' + lb + '" aria-label="' + lb + '">✓</button></td>').join("") +
      '<td class="vt-c"><button class="vt-k vt-lb' + (d.link ? " has" : "") + (linkId === id ? " cur" : "") + '" data-lo title="Link video" aria-label="Link video">' + (d.link ? "▶" : "🔗") + '</button></td></tr>';
    h += '<tr class="vt-x"' + (open ? "" : " hidden") + ' data-id="' + id + '"><td colspan="7">' + (ed
      ? '<div class="vt-ed"><input data-ti value="' + esc(d.title) + '" placeholder="Tiêu đề video" maxlength="120"><textarea data-tx placeholder="Full kịch bản: lời thoại, cảnh quay, chữ trên màn hình…">' + esc(d.script) + '</textarea>' +
        '<div class="vt-act"><button class="pri" data-sv>💾 Lưu</button><button data-cc>Huỷ</button></div></div>'
      : '<pre class="vt-sc">' + (d.script ? esc(d.script) : '<span style="color:#bfb2a0">Chưa có kịch bản.</span>') + '</pre>' +
        '<div class="vt-act"><button data-ed>✏️ Sửa</button>' + (d.script ? '<button data-cp>📋 Copy script</button>' : "") + '</div>' + (d.audio && d.audio.url ? "" : audioHTML(d))) +
      '</td></tr>';
    if (auId === id && d.audio && d.audio.url) h += '<tr class="vt-x" data-id="' + id + '"><td colspan="7">' + audioHTML(d) + '</td></tr>';
    if (linkId === id) h += '<tr class="vt-x" data-id="' + id + '"><td colspan="7"><div class="vt-lk">' +
      (d.link ? '<a class="go" href="' + esc(d.link) + '" target="_blank" rel="noopener">▶ Xem video</a>' : "") +
      '<input data-lk type="url" inputmode="url" value="' + esc(d.link || "") + '" placeholder="Dán link TikTok sau khi đăng…"><button data-lks>Lưu link</button></div></td></tr>';
    return h;
  }
  function render() {
    let posted = 0, ready = 0;
    for (let i = 1; i <= ROWS; i++) { const s = get(wk + "_" + i).s || {}; if (s.post) posted++; if (s.script) ready++; }
    const cur = monOf(vnToday());
    let lastI = 0, lastAt = "";
    for (let i = 1; i <= ROWS; i++) { const d = DATA[wk + "_" + i]; if (d && d.at && d.at > lastAt) { lastAt = d.at; lastI = i; } }
    const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? "vừa xong" : m < 60 ? m + " phút trước" : m < 1440 ? Math.round(m / 60) + " giờ trước" : new Date(t).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }); };
    const lastD = lastI ? DATA[wk + "_" + lastI] : null;
    el.innerHTML = '<div class="vt-top"><img src="assets/ui/video_camera.svg" alt=""><div><h2>Video tuần 🎬</h2><p>Soạn kịch bản · quay, edit, đăng</p></div>' +
      '<div class="vt-nav"><button data-wk="-7" aria-label="Tuần trước">‹</button><button data-wk="7" aria-label="Tuần sau">›</button></div></div>' +
      '<div class="vt-wk">' + (wk === cur ? "Tuần này · " : "") + 'Thứ 2 <b>' + dm(wk) + '</b> → Chủ nhật <b>' + dm(addDays(wk, 6)) + '</b></div>' +
      (lastD ? '<div class="vt-new">🔔 Cập nhật mới nhất: <b>' + WD[lastI - 1] + (lastD.title ? " · " + esc(lastD.title.length > 34 ? lastD.title.slice(0, 32) + "…" : lastD.title) : "") + '</b>' + (lastD.last ? " · " + esc(lastD.last) : "") + ' · ' + ago(lastAt) + '</div>' : "") +
      '<table class="vt-tb"><thead><tr><th>Ngày</th><th class="vt-tl">Kịch bản</th>' + STEPS.map(([, ic, lb]) => '<th title="' + lb + '">' + ic + '<br>' + lb + '</th>').join("") + '<th title="Link video">🔗<br>Link</th></tr></thead><tbody>' +
      Array.from({ length: ROWS }, (_, k) => rowHTML(k + 1)).join("") + '</tbody></table>' +
      '<div class="vt-sum"><div class="vt-s1"><b>' + ROWS + '</b>Video tuần</div><div class="vt-s2"><b>' + ready + '</b>Có script</div><div class="vt-s3"><b>' + posted + '</b>Đã đăng</div><div class="vt-s4"><b>' + (ROWS - posted) + '</b>Còn lại</div></div>';
  }
  function copy(text, btn) {
    const ok = () => { const o = btn.textContent; btn.textContent = "✓ Đã copy"; setTimeout(() => { btn.textContent = o; }, 1500); };
    const fb = () => { const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); };
    try { navigator.clipboard.writeText(text).then(ok, fb); } catch (e) { fb(); }
  }
  el.addEventListener("click", e => {
    const w = e.target.closest("[data-wk]");
    if (w) { wk = addDays(wk, +w.dataset.wk); openId = editId = linkId = auId = null; render(); return; }
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    const id = tr.dataset.id;
    if (e.target.closest("[data-au]")) { auId = auId === id ? null : id; render(); return; }
    const b = e.target.closest("[data-st]");
    if (b) {
      const k = b.dataset.st, s = Object.assign({}, get(id).s || {}); s[k] = !s[k];
      save(id, { s, last: (s[k] ? "" : "bỏ ") + STEPS.find(x => x[0] === k)[2] }); render();
      if (k === "post" && s[k]) toast("Đã đăng rồi nè 🎉");
      return;
    }
    if (e.target.closest("[data-op]")) { openId = openId === id ? null : id; const d0 = get(id); editId = openId && !d0.title && !d0.script ? id : null; render(); const f = el.querySelector("[data-ti]"); if (f && !f.value) f.focus(); return; }
    if (e.target.closest("[data-ed]")) { editId = id; render(); return; }
    if (e.target.closest("[data-cc]")) { editId = null; if (!get(id).title && !get(id).script) openId = null; render(); return; }
    if (e.target.closest("[data-cp]")) { const d = get(id); copy((d.title ? d.title + "\n\n" : "") + d.script, e.target.closest("[data-cp]")); return; }
    if (e.target.closest("[data-lo]")) { linkId = linkId === id ? null : id; render(); const f = el.querySelector("[data-lk]"); if (f && !f.value) f.focus(); return; }
    if (e.target.closest("[data-lks]")) {
      let v = tr.querySelector("[data-lk]").value.trim();
      if (v && !/^https?:\/\//i.test(v)) v = "https://" + v;
      if (v && !/^https:\/\/([a-z0-9-]+\.)*(tiktok\.com|facebook\.com|fb\.watch|instagram\.com|youtube\.com|youtu\.be)\//i.test(v)) { toast("Link chưa đúng, dán link TikTok nha"); return; }
      save(id, { link: v, last: v ? "gắn link TikTok" : "bỏ link" }); if (v) linkId = null; render(); toast(v ? "Đã gắn link 🔗" : "Đã bỏ link");
      return;
    }
    if (e.target.closest("[data-dla]")) {
      const a = get(id).audio, b = e.target.closest("[data-dla]"), nm = "ghi-am-" + id.replace("_", "-") + ".mp4";
      if (!dl) { const x = document.createElement("a"); x.href = a.url; x.download = nm; document.body.appendChild(x); x.click(); x.remove(); return; }
      b.disabled = true; b.textContent = "Đang tải…";
      fetch(a.url).then(r => r.blob()).then(bl => dl.save({ filename: nm, data: bl })).then(() => { b.textContent = "✓ Đã tải"; }, () => { b.textContent = "⬇ Tải ghi âm"; }).finally(() => { b.disabled = false; });
      return;
    }
    if (e.target.closest("[data-sv]")) {
      const t = tr.querySelector("[data-ti]").value.trim(), x = tr.querySelector("[data-tx]").value;
      save(id, { title: t, script: x, last: "sửa kịch bản" }); editId = null; render(); toast("Đã lưu kịch bản 📝");
    }
  });
  el.addEventListener("change", async e => {
    const inp = e.target.closest("[data-upa]"); if (!inp || !assets || !inp.files[0]) return;
    const id = inp.closest("tr[data-id]").dataset.id, f = inp.files[0];
    toast("Đang tải file lên…");
    try { const r = await assets.upload(f); save(id, { audio: { id: r.id, url: r.url, name: f.name }, last: "up ghi âm" }); render(); toast("Đã gắn file ghi âm 🎙️"); }
    catch (err) { toast(err && err.code === "too_large" ? "File quá nặng (tối đa 20MB)" : "Chưa up được, gửi file cho Claude trong chat nha"); }
  });
  render();
  setInterval(() => { if (!editId) render(); }, 60000);   // cập nhật chữ "x phút trước"

  if (window.claude && window.claude.use) {
    window.claude.use("assets").then(a => { assets = a; if (!editId) render(); }).catch(() => {});
    window.claude.use("downloads").then(d => { dl = d; }).catch(() => {});
    window.claude.use("db").then(db => {
      if (!db) return;
      const c = db.collection("vteam");
      c.onSnapshot(qs => {
        const m = {}; qs.docs.forEach(d => { if (d.exists) m[d.id] = d.data(); });
        col = c; DATA = m; keep();
        // Bài mẫu: lần đầu dùng (kho trống) thì thêm 1 ý tưởng video vào Thứ 2 tuần này để bạn xem cách điền. Xóa hoặc sửa thoải mái.
        let seeded = false; try { seeded = !!localStorage.getItem("tpl-vteam-seeded"); } catch (e) {}
        if (!qs.docs.length && !seeded) { try { localStorage.setItem("tpl-vteam-seeded", "1"); } catch (e) {}
          save(monOf(vnToday()) + "_1", { title: "(Mẫu) 3 lỗi ngữ pháp học sinh hay mất điểm trong bài kiểm tra", script: "[Giây 0-3] Nhìn camera: \"Bài kiểm tra này mất điểm oan vì 3 lỗi nhỏ xíu nè!\"\n[Lỗi 1] Quên thêm -s cho động từ ngôi thứ ba: She go → She goes\n[Lỗi 2] Nhầm since / for: since 3 years → for 3 years\n[Lỗi 3] Dùng sai thì: I have seen him yesterday → I saw him yesterday\n[Kết] \"Lưu lại trước giờ kiểm tra nha. Lớp ôn thi cuối kỳ của cô đang nhận học sinh, inbox cô nha!\"\nChữ trên màn hình: 3 LỖI MẤT ĐIỂM OAN", s: { script: true } }); }
        const a = document.activeElement;
        if (!editId && !(a && a.matches && a.matches("[data-lk]"))) render();   // đang gõ thì không vẽ lại, tránh mất chữ
      }, () => {});
    }).catch(() => {});
  }
})();
