// To-do List · Ống Heo: kế hoạch cá nhân.
// Lên việc mỗi ngày, làm được việc nào bỏ ống heo việc đó, cuối tuần tự thưởng.
// Lưu riêng từng người trong db: data/users/<id>/todo (người khác mở trang không thấy). Chưa kết nối thì giữ tạm trong máy.
(function () {
  const box = document.getElementById("v-todo"); if (!box) return;
  const DEF = [["📝", "Soạn 1 bài đăng", 10000, 5000], ["🧠", "Soạn 1 đề kiểm tra", 10000, 3000], ["🎬", "Quay 1 video ngắn", 10000, 5000], ["✅", "Chấm bài xong trong ngày", 15000, 5000], ["📖", "Đọc sách 10 phút", 8000, 2000], ["🏃", "Tập thể dục 20 phút", 15000, 0], ["😴", "Ngủ trước 23h", 5000, 0], ["📵", "Không lướt TikTok khi làm việc", 5000, 0]];
  const REWARDS = [["🧋", "Trà sữa", 35000], ["🍿", "Xem phim", 90000], ["🍢", "Ăn vặt", 20000], ["📚", "Sách mới", 49000], ["💆", "Đi spa / gội đầu", 80000], ["🛍️", "Đi chơi cuối tuần", 100000]];
  const LS = "tpl-myplan";
  // danh sách món tự thưởng: tự thêm / xóa, lưu trong Z.rw; chưa có thì dùng danh sách mặc định
  const RW = () => (Z.rw = Z.rw || REWARDS.map(([ic, n, v]) => ({ ic, n, v })));
  let Z = null, ref = null, ready = false, tab = "today", day = null, per = "week", saveT = 0, res = null;
  // nhật ký cuối ngày: reflection + 3 điều biết ơn + nhật ký tự do. Mỗi ngày 1 tài liệu riêng "j-YYYY-MM-DD" cạnh "todo"
  let J = {}, jcol = null, jd = null, jOpen = null;   // J: các ngày đã viết; jd: bản đang gõ (giữ chữ khi trang vẽ lại); jOpen: ngày đang mở xem trong tab Nhật ký
  const MOODS = [["🥰", "Rất vui"], ["😊", "Vui"], ["😌", "Bình yên"], ["😐", "Bình thường"], ["😔", "Hơi buồn"], ["😫", "Mệt"]];
  try { J = JSON.parse(localStorage.getItem(LS + "-j") || "{}") || {}; } catch (e) {}
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fresh = () => ({ lib: DEF.map(([ic, n, p, m]) => ({ ic, n, p, m })), plan: {}, spent: [], first: true });
  try { Z = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  if (!Z || !Z.lib) Z = fresh();

  // ---- ngày giờ ----
  const dkey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dAdd = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const today = () => dkey(new Date());
  const dLabel = k => { if (k === today()) return "Hôm nay"; if (k === dkey(dAdd(new Date(), 1))) return "Ngày mai"; if (k === dkey(dAdd(new Date(), -1))) return "Hôm qua"; const d = new Date(k + "T00:00"); return ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1); };
  // ---- tiền ----
  const val = it => it.st === 1 ? it.p : it.st === -1 ? -it.m : 0;
  const fund = () => Object.values(Z.plan).flat().reduce((a, it) => a + val(it), 0) - Z.spent.reduce((a, s) => a + s.v, 0);
  const vk = v => (v < 0 ? "-" : v > 0 ? "+" : "") + Math.abs(v).toLocaleString("vi-VN") + "đ";
  const vf = v => (v < 0 ? "-" : "") + Math.abs(v).toLocaleString("vi-VN") + "đ";
  const k1 = v => (v / 1000).toLocaleString("vi-VN") + "k";

  function save() {
    try { localStorage.setItem(LS, JSON.stringify(Z)); } catch (e) {}
    if (!ref) return;
    clearTimeout(saveT); saveT = setTimeout(() => { ref.set(JSON.parse(JSON.stringify(Z))).catch(() => toast("Chưa lưu được to-do, thử lại nhé")); }, 400);
  }
  function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }

  function range(p) {
    const t = new Date(); let a, b;
    if (p === "month") { a = new Date(t.getFullYear(), t.getMonth(), 1); b = new Date(t.getFullYear(), t.getMonth() + 1, 0); }
    else { a = dAdd(t, -((t.getDay() + 6) % 7)); b = dAdd(a, 6); }
    const ks = []; for (let d = new Date(a); d <= b; d = dAdd(d, 1)) ks.push(dkey(d)); return ks;
  }
  function stats(p) {
    const ks = range(p); const done = [], miss = []; let net = 0;
    ks.forEach(k => (Z.plan[k] || []).forEach(it => { if (it.st === 1) done.push(it); else if (it.st === -1) miss.push(it); net += val(it); }));
    const cnt = {}, mc = {}; done.forEach(it => cnt[it.ic + " " + it.n] = (cnt[it.ic + " " + it.n] || 0) + 1); miss.forEach(it => mc[it.ic + " " + it.n] = (mc[it.ic + " " + it.n] || 0) + 1);
    let streak = 0; for (let i = 0; i < 90; i++) { const l = Z.plan[dkey(dAdd(new Date(), -i))]; if (l && l.some(it => it.st === 1)) streak++; else if (i > 0) break; }
    return { ks, done, miss, net, cnt, mc, streak, ratio: done.length + miss.length ? done.length / (done.length + miss.length) : 0 };
  }
  function msg(w, p) {
    const P = p === "month" ? "tháng" : "tuần", Pc = P[0].toUpperCase() + P.slice(1);
    if (!w.done.length && !w.miss.length) return ["🐭", "Chưa có việc nào được check trong " + P + " này. Lên to-do cho ngày mai thử 3 việc nhỏ nha, bắt đầu nhỏ thôi là được."];
    if (w.ratio >= .8) return ["🐸", Pc + " này cô cháy quá trời 🔥 " + w.done.length + " việc xong, ống heo " + vk(w.net) + ". Xứng đáng được thưởng, đừng ngại nha!"];
    if (w.ratio >= .5) return ["🦫", "Cô đã làm được " + w.done.length + " việc, nhiều hơn cô nghĩ đó. Mấy việc bỏ lỡ cứ để " + P + " sau, mình không vội."];
    if (w.ratio >= .25) return ["🐧", "Nửa ly nước vẫn là có nước 💧 " + w.done.length + " việc xong là " + w.done.length + " lần thắng sự lười. " + Pc + " sau thêm 1 việc là level up."];
    return ["🐱", Pc + " này hơi mệt ha. Nhưng cô vẫn quay lại đây ghi chép, nghĩa là chưa bỏ cuộc. Nghỉ chút, rồi mình đi tiếp 🫶"];
  }
  const row = (it, i, check) => {
    const st = it.st || 0;
    return '<div class="mp-row ' + (st === 1 ? "ok" : st === -1 ? "no" : "") + '"><span class="mp-ic">' + esc(it.ic) + '</span><b>' + esc(it.n) + '</b>' +
      (check ? '<button class="mp-b ok" data-c="' + i + '" data-v="1">✓ Làm được <small>+' + k1(it.p) + '</small></button><button class="mp-b no" data-c="' + i + '" data-v="-1">✗ Chưa xong <small>' + (it.m ? "-" + k1(it.m) : "0đ") + '</small></button>'
        : '<small class="mp-amt">+' + k1(it.p) + ' / ' + (it.m ? "-" + k1(it.m) : "0đ") + '</small>') +
      '<button class="mp-x" data-rm="' + i + '" aria-label="Bỏ việc này">✕</button></div>';
  };
  const PIG = '<svg viewBox="0 0 200 160" aria-hidden="true"><ellipse cx="100" cy="150" rx="60" ry="6" fill="rgba(0,0,0,.12)"/><ellipse cx="100" cy="92" rx="72" ry="54" fill="#ffb3c8"/><ellipse cx="80" cy="70" rx="34" ry="20" fill="#fff" opacity=".35"/><path d="M62 46 L56 22 L82 40Z" fill="#f6b483"/><path d="M138 46 L144 22 L118 40Z" fill="#f6b483"/><rect x="84" y="36" width="32" height="6" rx="3" fill="#c0612a"/><ellipse cx="38" cy="96" rx="18" ry="14" fill="#f6b483"/><ellipse cx="33" cy="96" rx="3" ry="4" fill="#c0612a"/><ellipse cx="43" cy="96" rx="3" ry="4" fill="#c0612a"/><circle cx="64" cy="76" r="6" fill="#1f1a22"/><circle cx="66" cy="74" r="2" fill="#fff"/><ellipse cx="78" cy="98" rx="8" ry="4" fill="#f39a5f" opacity=".5"/><rect x="62" y="136" width="16" height="16" rx="6" fill="#f6b483"/><rect x="122" y="136" width="16" height="16" rx="6" fill="#f6b483"/><path d="M172 84 q12 -4 8 8 q-4 8 6 6" stroke="#f6b483" stroke-width="4" fill="none"/></svg>';

  // bỏ phần gợi ý + tab Mẫu việc . Trang trí vườn xanh (hoa lá cây cỏ xanh tươi cho thư giãn)
  const LEAF = (x, y, r, c) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ')" d="M0 0 C 8 -14, 26 -14, 34 0 C 26 14, 8 14, 0 0Z" fill="' + c + '"/><path transform="translate(' + x + ' ' + y + ') rotate(' + r + ')" d="M2 0 H30" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.6"/>';
  const DAISY = (x, y, s, c) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + [0, 60, 120, 180, 240, 300].map(a => '<ellipse rx="5" ry="10" cy="-10" transform="rotate(' + a + ')" fill="' + c + '"/>').join("") + '<circle r="5.5" fill="#ffd166"/></g>';
  const STEM = (x, y, h) => '<path d="M' + x + ' ' + y + ' q -4 ' + (-h / 2) + ' 0 ' + (-h) + '" stroke="#4caf7a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const TULIP = (x, y, c) => STEM(x, y, 34) + '<path transform="translate(' + x + ' ' + (y - 40) + ')" d="M-9 0 Q-11 -14 -5 -18 L0 -10 L5 -18 Q11 -14 9 0 Q0 8 -9 0Z" fill="' + c + '"/>';
  const GARDEN = '<svg class="mp-garden" viewBox="0 0 400 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 70 V52 Q40 40 80 50 T160 48 T240 50 T320 46 T400 52 V70Z" fill="#b8e6c4"/><path d="M0 70 V60 Q60 52 120 60 T240 58 T400 60 V70Z" fill="#8fd4a6"/>' +
    [10, 34, 70, 118, 150, 205, 262, 300, 352, 388].map((x, i) => '<path d="M' + x + ' 62 q ' + (i % 2 ? 3 : -3) + ' -12 ' + (i % 2 ? -2 : 4) + ' -18" stroke="#4caf7a" stroke-width="2.4" fill="none" stroke-linecap="round"/>').join("") +
    TULIP(52, 58, "#ff8fb8") + TULIP(330, 58, "#ffb36b") + STEM(96, 58, 24) + DAISY(96, 30, .7, "#fff") + STEM(232, 58, 28) + DAISY(232, 26, .8, "#fde0c8") + STEM(372, 58, 20) + DAISY(372, 34, .6, "#fff") +
    LEAF(170, 50, -40, "#6cc48a") + LEAF(176, 52, 200, "#4caf7a") + LEAF(280, 52, -30, "#6cc48a") + LEAF(20, 54, -60, "#4caf7a") + '</svg>';
  const VINE = '<svg class="mp-vine" viewBox="0 0 120 60" aria-hidden="true"><path d="M2 6 Q40 4 60 22 T118 34" stroke="#4caf7a" stroke-width="2.4" fill="none"/>' + LEAF(22, 6, 20, "#6cc48a") + LEAF(44, 12, -150, "#4caf7a") + LEAF(70, 26, 30, "#8fd4a6") + LEAF(92, 30, -160, "#6cc48a") + DAISY(112, 34, .55, "#fde0c8") + '</svg>';

  function coin(v) {   // đồng xu bay vào/ra ống heo + số tiền nổi lên
    const pg = box.querySelector(".mp-pig"); if (!pg) return;
    pg.classList.remove("drop", "shake"); void pg.offsetWidth; pg.classList.add(v > 0 ? "drop" : "shake");
    const f = document.createElement("b"); f.className = "mp-float" + (v < 0 ? " neg" : ""); f.textContent = (v > 0 ? "🪙 " : "") + vk(v); pg.appendChild(f); setTimeout(() => f.remove(), 1300);
    const fb = box.querySelector("#mpFund"); if (fb) fb.textContent = vf(fund());
  }

  const jget = k => J[k] || {};
  const confirmLeave = () => { const x = jd; if (!x || !(x.good || x.better || x.diary || x.grat.some(Boolean))) return true; jsave(); return true; };   // đang viết dở mà chuyển tab: tự lưu luôn
  function jstart(k) { const e = jget(k); jd = { k, mood: e.mood || "", good: e.good || "", better: e.better || "", grat: (e.grat || ["", "", ""]).concat(["", "", ""]).slice(0, 3), diary: e.diary || "" }; }
  function jform() {
    const x = jd, ta = (f, ph, r) => '<textarea data-j="' + f + '" rows="' + r + '" placeholder="' + ph + '">' + esc(x[f]) + '</textarea>';
    return '<div class="mp-journal"><div class="mp-jh">📔 Nhật ký ' + dLabel(x.k).toLowerCase() + '</div>' +
      '<div class="mp-jq">Hôm nay cô thấy thế nào?</div><div class="mp-moods">' + MOODS.map(([e, n]) => '<button data-mood="' + e + '" class="' + (x.mood === e ? "on" : "") + '" title="' + n + '"><span>' + e + '</span><small>' + n + '</small></button>').join("") + '</div>' +
      '<div class="mp-jq">🌿 Reflection</div>' + ta("good", "Hôm nay mình làm tốt điều gì? Điều gì khiến mình tự hào?", 2) + ta("better", "Điều gì mai muốn làm khác đi một chút?", 2) +
      '<div class="mp-jq">🙏 3 điều biết ơn hôm nay</div>' + [0, 1, 2].map(i => '<input data-g="' + i + '" maxlength="120" placeholder="' + ["Ví dụ: học trò nhắn khoe điểm kiểm tra 😍", "Ví dụ: được ăn bữa trưa ngon", "Ví dụ: cả nhà khỏe mạnh"][i] + '" value="' + esc(x.grat[i]) + '">').join("") +
      '<div class="mp-jq">✍️ Nhật ký</div>' + ta("diary", "Viết gì cũng được, chỉ mình cô đọc thôi 🌙", 5) +
      '<div class="mp-tools"><button class="btn primary" data-jsave>💾 Lưu nhật ký</button><button class="btn small" data-jcancel>Để sau</button></div></div>';
  }
  function jsave() {
    const x = jd; if (!x) return;
    const e = { mood: x.mood, good: x.good.trim(), better: x.better.trim(), grat: x.grat.map(g => g.trim()), diary: x.diary.trim(), at: new Date().toISOString() };
    if (!e.mood && !e.good && !e.better && !e.diary && !e.grat.some(Boolean)) { toast("Viết vài dòng rồi lưu nha 🌙"); return; }
    J[x.k] = e; jd = null; try { localStorage.setItem(LS + "-j", JSON.stringify(J)); } catch (er) {}
    if (jcol) jcol.doc("j-" + x.k).set(e).catch(() => toast("Chưa lưu được nhật ký, thử lại nhé"));
    toast("Đã lưu nhật ký " + dLabel(x.k).toLowerCase() + " 📔");
  }
  const jview = (k, e) => '<div class="mp-jcard' + (jOpen === k ? " open" : "") + '"><button class="mp-jtop" data-jo="' + k + '"><span class="mp-jmood">' + (e.mood || "📔") + '</span><b>' + dLabel(k) + '</b><small>' + new Date(k + "T00:00").toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" }) + '</small><i>' + (jOpen === k ? "▴" : "▾") + '</i></button>' +
    (jOpen === k ? '<div class="mp-jbody">' + (e.good ? '<p><b>🌿 Làm tốt:</b> ' + esc(e.good) + '</p>' : "") + (e.better ? '<p><b>🔁 Mai làm khác:</b> ' + esc(e.better) + '</p>' : "") +
      ((e.grat || []).some(Boolean) ? '<p><b>🙏 Biết ơn:</b></p><ol>' + e.grat.filter(Boolean).map(g => '<li>' + esc(g) + '</li>').join("") + '</ol>' : "") + (e.diary ? '<p class="mp-jdiary">' + esc(e.diary) + '</p>' : "") +
      '<button class="btn small" data-jedit="' + k + '">✏️ Sửa</button></div>' : "") + '</div>';

  function render() {
    const t = today(); if (!day) day = dkey(dAdd(new Date(), 1));
    let body = "";
    if (tab === "today") {
      const l = Z.plan[t] || [], yk = dkey(dAdd(new Date(), -1)), yOpen = (Z.plan[yk] || []).filter(it => !it.st).length, sum = l.reduce((a, it) => a + val(it), 0);
      body = '<div class="mp-date">✅ Check việc hôm nay · ' + new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" }) + '</div>' +
        (l.length ? '<div class="mp-list">' + l.map((it, i) => row(it, i, true)).join("") + '</div>' +
          '<div class="mp-sum">Hôm nay: <b class="' + (sum < 0 ? "neg" : "") + '">' + vk(sum) + '</b> · ' + l.filter(it => it.st === 1).length + '/' + l.length + ' việc xong</div>' +
          '<button class="btn primary big mp-wide" data-close>🌙 Chốt ngày & nhận lời nhắn</button>'
          : '<div class="mp-empty"><div class="mp-emo">🌱</div><p>Hôm nay chưa có to-do nào. Lên kế hoạch vài việc nhỏ thôi nha!</p><button class="btn primary" data-go="plan" data-day="' + t + '">📝 Lên to-do cho hôm nay</button></div>') +
        (yOpen ? '<p class="hint">⏰ Hôm qua còn ' + yOpen + ' việc chưa check. <button class="btn small" data-go="plan" data-day="' + yk + '">Check hôm qua</button></p>' : "");
    } else if (tab === "plan") {
      const days = Array.from({ length: 15 }, (_, i) => dkey(dAdd(new Date(), i - 1))), l = Z.plan[day] || [], can = day <= t;
      body = '<div class="mp-days">' + days.map(k => '<button data-day="' + k + '" class="' + (k === day ? "on " : "") + ((Z.plan[k] || []).length ? "has" : "") + '"><b>' + dLabel(k) + '</b><small>' + ((Z.plan[k] || []).length ? (Z.plan[k] || []).length + " việc" : "trống") + '</small></button>').join("") + '</div>' +
        '<div class="mp-card"><div class="mp-h">📋 To-do <b>' + dLabel(day).toLowerCase() + '</b><span>' + l.length + ' việc</span></div>' +
        (l.length ? '<div class="mp-list">' + l.map((it, i) => row(it, i, can)).join("") + '</div>' : '<p class="hint">Chưa có việc nào. Thêm ở ô bên dưới nhé 🌱</p>') + '</div>' +
        '<div class="mp-card"><div class="mp-h">✍️ Tự thêm việc</div><div class="mp-add"><input id="mpIc" class="ic" maxlength="2" value="⭐" aria-label="Icon"><input id="mpN" maxlength="40" placeholder="Ví dụ: Gọi phụ huynh, soạn đề kiểm tra 15 phút…"><button class="btn primary" id="mpAdd">＋ Thêm</button></div>' +
        '<div class="mp-money"><label>✓ Làm được, bỏ ống <input id="mpP" type="number" step="1000" min="0" value="5000"> đ</label><label>✗ Chưa xong, rút ra <input id="mpM" type="number" step="1000" min="0" value="0"> đ</label></div></div>' +
        '<div class="mp-tools"><button class="btn small" id="mpCopy">📋 Chép to-do hôm nay sang ngày này</button><button class="btn small" id="mpWeek">🗓️ Lặp lại cho 7 ngày tới</button></div>';
    } else if (tab === "sum") {
      const w = stats(per), [emo, m] = msg(w, per), afford = RW().filter(r => r.v <= Math.max(0, fund())).map(r => [r.ic, r.n, r.v]), top = Object.entries(w.cnt).sort((a, b) => b[1] - a[1]), miss = Object.entries(w.mc).sort((a, b) => b[1] - a[1]);
      const dn = k => (Z.plan[k] || []).reduce((a, it) => a + val(it), 0), mx = Math.max(1, ...w.ks.map(k => Math.abs(dn(k))));
      body = '<div class="mp-seg"><button class="' + (per === "week" ? "on" : "") + '" data-per="week">Tuần này</button><button class="' + (per === "month" ? "on" : "") + '" data-per="month">Tháng này</button></div>' +
        '<div class="mp-bars" style="grid-template-columns:repeat(' + w.ks.length + ',1fr)">' + w.ks.map(k => { const v = dn(k), d = new Date(k + "T00:00"); return '<div class="mp-bar"><i class="' + (v < 0 ? "neg" : "") + '" style="height:' + Math.round(Math.abs(v) / mx * 100) + '%"></i><span>' + (per === "week" ? ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()] : d.getDate()) + '</span></div>'; }).join("") + '</div>' +
        '<div class="mp-stats"><div><b>' + w.done.length + '</b><span>việc làm được</span></div><div><b>' + w.miss.length + '</b><span>việc bỏ lỡ</span></div><div><b class="' + (w.net < 0 ? "neg" : "") + '">' + vk(w.net) + '</b><span>vào ống heo</span></div><div><b>' + w.streak + '</b><span>ngày liên tiếp</span></div></div>' +
        '<div class="mp-cols"><div><b>🌟 Đã làm được</b>' + (top.map(([n, c]) => '<span>' + esc(n) + ' ×' + c + '</span>').join("") || "<span>-</span>") + '</div><div><b>🌱 Bỏ lỡ (lần sau thử lại)</b>' + (miss.map(([n, c]) => '<span>' + esc(n) + ' ×' + c + '</span>').join("") || "<span>Không bỏ lỡ việc nào 🎉</span>") + '</div></div>' +
        '<div class="mp-msg"><span class="mp-emo">' + emo + '</span><p>' + m + '</p></div>' +
        (afford.length ? '<p class="hint">🎁 Ống heo đủ cho: ' + afford.slice(0, 3).map(r => r[0] + " " + r[1]).join(", ") + '</p>' : "");
    } else if (tab === "journal") {
      const t0 = today(), ks = Object.keys(J).filter(k => J[k]).sort().reverse();
      body = (jd ? jform() : '<button class="btn primary big mp-wide" data-jnew="' + t0 + '">' + (J[t0] ? "✏️ Sửa nhật ký hôm nay" : "✍️ Viết nhật ký hôm nay") + '</button>') +
        (ks.length ? '<div class="mp-jlist">' + ks.map(k => jview(k, J[k])).join("") + '</div>' : '<p class="hint">Chưa có trang nhật ký nào. Cuối ngày bấm "🌙 Chốt ngày" là có chỗ viết reflection và 3 điều biết ơn nha 🌙</p>');
    } else if (tab === "lib") {
      body = '<p class="hint">Mẫu việc dùng để thêm nhanh vào to-do. Đặt tiền thưởng và tiền phạt vừa phải để duy trì vui vẻ.</p><div class="mp-edit">' +
        Z.lib.map((x, i) => '<div class="mp-er"><input class="ic" data-e="' + i + '" data-k="ic" value="' + esc(x.ic) + '" maxlength="2"><input data-e="' + i + '" data-k="n" value="' + esc(x.n) + '" maxlength="40"><label>+<input type="number" step="1000" min="0" data-e="' + i + '" data-k="p" value="' + x.p + '"></label><label>-<input type="number" step="1000" min="0" data-e="' + i + '" data-k="m" value="' + x.m + '"></label><button class="btn small" data-del="' + i + '" aria-label="Xoá">🗑️</button></div>').join("") +
        '</div><button class="btn small" id="mpLibAdd">＋ Thêm mẫu việc</button>';
    } else {
      body = '<p class="hint">Ống heo là tiền thật cô tự bỏ. Tự thưởng là cho phép mình tiêu khoản đó vì đã cố gắng.</p><div class="mp-rw">' +
        RW().map((r, i) => '<div class="mp-rwc"><button data-rw="' + i + '" ' + (fund() < r.v ? "disabled" : "") + '><span>' + esc(r.ic) + '</span><b>' + esc(r.n) + '</b><small>' + vf(r.v) + '</small></button><button class="mp-rwx" data-rwx="' + i + '" aria-label="Xóa món này">✕</button></div>').join("") + '</div>' +
        '<div class="mp-card"><div class="mp-h">➕ Thêm món thưởng của cô <span>bấm vào món để tự thưởng</span></div><div class="mp-add"><input id="mpRwI" class="ic" maxlength="2" value="🎁" aria-label="Icon"><input id="mpRwN" maxlength="30" placeholder="Ví dụ: Mát xa"><input id="mpRwV" class="money" type="number" step="1000" min="0" placeholder="Số tiền"><button class="btn primary" id="mpRwGo">＋ Thêm</button></div></div>' +
        (Z.spent.length ? '<div class="mp-h" style="margin-top:12px">Đã tự thưởng</div><div class="mp-hist">' + Z.spent.slice(-6).reverse().map(s => '<div>' + esc(s.t) + ' · ' + vf(s.v) + ' · ' + esc(s.d) + '</div>').join("") + '</div>' : "");
    }
    box.innerHTML = VINE + '<div class="mp-head"><div><h2>📝 Plan hàng ngày · To-do List</h2><p class="sub">Lên to-do, check mỗi ngày. Làm được việc nào, bỏ ống heo việc đó để cuối tuần tự thưởng.</p></div>' +
      '<div class="mp-pig">' + PIG + '<div class="mp-fund"><span>Trong ống heo</span><b id="mpFund">' + vf(fund()) + '</b></div></div></div>' +
      (ready ? "" : '<p class="hint mp-sync">' + (ref === false ? "Mở trang trong Claude (đã đăng nhập) để to-do đồng bộ điện thoại và máy tính. Giờ đang lưu tạm trong máy này." : "Đang tải to-do của cô…") + '</p>') +
      '<div class="mp-tabs">' + [["today", "✅ Hôm nay"], ["plan", "📝 Lên to-do"], ["sum", "📊 Tổng kết"], ["journal", "📔 Nhật ký"], ["reward", "🎁 Tự thưởng"]].map(([k, l]) => '<button data-tab="' + k + '" class="' + (tab === k ? "on" : "") + '">' + l + '</button>').join("") + '</div>' +
      '<div class="mp-body">' + body + '</div>' + (res ? '<div class="mp-res">' + res + (jd && tab === "today" ? jform() : "") + '</div>' : "") + GARDEN;
    wire();
  }

  function wire() {
    const $ = s => box.querySelector(s), $$ = s => box.querySelectorAll(s), t = today();
    $$("[data-tab]").forEach(b => b.onclick = () => { if (jd && !confirmLeave()) return; tab = b.dataset.tab; res = null; jd = null; render(); });
    $$("[data-go]").forEach(b => b.onclick = () => { tab = b.dataset.go; if (b.dataset.day) day = b.dataset.day; res = null; render(); });
    $$(".mp-days [data-day]").forEach(b => b.onclick = () => { day = b.dataset.day; render(); });
    $$("[data-per]").forEach(b => b.onclick = () => { per = b.dataset.per; render(); });
    $$("[data-c]").forEach(b => b.onclick = () => {
      const k = tab === "today" ? t : day, it = Z.plan[k][+b.dataset.c], v = +b.dataset.v, before = val(it);
      it.st = it.st === v ? 0 : v; const d = val(it) - before; save(); render(); if (d) coin(d);
    });
    $$("[data-rm]").forEach(b => b.onclick = () => { const k = tab === "today" ? t : day; Z.plan[k].splice(+b.dataset.rm, 1); save(); render(); });
    $$("[data-add]").forEach(b => b.onclick = () => { const x = Z.lib[+b.dataset.add]; (Z.plan[day] = Z.plan[day] || []).push({ ic: x.ic, n: x.n, p: x.p, m: x.m, st: 0 }); save(); render(); });
    if ($("#mpAdd")) {
      const add = () => { const n = $("#mpN").value.trim(); if (!n) { $("#mpN").focus(); return; } (Z.plan[day] = Z.plan[day] || []).push({ ic: $("#mpIc").value || "⭐", n, p: Math.max(0, +$("#mpP").value || 0), m: Math.max(0, +$("#mpM").value || 0), st: 0 }); save(); render(); const i = box.querySelector("#mpN"); if (i) i.focus(); };
      $("#mpAdd").onclick = add; $("#mpN").onkeydown = e => { if (e.key === "Enter") add(); };
    }
    if ($("#mpCopy")) $("#mpCopy").onclick = () => { const src = Z.plan[t] || []; if (!src.length) { toast("Hôm nay chưa có việc nào để chép"); return; } if (day === t) { toast("Chọn một ngày khác ở trên rồi bấm chép nha"); return; } Z.plan[day] = (Z.plan[day] || []).concat(src.map(it => ({ ic: it.ic, n: it.n, p: it.p, m: it.m, st: 0 }))); save(); render(); toast("Đã chép sang " + dLabel(day).toLowerCase()); };
    if ($("#mpWeek")) $("#mpWeek").onclick = () => { const src = Z.plan[day] || []; if (!src.length) { toast("Ngày này chưa có việc nào để lặp lại"); return; } let n = 0; for (let i = 1; i <= 7; i++) { const k = dkey(dAdd(new Date(day + "T00:00"), i)); if (!(Z.plan[k] || []).length) { Z.plan[k] = src.map(it => ({ ic: it.ic, n: it.n, p: it.p, m: it.m, st: 0 })); n++; } } save(); render(); toast(n ? "Đã lặp lại cho " + n + " ngày (ngày đã có việc thì giữ nguyên)" : "7 ngày tới đều có việc rồi"); };
    if ($("[data-close]")) $("[data-close]").onclick = () => {
      const l = Z.plan[t] || [], done = l.filter(x => x.st === 1), miss = l.filter(x => x.st === -1), open = l.filter(x => !x.st), net = l.reduce((a, x) => a + val(x), 0);
      const emo = done.length >= miss.length ? (done.length >= 3 ? "🐸" : "🦫") : "🐱";
      const m = Z.first ? "Bắt đầu là phần khó nhất, và cô vừa làm xong rồi đó ✨" : !done.length ? "Hôm nay chưa xong việc nào cũng không sao. Cô vẫn ghé đây, mai mình làm 1 việc nhỏ thôi nha 🫶" : done.length >= miss.length ? "Hôm nay cô làm được " + done.length + " việc, ống heo " + vk(net) + ". Tự hào về cô nha! 🎉" : "Cô làm được " + done.length + " việc, vẫn là có tiến bộ. Ngủ ngon, mai làm tiếp 🌙";
      Z.first = false; save(); jstart(t);
      res = '<div class="mp-emo big">' + emo + '</div><h3>Tổng kết hôm nay</h3><p class="mp-big ' + (net < 0 ? "neg" : "") + '">' + vk(net) + '</p><div class="mp-cols"><div><b>🌟 Đã làm</b>' + (done.map(x => '<span>' + esc(x.ic + " " + x.n) + '</span>').join("") || "<span>-</span>") + '</div><div><b>🌱 Chưa xong</b>' + (miss.concat(open).map(x => '<span>' + esc(x.ic + " " + x.n) + '</span>').join("") || "<span>-</span>") + '</div></div><p class="mp-quote">' + m + '</p><p class="hint">Trước khi ngủ, viết vài dòng cho ngày hôm nay nha 🌙</p>';
      render(); const r = box.querySelector(".mp-res"); if (r) r.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    $$("[data-j]").forEach(el => el.oninput = () => { if (jd) jd[el.dataset.j] = el.value; });
    $$("[data-g]").forEach(el => el.oninput = () => { if (jd) jd.grat[+el.dataset.g] = el.value; });
    $$("[data-mood]").forEach(b => b.onclick = () => { if (!jd) return; jd.mood = jd.mood === b.dataset.mood ? "" : b.dataset.mood; $$("[data-mood]").forEach(x => x.classList.toggle("on", x.dataset.mood === jd.mood)); });
    if ($("[data-jsave]")) $("[data-jsave]").onclick = () => { const wasClose = tab === "today"; const k = jd && jd.k; jsave(); if (!jd) { if (wasClose) { res = '<div class="mp-emo big">🌙</div><h3>Ngủ ngon nha cô</h3><p class="mp-quote">Nhật ký ' + dLabel(k).toLowerCase() + ' đã cất vào tab 📔 Nhật ký rồi.</p><div class="mp-tools"><button class="btn primary" data-tomorrow>📝 Lên to-do ngày mai</button><button class="btn small" data-ok>Xong</button></div>'; } else jOpen = k; render(); } };
    if ($("[data-jcancel]")) $("[data-jcancel]").onclick = () => { jd = null; if (tab === "today") res = null; render(); };
    if ($("[data-jnew]")) $("[data-jnew]").onclick = () => { jstart($("[data-jnew]").dataset.jnew); render(); const f = box.querySelector(".mp-journal"); if (f) f.scrollIntoView({ behavior: "smooth", block: "start" }); };
    $$("[data-jo]").forEach(b => b.onclick = () => { jOpen = jOpen === b.dataset.jo ? null : b.dataset.jo; render(); });
    $$("[data-jedit]").forEach(b => b.onclick = () => { jstart(b.dataset.jedit); render(); window.scrollTo({ top: box.offsetTop, behavior: "smooth" }); });
    if ($("[data-tomorrow]")) $("[data-tomorrow]").onclick = () => { tab = "plan"; day = dkey(dAdd(new Date(), 1)); res = null; render(); };
    if ($("[data-ok]")) $("[data-ok]").onclick = () => { res = null; render(); };
    $$("[data-e]").forEach(inp => inp.onchange = () => { const x = Z.lib[+inp.dataset.e], k = inp.dataset.k; x[k] = k === "p" || k === "m" ? Math.max(0, Math.round(+inp.value || 0)) : inp.value; save(); });
    $$("[data-del]").forEach(b => b.onclick = () => { Z.lib.splice(+b.dataset.del, 1); save(); render(); });
    if ($("#mpLibAdd")) $("#mpLibAdd").onclick = () => { Z.lib.push({ ic: "⭐", n: "Việc mới", p: 5000, m: 0 }); save(); render(); };
    const spend = (tt, v) => { if (fund() < v) { toast("Ống heo chưa đủ, cố thêm chút nữa nha 🐷"); return; } Z.spent.push({ t: tt, v, d: new Date().toLocaleDateString("vi-VN") }); save(); render(); coin(-v); toast("Tự thưởng: " + tt + " 🎁"); };
    $$("[data-rw]").forEach(b => b.onclick = () => { const r = RW()[+b.dataset.rw]; spend(r.ic + " " + r.n, r.v); });
    $$("[data-rwx]").forEach(b => b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Xóa?"; b.classList.add("sure"); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "✕"; b.classList.remove("sure"); } }, 3000); return; } RW().splice(+b.dataset.rwx, 1); save(); render(); });
    if ($("#mpRwGo")) $("#mpRwGo").onclick = () => { const n = $("#mpRwN").value.trim(), v = Math.max(0, Math.round(+$("#mpRwV").value || 0)); if (!n || !v) { toast("Ghi tên món và số tiền nha"); return; } RW().push({ ic: $("#mpRwI").value || "🎁", n, v }); save(); render(); toast("Đã thêm món thưởng " + n + " 🎁"); };
  }

  render();
  // nối db: tài liệu riêng của người đang xem
  if (window.claude && window.claude.use) {
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(async ([db, user]) => {
      if (!db || !user || !user.id) { ref = false; render(); return; }
      const id = await user.id(); if (!id) { ref = false; render(); return; }
      const col = db.collection("data/users/" + id), r = col.doc("todo"); jcol = col;
      col.onSnapshot(qs => {   // các trang nhật ký "j-YYYY-MM-DD"
        const m = {}; qs.docs.forEach(d => { if (d.exists && d.id.startsWith("j-")) m[d.id.slice(2)] = JSON.parse(JSON.stringify(d.data())); });
        Object.keys(J).forEach(k => { if (!m[k]) col.doc("j-" + k).set(J[k]).catch(() => {}); m[k] = m[k] || J[k]; });   // nhật ký viết lúc chưa kết nối: đưa lên
        J = m; try { localStorage.setItem(LS + "-j", JSON.stringify(J)); } catch (e) {}
        const typing = box.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName); if (!typing) render();
      }, () => {});
      let first = true;
      r.onSnapshot(s => {
        const typing = !first && box.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
        if (s.exists && s.data() && s.data().lib) { if (typing) return; Z = JSON.parse(JSON.stringify(s.data())); try { localStorage.setItem(LS, JSON.stringify(Z)); } catch (e) {} }   // data() bị khóa: chép ra bản sửa được
        else if (first) { r.set(JSON.parse(JSON.stringify(Z))).catch(() => {}); }   // lần đầu: đưa to-do đang có trong máy lên
        first = false; ref = r; ready = true; render();
      }, () => { ref = false; render(); });
    }).catch(() => { ref = false; render(); });
  } else { ref = false; render(); }
})();
