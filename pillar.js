// Thẻ "Định hướng": định vị kênh, 6 trụ cột nội dung, lịch 7 video/tuần theo trụ cột và kho ý tưởng.
// Sửa tên / tỷ lệ / ý tưởng của từng trụ cột ngay trong mảng P bên dưới (ý tưởng chi tiết nằm ở ideas.js).
(function () {
  const box = document.getElementById("v-pillar"); if (!box) return;
  const P = [
    { k: "meo", sh: "Mẹo làm bài", ic: "🧠", n: "Mẹo làm bài kiểm tra", pct: 25, c: "#fde5d3", d: "#a8501a", f: "#e87ba4", say: "Mẹo đọc hiểu, chọn đáp án, các dạng bài hay ra trong đề kiểm tra",
      ideas: ["3 bước làm bài đọc hiểu không bị sót ý", "Câu hỏi tìm ý chính: đọc câu nào trước?", "Mẹo loại trừ đáp án sai trong bài trắc nghiệm"] },
    { k: "tuvung", sh: "Từ vựng", ic: "💬", n: "Từ vựng & ngữ pháp", pct: 20, c: "#dbe9fb", d: "#1c5cab", f: "#2a78d6", say: "Từ vựng theo Unit, cấu trúc ngữ pháp hay nhầm, lỗi sai thường gặp",
      ideas: ["5 cụm từ hay gặp trong Unit đang học", "Thì hiện tại hoàn thành: dùng khi nào cho đúng?", "Lỗi sai ngữ pháp cô gặp nhiều nhất khi chấm bài"] },
    { k: "lop", sh: "Lớp học", ic: "🏫", n: "Hậu trường lớp học", pct: 20, c: "#ffe3d6", d: "#a8401a", f: "#eb6834", say: "Một buổi học, góc soạn bài, chấm bài, khoảnh khắc vui trong lớp",
      ideas: ["Một buổi học của lớp mình trông như thế nào?", "Hậu trường soạn một bài kiểm tra 15 phút", "Trò chơi ôn từ vựng cả lớp mê nhất"] },
    { k: "hocsinh", sh: "Học sinh", ic: "🎓", n: "Học sinh & điểm số", pct: 15, c: "#d4f3e7", d: "#0f6e4c", f: "#1baf7a", say: "Khoe điểm kiểm tra (xin phép, che tên), câu chuyện tiến bộ của học trò",
      ideas: ["Bạn học sinh lên [x] điểm sau một học kỳ", "Tin nhắn học trò khoe điểm làm cô vui cả ngày", "Từ sợ tiếng Anh tới thích học: chuyện của một bạn lớp 10"] },
    { k: "phuhuynh", sh: "Phụ huynh", ic: "👪", n: "Góc phụ huynh", pct: 10, c: "#fff0c7", d: "#7a5300", f: "#eda100", say: "Lời khuyên cho phụ huynh: kèm con học, chọn lớp, mùa thi",
      ideas: ["Ba mẹ không giỏi tiếng Anh vẫn giúp con học được", "Con học thêm bao nhiêu là vừa?", "Mùa thi cuối kỳ: ba mẹ nên làm gì?"] },
    { k: "coban", sh: "Cô giáo", ic: "🌷", n: "Cô giáo & cuộc sống", pct: 10, c: "#d8f0d8", d: "#006400", f: "#008300", say: "Một ngày đi dạy, thói quen, góc làm việc, chuyện nghề",
      ideas: ["Một ngày đi dạy của cô", "Trong túi xách đi dạy có gì?", "Điều cô thích nhất khi làm giáo viên"] },
  ];
  let openK = null;
  const by = k => P.find(p => p.k === k);
  // lịch 7 video/tuần theo trụ cột (T2 → CN); dùng chung với bảng Video tuần
  const WEEK = [["meo"], ["tuvung"], ["lop"], ["hocsinh"], ["meo"], ["phuhuynh", "tuvung"], ["coban", "lop"]];
  window.PILLAR_WEEK = WEEK.map(ks => ks.map(k => { const p = by(k); return { ic: p.ic, n: p.n, sh: p.sh, c: p.c, d: p.d }; }));
  const WD = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const todayIdx = () => (new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }) + "T00:00:00Z").getUTCDay() + 6) % 7;

  const st = document.createElement("style");
  st.textContent = `
  #v-pillar { gap: 14px; }
  .pl-hero { position: relative; overflow: hidden; border-radius: 22px; padding: 16px; color: #2e2a22; background: radial-gradient(circle at 90% 10%, #fde5d3 0 22%, transparent 23%), radial-gradient(circle at 6% 92%, #e3f1ff 0 20%, transparent 21%), linear-gradient(135deg, #fff4e8, #fff8e1 60%, #eef6ff); border: 2px solid #f9d2b2; }
  .pl-kick { font-size: 12px; font-weight: 800; letter-spacing: .08em; color: #d0621f; text-transform: uppercase; }
  .pl-name { font-family: var(--display); font-size: 30px; font-weight: 700; line-height: 1.1; margin: 4px 0 6px; }
  .pl-pos { font-size: 16px; font-weight: 700; line-height: 1.45; margin: 0; }
  .pl-sub { font-size: 14px; color: #4f463a; margin: 8px 0 0; line-height: 1.5; }
  .pl-feel { margin-top: 12px; background: #fff; border-radius: 14px; padding: 10px 12px; font-size: 14.5px; font-weight: 700; color: #a8501a; border: 1.5px dashed #f9d2b2; }
  .pl-sec { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 14px; }
  .pl-sec h3 { font-family: var(--display); font-size: 18px; margin: 0 0 10px; }
  .pl-traits { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .pl-traits li { font-size: 14px; line-height: 1.45; padding-left: 26px; position: relative; }
  .pl-traits li::before { content: "✦"; position: absolute; left: 6px; color: #e8742f; }
  .pl-note { margin-top: 10px; background: #fff8e1; color: #3d2f00; border-radius: 12px; padding: 9px 12px; font-size: 13.5px; line-height: 1.5; }
  .pl-pie { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; justify-content: center; }
  .pl-svg { position: relative; width: 210px; height: 210px; flex: none; }
  .pl-svg svg { width: 100%; height: 100%; display: block; }
  .pl-svg path { cursor: pointer; transition: opacity .15s; }
  .pl-mid { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; pointer-events: none; padding: 0 58px; }
  .pl-mid b { font-family: var(--display); font-size: 30px; line-height: 1; color: var(--ink); }
  .pl-mid span { font-size: 11.5px; font-weight: 700; color: var(--muted); line-height: 1.25; margin-top: 3px; }
  .pl-lg { flex: 1; min-width: 240px; max-width: 520px; display: flex; flex-direction: column; gap: 4px; }
  .pl-li { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border-radius: 12px; cursor: default; transition: opacity .15s; }
  .pl-li.on { background: #fff4e8; outline: 1.5px solid #f9d2b2; }
  .pl-li > i { width: 14px; height: 14px; border-radius: 4px; flex: none; }
  .pl-ln { flex: 1; font-size: 14px; font-weight: 700; display: flex; flex-direction: column; line-height: 1.3; }
  .pl-ln small { font-size: 12px; font-weight: 600; color: var(--muted); } .pl-ln small b { color: #d0621f; }
  .pl-lp { font-family: var(--display); font-size: 18px; }
  .pl-pie .dim { opacity: .3; }
  .pl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
  .pl-card { border-radius: 16px; padding: 12px; background: #fff; border: 1.5px solid var(--c); display: flex; flex-direction: column; gap: 6px; color: #2e2a22; }
  .pl-top { display: flex; align-items: center; gap: 8px; }
  .pl-ic { width: 36px; height: 36px; border-radius: 12px; background: var(--c); display: grid; place-items: center; font-size: 19px; flex: none; }
  .pl-top b { font-size: 15.5px; flex: 1; line-height: 1.25; }
  .pl-pct { font-weight: 900; font-size: 15px; color: var(--d); }
  .pl-bar { height: 7px; border-radius: 99px; background: #f3eef7; overflow: hidden; } .pl-bar i { display: block; height: 100%; background: var(--d); border-radius: 99px; }
  .pl-say { font-size: 13.5px; color: #6b5d4f; margin: 0; }
  .pl-card details summary { cursor: pointer; font-size: 13px; font-weight: 700; color: var(--d); list-style: none; }
  .pl-card details summary::-webkit-details-marker { display: none; }
  .pl-card details summary::before { content: "▸ "; } .pl-card details[open] summary::before { content: "▾ "; }
  .pl-card ol { margin: 6px 0 0; padding-left: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; line-height: 1.4; }
  .pl-card ol li::marker { color: var(--d); font-weight: 800; }
  .pl-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; } .pl-h h3 { margin: 0; flex: 1; }
  .pl-docbtn { font-size: 13px; font-weight: 800; text-decoration: none; color: #fff; background: #e8742f; border-radius: 99px; padding: 6px 14px; }
  .pl-doc { align-self: flex-start; font: inherit; font-size: 13px; font-weight: 700; color: var(--d); background: var(--c); border: 1.5px solid transparent; border-radius: 99px; padding: 4px 12px; cursor: pointer; }
  .pl-doc.on { border-color: var(--d); }
  .pl-panel { margin-top: 12px; border-radius: 18px; padding: 14px; background: linear-gradient(180deg, var(--c), #fff 120px); border: 2px solid var(--f); color: #2e2a22; scroll-margin-top: 90px; }
  .pl-ph { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .pl-ph b { font-size: 17px; flex: 1; min-width: 160px; }
  .pl-ph a { font-size: 12.5px; font-weight: 800; text-decoration: none; color: #fff; background: var(--d); border-radius: 99px; padding: 5px 12px; }
  .pl-ph button { font: inherit; font-weight: 900; width: 30px; height: 30px; border-radius: 50%; border: 1.5px solid var(--d); background: #fff; color: var(--d); cursor: pointer; }
  .pl-tip { font-size: 12px; color: #6f6458; margin: 6px 0 10px; }
  .pl-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 8px; }
  .pl-idea { font: inherit; text-align: left; width: 100%; height: 100%; background: #fff; border: 1.5px solid #f1ecf5; border-radius: 14px; padding: 10px 12px; cursor: pointer; color: #2e2a22; display: flex; gap: 10px; align-items: flex-start; }
  .pl-idea:hover { border-color: var(--f); }
  .pl-idea i { font-style: normal; flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--c); color: var(--d); font-weight: 900; font-size: 13px; display: grid; place-items: center; }
  .pl-idea span { font-weight: 700; font-size: 15px; line-height: 1.4; display: flex; flex-direction: column; gap: 4px; }
  .pl-idea em { font-style: normal; font-size: 12px; font-weight: 700; color: var(--d); }
  .pl-idea.ok { border-color: var(--d); background: #fffbf5; }
  .pl-list li { position: relative; }
  .pl-idea { padding-bottom: 34px; }
  .pl-idea span b { font-weight: 700; }
  .pl-ck { position: absolute; right: 10px; bottom: 8px; font: inherit; font-size: 12px; font-weight: 800; border-radius: 99px; padding: 3px 10px; cursor: pointer; border: 1.5px dashed #d9cfe3; background: #fff; color: #8f8577; }
  .pl-list li.dn .pl-ck { border: 1.5px solid #2bb673; background: #2bb673; color: #fff; }
  .pl-list li.dn .pl-idea { background: #f7f5f9; border-color: #ece7f1; }
  .pl-list li.dn .pl-idea span b { text-decoration: line-through; text-decoration-thickness: 2px; text-decoration-color: var(--d); color: #9a93ab; }
  .pl-list li.dn .pl-idea i { background: #2bb673; color: #fff; }
  .pl-idea .pl-why, .pl-idea .pl-val { display: block; font-style: normal; font-size: 12.5px; line-height: 1.45; color: #6b5d4f; margin-top: 3px; font-weight: 500; }
  .pl-idea .pl-why b, .pl-idea .pl-val b { font-weight: 700; color: var(--d); text-decoration: none; }
  .pl-list li { padding-bottom: 0; } .pl-list .pl-idea { padding-bottom: 38px; }
  .pl-newtag { display: inline-block; width: max-content; align-self: flex-start; margin-top: 3px !important; font-size: 11px; font-weight: 800; color: #fff; background: var(--f); border-radius: 99px; padding: 1px 8px; margin-left: 6px; vertical-align: 2px; }
  .pl-hist { margin-top: 10px; } .pl-hist summary { cursor: pointer; font-size: 13px; font-weight: 700; color: var(--d); }
  .pl-hist ul { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .pl-hist li { display: flex; align-items: center; gap: 8px; font-size: 13.5px; color: #8f8577; } .pl-hist li span { flex: 1; text-decoration: line-through; }
  .pl-hist button { font: inherit; font-size: 12px; font-weight: 700; border: 1px solid #d9cfe3; background: #fff; color: #6b5d4f; border-radius: 99px; padding: 2px 10px; cursor: pointer; }
  .pl-src { font-size: 12.5px; color: #8f8577; margin-top: 8px; }
  /* Triển khai ý tưởng */
  .pl-list li { display: flex; flex-direction: column; }
  .pl-list .pl-idea { padding-bottom: 10px; flex: 1; border-radius: 14px 14px 0 0; border-bottom: 0; }
  .pl-acts { display: flex; gap: 6px; align-items: center; padding: 8px 10px; background: #fff; border: 1.5px solid #f1ecf5; border-top: 1px dashed #eee4d6; border-radius: 0 0 14px 14px; }
  .pl-list li:hover .pl-idea, .pl-list li:hover .pl-acts { border-color: var(--f); }
  .pl-ck { position: static; }
  .pl-go { font: inherit; font-size: 13px; font-weight: 800; border: 0; border-radius: 99px; padding: 6px 14px; background: var(--d); color: #fff; cursor: pointer; }
  .pl-go:hover { filter: brightness(1.08); }
  .pl-cp { font: inherit; font-size: 12px; font-weight: 700; border: 1px solid #e6dccd; background: #fff; color: #6b5d4f; border-radius: 99px; padding: 4px 10px; cursor: pointer; }
  .pl-acts .pl-ck { margin-left: auto; }
  .pl-run { background: linear-gradient(180deg, #fff6ee, #fff 90px); border: 2px solid #f6c9a3; }
  .pl-run h3 { display: flex; align-items: center; gap: 8px; } .pl-run h3 small { font-family: inherit; font-size: 12.5px; font-weight: 700; color: #8f8577; }
  .pl-rg { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: #8f8577; margin: 10px 0 6px; }
  .pl-rg.late { color: #c2410c; } .pl-rg.td { color: #2f6b1f; }
  .pl-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; background: #fff; border: 1px solid var(--line); border-left: 5px solid var(--d); border-radius: 12px; padding: 8px 10px; margin-bottom: 6px; }
  .pl-dt { flex: none; min-width: 92px; text-align: center; border-radius: 10px; padding: 4px 8px; background: #f3f7ef; color: #2f6b1f; font-weight: 800; font-size: 13px; line-height: 1.25; }
  .pl-dt small { display: block; font-size: 11.5px; font-weight: 700; opacity: .8; }
  .pl-dt.late { background: #fde8dc; color: #b23c0c; } .pl-dt.td { background: #2f6b1f; color: #fff; } .pl-dt.none { background: #f4f0ea; color: #8f8577; }
  .pl-rt { flex: 1; min-width: 200px; font-size: 14.5px; font-weight: 700; line-height: 1.35; }
  .pl-rt small { display: block; font-size: 12px; font-weight: 600; color: #8f8577; margin-top: 2px; }
  .pl-rb { display: flex; gap: 5px; flex-wrap: wrap; }
  .pl-rb button { font: inherit; font-size: 12px; font-weight: 700; border: 1px solid #e6dccd; background: #fff; color: #4f463a; border-radius: 99px; padding: 4px 10px; cursor: pointer; }
  .pl-rb button:hover { border-color: var(--d); color: var(--d); }
  .pl-rb button.x.sure { background: #c2410c; border-color: #c2410c; color: #fff; }
  .pl-row.dn { opacity: .6; } .pl-row.dn .pl-rt { text-decoration: line-through; text-decoration-color: #2bb673; }
  .pl-empty { font-size: 13.5px; color: #6b5d4f; background: #fff; border: 1.5px dashed #f6c9a3; border-radius: 12px; padding: 10px 12px; }
  .pl-ldone summary { cursor: pointer; font-size: 13px; font-weight: 700; color: #2bb673; margin-top: 8px; }
  .dp-box .modal-body { display: flex; flex-direction: column; gap: 10px; }
  .dp-box label { font-size: 12.5px; font-weight: 800; color: #6b5d4f; }
  .dp-box input[type=text] { font: inherit; font-size: 15px; font-weight: 700; padding: 9px 11px; border: 1.5px solid var(--line); border-radius: 10px; width: 100%; box-sizing: border-box; }
  .dp-seg { display: flex; gap: 6px; } .dp-seg button { flex: 1; font: inherit; font-size: 13.5px; font-weight: 800; padding: 8px; border-radius: 10px; border: 1.5px solid var(--line); background: #fff; color: #6b5d4f; cursor: pointer; }
  .dp-seg button[aria-pressed=true] { background: #2f6b1f; border-color: #2f6b1f; color: #fff; }
  .dp-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .dp-wk { grid-column: 1 / -1; font-size: 12px; font-weight: 800; color: #8f8577; margin-top: 4px; }
  .dp-d { font: inherit; position: relative; display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 2px 6px; border-radius: 12px; border: 1.5px solid var(--line); background: #fff; cursor: pointer; color: #2e2a22; }
  .dp-d b { font-size: 12px; color: #8f8577; } .dp-d span { font-size: 15px; font-weight: 800; } .dp-d small { font-size: 11px; font-weight: 700; color: #8f8577; }
  .dp-d:hover:not(:disabled) { border-color: #e8742f; background: #fff6ee; }
  .dp-d.td { border-color: #2f6b1f; } .dp-d.td b { color: #2f6b1f; }
  .dp-d.sg { border-color: #e8742f; background: #fff1e5; box-shadow: 0 0 0 2px #fbd3b4; }
  .dp-d.sg::after { content: "Gợi ý"; position: absolute; top: -8px; right: -4px; font-size: 9.5px; font-weight: 800; background: #e8742f; color: #fff; border-radius: 99px; padding: 1px 6px; }
  .dp-d.cur { background: #2f6b1f; border-color: #2f6b1f; color: #fff; } .dp-d.cur b, .dp-d.cur small { color: #e8f3df; }
  .dp-d:disabled { opacity: .4; cursor: not-allowed; }
  .dp-dots { display: flex; gap: 2px; } .dp-dots i { width: 6px; height: 6px; border-radius: 50%; background: #e6dccd; } .dp-dots i.on { background: #e8742f; }
  .dp-tip { font-size: 12px; color: #8f8577; margin: -4px 0 0; }
  .dp-later { font: inherit; font-size: 13px; font-weight: 700; padding: 8px; border-radius: 10px; border: 1.5px dashed #d9cfe3; background: #fff; color: #6b5d4f; cursor: pointer; }
  .ds-flash { animation: dsfl 1.6s ease; } @keyframes dsfl { 0%, 60% { box-shadow: 0 0 0 4px #e8742f; } 100% { box-shadow: none; } }
  @media (max-width: 560px) { .dp-days { grid-template-columns: repeat(4, 1fr); } .pl-dt { min-width: 80px; } }
  @media (max-width: 560px) { .pl-week { grid-template-columns: 1fr; gap: 5px; } .pl-day { flex-direction: row; flex-wrap: wrap; justify-content: flex-start; align-items: center; padding: 7px 10px; text-align: left; gap: 6px; } .pl-day b { width: 64px; flex: none; display: flex; flex-direction: column; gap: 2px; } .pl-day .now { align-self: flex-start; } .pl-day i { width: auto; font-size: 12.5px; padding: 3px 9px; border-radius: 99px; } .pl-name { font-size: 26px; } }`;
  document.head.appendChild(st);


  // Biểu đồ tròn tỷ trọng 6 trụ cột (màu đã kiểm tra phân biệt được cả với người mù màu; % luôn ghi bằng chữ ở chú thích)
  const DAYS = {}; WEEK.forEach((ks, i) => ks.forEach(k => { (DAYS[k] = DAYS[k] || []).push(["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]); }));
  function arc(a0, a1, r0, r1) {
    const pt = (a, r) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)], lg = a1 - a0 > Math.PI ? 1 : 0;
    const [x0, y0] = pt(a0, r1), [x1, y1] = pt(a1, r1), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
    return "M" + x0 + " " + y0 + "A" + r1 + " " + r1 + " 0 " + lg + " 1 " + x1 + " " + y1 + "L" + x2 + " " + y2 + "A" + r0 + " " + r0 + " 0 " + lg + " 0 " + x3 + " " + y3 + "Z";
  }
  function donut(t) {
    let a = 0; const todayKs = WEEK[t];
    const slices = P.map(p => { const a0 = a; a += p.pct / 100 * Math.PI * 2;
      return '<path d="' + arc(a0, a, 58, 94) + '" fill="' + p.f + '" stroke="#fff" stroke-width="2" data-k="' + p.k + '"><title>' + esc(p.n) + " · " + p.pct + "%</title></path>"; }).join("");
    return '<div class="pl-sec"><h3>📊 7 video mỗi tuần</h3><div class="pl-pie"><div class="pl-svg"><svg viewBox="0 0 200 200" role="img" aria-label="Tỷ trọng 6 trụ cột nội dung">' + slices + '</svg>' +
      '<div class="pl-mid"><b data-mv>7</b><span data-ml>video / tuần</span></div></div>' +
      '<div class="pl-lg">' + P.map(p => '<div class="pl-li' + (todayKs.includes(p.k) ? " on" : "") + '" data-k="' + p.k + '"><i style="background:' + p.f + '"></i><span class="pl-ln">' + p.ic + " " + esc(p.n) + '<small>' + DAYS[p.k].join(", ") + (todayKs.includes(p.k) ? ' · <b>hôm nay</b>' : "") + '</small></span><b class="pl-lp">' + p.pct + '%</b></div>').join("") + '</div></div></div>';
  }
  function hover(k) {
    box.querySelectorAll(".pl-pie [data-k]").forEach(e => e.classList.toggle("dim", !!k && e.dataset.k !== k));
    const p = k && by(k), v = box.querySelector("[data-mv]"), l = box.querySelector("[data-ml]");
    if (v) { v.textContent = p ? p.pct + "%" : "7"; l.textContent = p ? p.n : "video / tuần"; }
  }
  box.addEventListener("pointerover", e => { const x = e.target.closest(".pl-pie [data-k]"); hover(x ? x.dataset.k : null); });
  box.addEventListener("click", e => {
    const o = e.target.closest("[data-open]");
    if (o) { openK = openK === o.dataset.open ? null : o.dataset.open; render(); if (openK) { const pn = box.querySelector(".pl-panel"); if (pn) pn.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
    const ck = e.target.closest("[data-ck]");
    if (ck) {
      const id = ck.dataset.ck, on = !DONE[id];
      if (on) DONE[id] = { done: true, at: new Date().toISOString(), k: ck.dataset.k || "", hook: ck.dataset.h || "" }; else delete DONE[id];
      if (on) { const t = document.createElement("div"); t.className = "nt-toast"; t.textContent = "Đã cất vào “Ý đã viết”, ý mới hiện lên rồi nha ✨"; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
      try { localStorage.setItem("tpl-ideadone", JSON.stringify(DONE)); } catch (err) {}
      if (dcol) (on ? dcol.doc(id).set(DONE[id]) : dcol.doc(id).delete()).catch(() => {});
      render(); return;
    }
    const cp = e.target.closest("[data-cp]");
    if (cp) { copyText(cp.dataset.cp, cp.dataset.msg || "Đã chép câu hook 📋"); return; }
    const go = e.target.closest("[data-go]") || e.target.closest(".pl-idea");
    if (go) { const x = allIdeas(go.dataset.k || openK).find(i => i.id === (go.dataset.go || go.dataset.id)); if (x) picker({ idea: x, k: go.dataset.k || openK }); return; }
    const rw = e.target.closest("[data-rw]");
    if (rw) { rowAct(rw.dataset.rw, rw.dataset.a, rw); return; }
  });
  function toast(msg) { const t = document.createElement("div"); t.className = "nt-toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  function copyText(txt, msg) { try { navigator.clipboard.writeText(txt).then(() => toast(msg), () => toast("Máy chưa cho chép, cô bôi đen rồi chép tay nha")); } catch (err) {} }

  // ===== TRIỂN KHAI Ý TƯỞNG: chọn ý → chọn kênh + ngày (1 chạm) → thành bài nháp trên Lịch đăng (db "mine") =====
  let MINE = {}, POSTED = {}, mcol = null;
  const BR = () => window.CH_BRIDGE || null;
  const PMAP = { meo: "hocvien", tuvung: "hocvien", phuhuynh: "hocvien", lop: "brand", hocsinh: "brand", coban: "brand" };
  const runList = () => Object.keys(MINE).filter(id => MINE[id] && MINE[id].idea).map(id => Object.assign({ id }, MINE[id]));
  const usedIdea = () => { const s = {}; runList().forEach(r => { s[r.idea] = 1; }); return s; };
  const isPosted = id => { const b = BR(); return !!POSTED[id] || !!(b && b.done && b.done()[id]); };
  const WDS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const dLbl = iso => { const d = new Date(iso + "T00:00:00Z"); return { wd: WDS[d.getUTCDay()], dm: iso.slice(8, 10) + "/" + iso.slice(5, 7) }; };
  function draft(x, pl) {
    const head = pl === "tiktok" ? "🎬 KỊCH BẢN NHÁP (sửa lại trước khi quay)" : "✍️ BÀI VIẾT NHÁP (sửa lại trước khi đăng)";
    return [head, "", "🎯 Hook 3 giây đầu: " + x.hook, x.format ? "🎥 Cách làm: " + x.format : "", x.value ? "💡 Ý chính cho người xem: " + x.value : "", x.why ? "🔥 Vì sao hợp lúc này: " + x.why : "",
      "📌 Kết: câu mời kiểm tra đầu vào cố định"].filter(Boolean).join("\n");
  }
  function picker(o) {   // o = {idea, k} để triển khai mới, hoặc {rid} để đổi ngày bài đã triển khai
    const b = BR(), db = b && b.db && b.db();
    if (!b || !db) { toast("Đăng nhập trang để lưu lịch nha"); return; }
    if (!b.canWrite()) { toast("Tài khoản này chưa có quyền sửa Lịch đăng"); return; }
    const old = o.rid ? MINE[o.rid] : null, x = o.idea || { hook: old.hook || old.title, format: old.iformat, value: old.value, why: old.why, id: old.idea };
    let pl = old ? (old.platform || "tiktok") : "tiktok";
    const t = b.today(), wd = (new Date(t + "T00:00:00Z").getUTCDay() + 6) % 7, mon = b.addDays(t, -wd);
    const cnt = d => b.posts().filter(p => p.date === d && p.id !== o.rid).length;
    const has = (d, plat) => b.posts().some(p => p.date === d && p.id !== o.rid && ((p.platform || (/Video/.test(p.format) ? "tiktok" : "fbzalo")) === plat));
    const days = []; for (let i = 0; i < 14; i++) days.push(b.addDays(mon, i));
    const sugg = () => days.filter(d => d >= t && cnt(d) < b.dayMax).sort((a, c) => (has(a, pl) - has(c, pl)) || (cnt(a) - cnt(c)) || a.localeCompare(c))[0] || "";
    document.querySelectorAll("#dpModal").forEach(m => m.remove());
    const ov = document.createElement("div"); ov.className = "modal"; ov.id = "dpModal";
    ov.innerHTML = '<div class="modal-box dp-box"><div class="modal-top"><b>🚀 ' + (old ? "Đổi ngày triển khai" : "Triển khai ý tưởng") + '</b><button class="btn small" data-x>Đóng ✕</button></div><div class="modal-body">' +
      '<div><label>Tiêu đề bài (sửa được)</label><input type="text" data-t value="' + esc(old ? old.title : x.hook) + '"></div>' +
      '<div><label>Đăng ở đâu</label><div class="dp-seg"><button data-pl="tiktok">🎬 Video TikTok</button><button data-pl="fbzalo">✍️ Bài viết FB + Zalo</button></div></div>' +
      '<div><label>Bấm 1 ngày là xong</label><div class="dp-days" data-days></div></div><p class="dp-tip">Chấm cam = số bài đã có trong ngày (tối đa ' + b.dayMax + '). Bài nháp có sẵn hook + cách quay, vào Lịch đăng bấm “✏️ Cần sửa” để viết tiếp.</p>' +
      '<button class="dp-later" data-later>🗂️ Chưa chốt ngày, cất vào Backup trước</button></div></div>';
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelectorAll("[data-x]").forEach(e => e.addEventListener("click", close));
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    const drawDays = () => {
      ov.querySelectorAll("[data-pl]").forEach(e => e.setAttribute("aria-pressed", e.dataset.pl === pl));
      const sg = sugg();
      ov.querySelector("[data-days]").innerHTML = days.map((d, i) => {
        const n = cnt(d), f = dLbl(d), past = d < t, full = n >= b.dayMax;
        return (i % 7 === 0 ? '<div class="dp-wk">' + (i ? "Tuần sau" : "Tuần này") + '</div>' : "") +
          '<button class="dp-d' + (d === t ? " td" : "") + (d === sg ? " sg" : "") + (old && old.date === d ? " cur" : "") + '" data-d="' + d + '"' + (past || full ? " disabled" : "") + ' title="' + (full ? "Đủ bài rồi" : past ? "Đã qua" : "Chọn ngày này") + '">' +
          '<b>' + (d === t ? "Nay" : f.wd) + '</b><span>' + f.dm.slice(0, 2) + '</span><span class="dp-dots">' + Array.from({ length: b.dayMax }, (_, k) => '<i' + (k < n ? ' class="on"' : "") + '></i>').join("") + '</span></button>';
      }).join("");
    };
    drawDays();
    ov.querySelectorAll("[data-pl]").forEach(e => e.addEventListener("click", () => { pl = e.dataset.pl; drawDays(); }));
    const save = async date => {
      const title = ov.querySelector("[data-t]").value.trim() || x.hook;
      const time = date ? (old && old.date === date && old.platform === pl ? old.time : b.freeTime(date, pl)) : "";
      const id = o.rid || "m-" + Date.now().toString(36);
      const base = old ? Object.assign({}, old) : { caption: draft(x, pl) + (pl !== "tiktok" && b.footer() ? "\n\n" + b.footer() : ""), idea: x.id, ik: o.k, hook: x.hook, iformat: x.format || "", value: x.value || "", why: x.why || "", at: new Date().toISOString() };
      const data = Object.assign(base, { date, time, title, platform: pl, pillar: PMAP[base.ik] || "hocvien", format: pl === "tiktok" ? "Video nói" : "Bài viết" });
      try {
        await db.collection("mine").doc(id).set(data); MINE[id] = data; close(); render();
        if (date) { const f = dLbl(date); toast("🚀 Đã xếp " + f.wd + " " + f.dm + " · " + time + " – xem ở mục Đang triển khai"); } else toast("🗂️ Đã cất vào Backup, kéo vào ngày nào cũng được");
      } catch (er) { toast("Chưa lưu được, thử lại nhé"); }
    };
    ov.querySelector("[data-days]").addEventListener("click", e => { const d = e.target.closest("[data-d]"); if (d && !d.disabled) save(d.dataset.d); });
    ov.querySelector("[data-later]").addEventListener("click", () => save(""));
  }
  async function rowAct(id, a, btn) {
    const r = MINE[id], b = BR(); if (!r) return;
    if (a === "cap") { copyText(r.caption || r.title, "Đã chép kịch bản nháp 📋"); return; }
    if (a === "date") { picker({ rid: id }); return; }
    if (a === "cal") { if (b && b.goDay && r.date) b.goDay(r.date); return; }
    if (a === "open") { if (b && b.openPost) b.openPost(id); return; }
    if (a === "del") {
      if (!btn.classList.contains("sure")) { btn.classList.add("sure"); btn.textContent = "Bấm lần nữa để bỏ"; setTimeout(() => { btn.classList.remove("sure"); btn.textContent = "✕ Bỏ"; }, 2500); return; }
      try { await b.db().collection("mine").doc(id).delete(); delete MINE[id]; render(); toast("Đã bỏ, ý tưởng quay lại kho"); } catch (e) { toast("Chưa xóa được, thử lại nhé"); }
    }
  }
  function runPanel() {
    const L = runList(), b = BR(); if (!b || !b.db || !b.db()) return "";
    const t = b.today(), live = L.filter(r => !isPosted(r.id)), dn = L.filter(r => isPosted(r.id)).sort((a, c) => (c.date || "").localeCompare(a.date || ""));
    const late = live.filter(r => r.date && r.date < t), td = live.filter(r => r.date === t), up = live.filter(r => r.date > t), none = live.filter(r => !r.date);
    const by2 = (a, c) => (a.date + a.time).localeCompare(c.date + c.time);
    const row = (r, cls) => { const p = by(r.ik) || P[0], f = r.date ? dLbl(r.date) : null;
      return '<div class="pl-row' + (cls === "dn" ? " dn" : "") + '" style="--d:' + p.d + '"><div class="pl-dt ' + (cls || "") + '">' + (f ? (cls === "td" ? "Hôm nay" : f.wd + " " + f.dm) + '<small>' + (r.time || "") + '</small>' : "Chưa xếp<small>Backup</small>") + '</div>' +
        '<div class="pl-rt">' + p.ic + " " + esc(r.title) + '<small>' + (r.platform === "tiktok" ? "🎬 Video TikTok" : "✍️ Bài viết FB + Zalo") + " · " + esc(p.n) + (cls === "late" ? " · trễ " + Math.round((Date.parse(t) - Date.parse(r.date)) / 864e5) + " ngày" : "") + '</small></div>' +
        '<div class="pl-rb">' + (cls === "dn" ? "" : '<button data-rw="' + r.id + '" data-a="cap">📋 Chép nháp</button><button data-rw="' + r.id + '" data-a="date">📅 Đổi ngày</button>') +
        (r.date ? '<button data-rw="' + r.id + '" data-a="cal">🗓️ Xem trên lịch</button>' : "") + (cls === "dn" ? "" : '<button class="x" data-rw="' + r.id + '" data-a="del">✕ Bỏ</button>') + '</div></div>'; };
    const grp = (lbl, cls, arr) => arr.length ? '<div class="pl-rg ' + cls + '">' + lbl + " (" + arr.length + ')</div>' + arr.sort(by2).map(r => row(r, cls)).join("") : "";
    return '<div class="pl-sec pl-run"><h3>🚀 Đang triển khai <small>' + (live.length ? live.length + " bài đang làm" : "") + '</small></h3>' +
      (live.length ? grp("⚠️ Trễ hạn", "late", late) + grp("📍 Hôm nay", "td", td) + grp("📆 Sắp tới", "", up) + grp("🗂️ Chưa xếp ngày", "none", none)
        : '<div class="pl-empty">Mở một trụ cột bên dưới → bấm <b>🚀 Triển khai</b> ở ý thích → bấm 1 ngày. Ý đó thành bài nháp trên Lịch đăng và hiện ở đây.</div>') +
      (dn.length ? '<details class="pl-ldone"><summary>✓ Đã đăng (' + dn.length + ')</summary>' + dn.slice(0, 15).map(r => row(r, "dn")).join("") + '</details>' : "") + '</div>';
  }
  box.addEventListener("pointerleave", () => hover(null));


  let DONE = {}, dcol = null, POOL = {};   // POOL: kho ý tưởng Claude nghiên cứu mỗi tuần (db "ideapool"): id -> {k, hook, format, why, value, week, order}
  try { DONE = JSON.parse(localStorage.getItem("tpl-ideadone") || "{}") || {}; } catch (e) {}
  const iid = (k, h) => { let x = 0; for (const ch of h) x = (x * 31 + ch.codePointAt(0)) >>> 0; return k + "_" + x.toString(36); };
  const SHOW = 3;   // mỗi nhóm luôn hiện 3 ý chưa viết
  function allIdeas(k) {   // ý trong kho (tuần mới nhất trước) + ý gốc trong ideas.js
    const pool = Object.keys(POOL).filter(id => POOL[id] && POOL[id].k === k && POOL[id].hook).map(id => Object.assign({ id }, POOL[id]))
      .sort((a, b) => String(b.week || "").localeCompare(String(a.week || "")) || (a.order || 0) - (b.order || 0));
    const p = by(k), base = ((window.PILLAR_IDEAS && window.PILLAR_IDEAS[k]) || p.ideas.map(x => [x, ""])).map(([h, f]) => ({ id: iid(k, h), hook: h, format: f, base: true }));
    return pool.concat(base);
  }
  const openIdeas = k => { const u = usedIdea(); return allIdeas(k).filter(x => !DONE[x.id] && !u[x.id]).slice(0, SHOW); };
  const runCount = k => runList().filter(r => r.ik === k && !isPosted(r.id)).length;
  const doneIdeas = k => Object.keys(DONE).filter(id => DONE[id] && (DONE[id].k === k || id.indexOf(k + "_") === 0)).map(id => ({ id, hook: DONE[id].hook || (POOL[id] && POOL[id].hook) || (allIdeas(k).find(x => x.id === id) || {}).hook || "", at: DONE[id].at || "" })).filter(x => x.hook).sort((a, b) => b.at.localeCompare(a.at));
  function panel() {
    if (!openK) return "";
    const p = by(openK), L = openIdeas(p.k), D = doneIdeas(p.k), wk = L.find(x => x.week) ? L.find(x => x.week).week : "";
    return '<div class="pl-panel" style="--c:' + p.c + ';--d:' + p.d + ';--f:' + p.f + '"><div class="pl-ph"><span class="pl-ic">' + p.ic + '</span><b>' + esc(p.n) + ' · đã viết ' + D.length + ' ý</b>' +
      '<button data-open="' + p.k + '" aria-label="Đóng">✕</button></div>' +
      '<div class="pl-tip">Thích ý nào bấm <b>🚀 Triển khai</b> → chọn kênh + bấm 1 ngày: ý thành bài nháp trên Lịch đăng, nằm ở mục “Đang triển khai” phía trên và ý mới hiện lên thay chỗ.</div><ol class="pl-list">' +
      (L.length ? L.map((x, i) => '<li><button class="pl-idea" data-id="' + x.id + '" data-k="' + p.k + '" title="Bấm để triển khai ý này"><i>' + (i + 1) + '</i><span><b>' + esc(x.hook) + '</b>' + (x.week && !x.base ? '<span class="pl-newtag">Mới · ' + esc(x.week) + '</span>' : "") +
          (x.format ? '<em>🎬 ' + esc(x.format) + '</em>' : "") + (x.why ? '<span class="pl-why"><b>🔥 Vì sao hợp trend:</b> ' + esc(x.why) + '</span>' : "") + (x.value ? '<span class="pl-val"><b>🎁 Người xem nhận được:</b> ' + esc(x.value) + '</span>' : "") + '</span></button>' +
          '<div class="pl-acts"><button class="pl-go" data-go="' + x.id + '" data-k="' + p.k + '">🚀 Triển khai</button><button class="pl-cp" data-cp="' + esc(x.hook) + '">📋 Chép hook</button>' +
          '<button class="pl-ck" data-ck="' + x.id + '" data-k="' + p.k + '" data-h="' + esc(x.hook) + '" title="Đã tự làm ở chỗ khác thì bấm để cất ý này">Đã làm rồi</button></div></li>').join("")
        : '<li class="pl-src">Kho ý của nhóm này đã dùng hết, thứ 2 tới Claude bổ sung ý mới nha.</li>') + '</ol>' +
      (D.length ? '<details class="pl-hist"><summary>✓ Ý đã viết (' + D.length + ')</summary><ul>' + D.map(x => '<li><span>' + esc(x.hook) + '</span><button data-ck="' + x.id + '" data-k="' + p.k + '">Bỏ đánh dấu</button></li>').join("") + '</ul></details>' : "") +
      '<div class="pl-src">' + (wk ? "Kho ý tuần " + esc(wk) + ", Claude nghiên cứu trend mỗi sáng thứ 2." : "Claude nghiên cứu trend và bổ sung ý mới mỗi sáng thứ 2.") + '</div></div>';
  }
  function render() {
    const t = todayIdx();
    box.innerHTML =
      '<div class="pl-hero"><div class="pl-kick">🧭 Định hướng kênh TikTok</div><div class="pl-name">' + esc(((window.BRAND && window.BRAND.name) || "Kênh của bạn").toUpperCase()) + '</div>' +
        '<p class="pl-pos">[Một câu định vị: ví dụ "Cô giáo tiếng Anh cấp 3 giúp học sinh làm bài kiểm tra tự tin và lên điểm đều."]</p>' +
        '<p class="pl-sub">[Kênh chia sẻ gì: mẹo làm bài, từ vựng theo chương trình, hậu trường lớp học, câu chuyện học trò.]</p>' +
        '<div class="pl-feel">💭 Người xem nên cảm thấy: "[Điều bạn muốn người xem nghĩ về mình]"</div></div>' +
      donut(t) +
      '<div class="pl-sec"><h3>✨ Hình tượng muốn người xem nhớ</h3><ul class="pl-traits">' +
        ["[Ví dụ: Cô giáo gần gũi, giải thích dễ hiểu.]", "[Ví dụ: Bám sát chương trình và đề kiểm tra trên trường.]", "[Ví dụ: Quan tâm tới tiến bộ thật của từng bạn.]"].map(x => '<li>' + esc(x) + '</li>').join("") +
        '</ul><div class="pl-note">💡 Sửa các dòng trong [ngoặc vuông] ở file pillar.js cho đúng với bạn.</div></div>' +
      runPanel() +
      '<div class="pl-sec"><div class="pl-h"><h3>🧱 6 trụ cột nội dung</h3></div><div class="pl-grid">' +
        P.map(p => '<div class="pl-card" style="--c:' + p.c + ';--d:' + p.d + ';--f:' + p.f + '"><div class="pl-top"><span class="pl-ic">' + p.ic + '</span><b>' + esc(p.n) + '</b><span class="pl-pct">' + p.pct + '%</span></div>' +
          '<div class="pl-bar"><i style="width:' + (p.pct * 4) + '%"></i></div><p class="pl-say">' + esc(p.say) + '</p>' +
          '<button class="pl-doc' + (openK === p.k ? " on" : "") + '" data-open="' + p.k + '">' + (openK === p.k ? "▾ Đang xem ý tưởng" : (() => { const L = openIdeas(p.k), n = doneIdeas(p.k).length, nw = L.filter(x => !x.base).length; const r = runCount(p.k); return "💡 Xem " + L.length + " ý tưởng" + (nw ? " · " + nw + " ý mới" : "") + (r ? " · 🚀 " + r + " đang làm" : "") + (n ? " · đã làm " + n : ""); })()) + '</button></div>').join("") +
      '</div>' + panel() + '</div>';
  }
  render();
  if (window.claude && window.claude.use) {
    window.claude.use("db").then(db => {
      if (!db) return;
      const c = db.collection("ideadone");
      const snapMap = qs => { const m = {}; qs.docs.forEach(d => { if (d.exists) m[d.id] = d.data(); }); return m; };
      const busy = () => document.getElementById("dpModal");   // đang mở bảng chọn ngày thì chưa vẽ lại
      db.collection("mine").onSnapshot(qs => { MINE = snapMap(qs); if (!busy()) render(); }, () => {});
      db.collection("posted").onSnapshot(qs => { const m = snapMap(qs), o = {}; Object.keys(m).forEach(k => { if (m[k] && m[k].done) o[k] = true; }); POSTED = o; if (!busy()) render(); }, () => {});
      db.collection("ideapool").onSnapshot(qs => { const m = {}; qs.docs.forEach(d => { if (d.exists) m[d.id] = d.data(); }); POOL = m; render(); }, () => {});
      c.onSnapshot(qs => { const m = {}; qs.docs.forEach(d => { if (d.exists) m[d.id] = d.data(); }); dcol = c; DONE = m; try { localStorage.setItem("tpl-ideadone", JSON.stringify(DONE)); } catch (err) {} if (openK) render(); }, () => {});
    }).catch(() => {});
  }
})();
