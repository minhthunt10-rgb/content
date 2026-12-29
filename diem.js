// Mục "Điểm HS": nhập điểm học sinh -> ảnh có thương hiệu Grow with English / Tiếng Anh Ms. Minh Thư + caption sẵn
// -> tải ảnh PNG, chép caption, hoặc lưu thành bài mới trong kho Backup (db "mine" + ảnh trong "myphotos").
(function () {
  var B = window.CH_BRIDGE; var root = document.getElementById("v-diem");
  if (!B || !root) return;

  var C = { green: "#5A923F", greenDk: "#3F6E2A", orange: "#E8742F", orangeSoft: "#FDE5D3", cream: "#FDF8EE", ink: "#2b2219", muted: "#6b5d4f" };
  var W = 1080, H = 1350;
  var DKEY = "diem-draft";
  var TX0 = { brand: "Tiếng Anh Ms. Minh Thư", tag: "Đồng hành cùng các em học sinh học tốt tiếng Anh hơn mỗi ngày", cta1: "KIỂM TRA ĐẦU VÀO & HỌC THỬ MIỄN PHÍ", cta2: "Liên hệ Ms. Minh Thư · 0966.101.957" };
  function TXR(k, lb) { return '<div class="dm-txr" data-txr="' + k + '"><label><input type="checkbox" checked>' + lb + '</label><input type="text" maxlength="90" placeholder="' + (k === "line" ? "Ví dụ: Lớp 9 · Kiểm tra giữa kì I" : TX0[k]) + '"><span class="dm-sp" title="Kéo để chỉnh khoảng cách giữa dòng này và dòng phía trên"><small>↕ Cách dòng trên</small><input type="range" min="-30" max="80" step="1" value="0"><b>0</b><button type="button" title="Về mặc định">↺</button></span></div>'; }
  var CTA = "Ba mẹ đang lo lắng về tiếng Anh của con, hoặc con đang mất gốc không biết bắt đầu từ đâu? Đăng ký test đầu vào + học thử miễn phí qua zalo hoặc ib cho Ms để xếp lịch.";

  var css = document.createElement("style");
  css.textContent =
    "#v-diem{--dg:#3F6E2A;--dg2:#5A923F;--dgs:#EEF5E8;--do:#E8742F;--dos:#FDEFE4;--dcard:var(--surface)}" +
    "#v-diem .dm-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 14px}" +
    "#v-diem .dm-head h2{font-family:var(--display);font-size:28px;font-weight:600;letter-spacing:-.01em;margin:0;color:var(--dg)}" +
    "#v-diem .dm-head p{margin:4px 0 0;color:var(--muted);font-size:14px;max-width:620px;line-height:1.55}" +
    "#v-diem .dm-badge{font-size:12px;font-weight:600;color:var(--dg);background:var(--dgs);border:1px solid rgba(63,110,42,.18);padding:6px 12px;border-radius:999px;white-space:nowrap}" +
    "#v-diem .dm-wrap{display:grid;gap:20px;grid-template-columns:1fr}" +
    "@media(min-width:960px){#v-diem .dm-wrap{grid-template-columns:minmax(0,1fr) 460px;align-items:start}#v-diem .dm-prev{position:sticky;top:86px;max-height:calc(100vh - 96px);overflow-y:auto;scrollbar-width:thin}#v-diem .dm-prev canvas{width:auto;max-width:100%;max-height:max(320px,calc(100vh - 390px))}}" +
    "#v-diem .dm-col{display:grid;gap:14px}" +
    "#v-diem .dm-card{background:var(--dcard);border:1px solid var(--line);border-radius:18px;padding:18px 20px;box-shadow:0 1px 2px rgba(43,34,25,.04),0 8px 24px -16px rgba(43,34,25,.18)}" +
    "#v-diem .dm-sh{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}" +
    "#v-diem .dm-num{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:600 14px var(--display);color:#fff;background:linear-gradient(135deg,var(--dg2),var(--dg));box-shadow:0 2px 6px rgba(63,110,42,.3)}" +
    "#v-diem .dm-sh h3{margin:2px 0 0;font-family:var(--display);font-size:18px;font-weight:600;color:var(--ink)}" +
    "#v-diem .dm-sh p{margin:2px 0 0;font-size:13px;color:var(--muted)}" +
    "#v-diem .dm-grp{border-top:1px dashed var(--line);margin-top:14px;padding-top:12px}" +
    "#v-diem .dm-gt{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--dg2);margin:0 0 8px}" +
    "#v-diem label{display:block;font-weight:600;font-size:13px;margin:12px 0 5px;color:var(--ink)}" +
    "#v-diem label small{font-weight:400;color:var(--muted)}" +
    "#v-diem input[type=text],#v-diem input[type=number],#v-diem textarea,#v-diem select{width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);transition:border-color .15s,box-shadow .15s}" +
    "#v-diem input[type=text]:focus,#v-diem textarea:focus{outline:none;border-color:var(--dg2);box-shadow:0 0 0 3px rgba(90,146,63,.15);background:var(--surface)}" +
    "#v-diem textarea{resize:vertical;line-height:1.55}" +
    "#v-diem .dm-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}" +
    "#v-diem .dm-row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}" +
    "#v-diem .dm-row>div>label:first-child,#v-diem .dm-row3>div>label:first-child{margin-top:4px}" +
    "#v-diem .dm-seg{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;background:var(--bg);border:1px solid var(--line);border-radius:14px}" +
    "#v-diem .dm-seg button{font:inherit;font-size:13px;font-weight:500;padding:7px 14px;border-radius:10px;border:0;background:transparent;color:var(--muted);cursor:pointer;transition:background .15s,color .15s}" +
    "#v-diem .dm-seg button:hover{color:var(--ink)}" +
    "#v-diem .dm-seg button[aria-pressed=true]{background:var(--surface);color:var(--dg);font-weight:600;box-shadow:0 1px 3px rgba(43,34,25,.15)}" +
    "#v-diem .dm-seg button:disabled{opacity:.4;cursor:not-allowed}" +
    "#v-diem .dm-opts{display:grid;grid-template-columns:110px 1fr;gap:10px 12px;align-items:center}" +
    "#v-diem .dm-opts>span{font-size:13px;font-weight:600;color:var(--ink)}" +
    "#v-diem .dm-txr{display:grid;grid-template-columns:150px 1fr;gap:4px 10px;align-items:center;margin:0 0 10px}" +
    "#v-diem .dm-sp{grid-column:1/-1;display:flex;align-items:center;gap:6px;padding-left:26px}#v-diem .dm-sp small{font-size:11.5px;font-weight:700;color:#6b5d4f;white-space:nowrap}#v-diem .dm-sp input{flex:1;min-width:60px;margin:0;accent-color:#e8742f}#v-diem .dm-sp b{font-size:12px;min-width:24px;text-align:right;color:#a8501a}#v-diem .dm-sp button{font:inherit;font-size:13px;border:1px solid #e6dccd;background:#fff;border-radius:99px;width:24px;height:24px;padding:0;cursor:pointer;color:#6b5d4f}" +
    "#v-diem .dm-txr label{display:flex;gap:8px;align-items:center;margin:0;font-size:13px;font-weight:600;cursor:pointer}" +
    "#v-diem .dm-txr input[type=checkbox]{width:18px;height:18px;margin:0;accent-color:#3f7a2c;flex:none}" +
    "#v-diem .dm-txr input[type=text]{margin:0}" +
    "#v-diem .dm-txr.off input[type=text]{opacity:.45}" +
    "@media(max-width:520px){#v-diem .dm-txr{grid-template-columns:1fr;gap:4px}#v-diem .dm-sp{padding-left:0}}" +
    "@media(max-width:520px){#v-diem .dm-opts{grid-template-columns:1fr}#v-diem .dm-opts>span{margin-top:6px}}" +
    "#v-diem .dm-tools{display:flex;flex-wrap:wrap;gap:6px}" +
    "#v-diem .dm-tools button{font:inherit;font-size:13px;font-weight:500;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;transition:all .15s}" +
    "#v-diem .dm-tools button:hover{border-color:var(--dg2);color:var(--dg)}" +
    "#v-diem .dm-tools button.on,#v-diem .dm-tools button[aria-pressed=true]{background:var(--dg);border-color:var(--dg);color:#fff}" +
    "#v-diem .dm-tools button.ghost{border-color:transparent;background:transparent;color:var(--muted)}" +
    "#v-diem .dm-tools button.ghost:hover{color:var(--do)}" +
    "#v-diem .dm-sl{display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:center;font-size:13px;color:var(--muted);margin-top:8px}" +
    "#v-diem .dm-sl input{width:100%;accent-color:var(--dg2)}" +
    "#v-diem .dm-hint{font-size:12.5px;color:var(--muted);margin-top:8px;line-height:1.5}" +
    "#v-diem .dm-tip{font-size:12.5px;color:var(--dg);background:var(--dgs);border-radius:10px;padding:8px 12px;margin-top:10px;line-height:1.5}" +
    "#v-diem .dm-empty{font-size:13px;color:var(--muted);background:var(--bg);border:1px dashed var(--line);border-radius:12px;padding:12px;text-align:center}" +
    "#v-diem .dm-cap{min-height:240px;font-size:14px;line-height:1.6}" +
    "#v-diem .dm-drop{border:1.5px dashed rgba(90,146,63,.45);border-radius:14px;padding:22px 14px;text-align:center;font-size:14px;color:var(--muted);cursor:pointer;background:var(--dgs);transition:all .15s}" +
    "#v-diem .dm-drop b{display:block;font-family:var(--display);font-size:16px;color:var(--dg);margin-bottom:2px}" +
    "#v-diem .dm-drop:hover,#v-diem .dm-drop.on{border-color:var(--dg2);background:#E3F0D9}" +
    "#v-diem details.dm-lay{margin-top:14px;border:1px solid var(--line);border-radius:12px;padding:10px 14px;background:var(--bg)}" +
    "#v-diem details.dm-lay summary{cursor:pointer;font-weight:600;font-size:13px;color:var(--dg)}" +
    "#v-diem .dm-prev .dm-card{padding:16px;background:linear-gradient(180deg,var(--surface),var(--bg))}" +
    "#v-diem .dm-pt{display:flex;justify-content:space-between;align-items:center;margin:0 2px 10px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}" +
    "#v-diem canvas{width:100%;max-width:440px;height:auto;display:block;margin:0 auto;border-radius:14px;box-shadow:0 2px 4px rgba(0,0,0,.06),0 18px 40px -18px rgba(43,34,25,.45)}" +
    "#v-diem .dm-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}" +
    "#v-diem .dm-acts .full{grid-column:1/-1}" +
    "#v-diem .dm-b{font:inherit;font-size:14px;font-weight:600;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;transition:all .15s}" +
    "#v-diem .dm-b:hover{border-color:var(--dg2);color:var(--dg)}" +
    "#v-diem .dm-b.main{background:linear-gradient(135deg,#F08A48,var(--do));border-color:var(--do);color:#fff;font-size:15px;padding:13px 14px;box-shadow:0 6px 16px -8px rgba(232,116,47,.7)}" +
    "#v-diem .dm-b.main:hover{filter:brightness(1.05);color:#fff}" +
    "#v-diem .dm-b.green{background:var(--dg);border-color:var(--dg);color:#fff}" +
    "#v-diem .dm-b.green:hover{filter:brightness(1.08);color:#fff}" +
    "#v-diem .dm-b.link{border:0;background:transparent;color:var(--muted);font-weight:500;font-size:13px;text-decoration:underline;text-underline-offset:3px}" +
    "@media(max-width:520px){#v-diem .dm-row3{grid-template-columns:1fr 1fr}#v-diem .dm-card{padding:16px}}";
  document.head.appendChild(css);

  var SL = function (name, attrs) { return '<div class="dm-sl"><span>' + name + '</span><input type="range" ' + attrs + '></div>'; };
  root.innerHTML =
    '<div class="dm-head"><div><h2>Đăng điểm học sinh</h2>' +
      '<p>Thả ảnh bài kiểm tra → che tên, khoanh điểm → điền thông tin → tải hoặc chép ảnh đăng Zalo / Facebook. Nhớ hỏi ý phụ huynh trước khi đăng ảnh của con nha.</p></div>' +
      '<span class="dm-badge">Tiếng Anh Ms. Minh Thư</span></div>' +
    '<div class="dm-wrap"><div class="dm-col">' +

    // 1. Ảnh
    '<section class="dm-card"><div class="dm-sh"><span class="dm-num">1</span><div><h3>Ảnh bài kiểm tra</h3><p>Bài kiểm tra, bảng điểm hoặc giấy khen của con</p></div></div>' +
      '<div class="dm-drop" data-drop><b>Thêm ảnh điểm</b>Bấm để chọn ảnh · kéo thả vào đây · hoặc Ctrl+V</div><input type="file" accept="image/*" data-file hidden>' +
      '<div data-phctl hidden><div class="dm-grp" style="border-top:0;margin-top:6px;padding-top:4px">' +
        SL("Phóng to", 'min="50" max="300" value="100" data-z') + SL("Ngang", 'min="-100" max="100" value="0" data-x') + SL("Dọc", 'min="-100" max="100" value="0" data-y') +
        '<div class="dm-tools" style="margin-top:12px"><button data-fit>Căn lại như cũ</button><button data-rot>↻ Xoay 90°</button><button class="ghost" data-rmph>Bỏ ảnh</button></div>' +
        '<div class="dm-tip">Mẹo: kéo thẳng trên ảnh xem trước để dời, lăn chuột (hoặc chụm 2 ngón) để phóng to / thu nhỏ.</div>' +
      '</div></div></section>' +

    // 2. Che & đánh dấu
    '<section class="dm-card"><div class="dm-sh"><span class="dm-num">2</span><div><h3>Che tên & khoanh điểm</h3><p>Làm mờ tên, trường của con; khoanh đỏ chỗ điểm</p></div></div>' +
      '<div class="dm-empty" data-phempty>Thêm ảnh ở bước 1 để dùng các công cụ này.</div>' +
      '<div data-phctl hidden>' +
        '<div class="dm-gt">Làm mờ</div>' +
        '<div class="dm-tools"><button data-mask aria-pressed="false">🖌 Tô để làm mờ</button><button data-mundo>↶ Hoàn tác</button><button class="ghost" data-mclr>Xóa hết chỗ mờ</button></div>' +
        SL("Cỡ cọ", 'min="16" max="140" value="56" data-brush') +
        '<div class="dm-tip" data-mhint hidden>Tô lên tên, trường… ngay trên ảnh xem trước. Chỗ tô mờ mềm, không có khung. Tô xong bấm lại nút 🖌 để tắt.</div>' +
        '<div class="dm-grp"><div class="dm-gt">Khung đỏ</div>' +
        '<div class="dm-tools"><button data-box="r" aria-pressed="false">▭ Vẽ khung</button><button data-box="o" aria-pressed="false">◯ Vẽ vòng</button><button data-bundo>↶ Bỏ khung vừa vẽ</button><button class="ghost" data-bclr>Xóa hết khung</button></div>' +
        SL("Độ dày nét", 'min="3" max="24" value="9" data-bw') +
        '<div class="dm-tip" data-bhint hidden>Kéo trên ảnh xem trước từ góc này sang góc kia để vẽ quanh điểm. Vẽ xong bấm lại nút để tắt.</div></div>' +
        '<div class="dm-grp"><div class="dm-gt">Watermark chìm</div>' +
        SL("Độ đậm", 'min="0" max="40" value="14" data-l="wm"') +
        '<div class="dm-hint">Chữ "Ms. Minh Thư · 0966.101.957" in chìm chéo khắp ảnh. Kéo về 0 là tắt.</div></div>' +
      '</div></section>' +

    // 3. Thông tin
    '<section class="dm-card"><div class="dm-sh"><span class="dm-num">3</span><div><h3>Thông tin của con</h3><p>Dùng cho dòng chữ trên ảnh và caption</p></div></div>' +
      '<div class="dm-row"><div><label>Tên học sinh</label><input type="text" data-f="ten" placeholder="Ví dụ: Minh Anh"></div>' +
      '<div><label>Lớp</label><input type="text" data-f="lop" placeholder="Ví dụ: Lớp 9"></div></div>' +
      '<div class="dm-row3"><div><label>Điểm</label><input type="text" data-f="diem" inputmode="decimal" placeholder="9.5"></div>' +
      '<div><label>Thang điểm</label><input type="text" data-f="thang" inputmode="decimal" placeholder="10"></div>' +
      '<div><label>Điểm trước <small>(nếu có)</small></label><input type="text" data-f="truoc" inputmode="decimal" placeholder="6.0"></div></div>' +
      '<label>Bài thi / bài kiểm tra</label><input type="text" data-f="bai" list="dm-bai" placeholder="Ví dụ: Kiểm tra giữa kì I">' +
      '<datalist id="dm-bai"><option value="Kiểm tra giữa kì I"><option value="Kiểm tra cuối kì I"><option value="Kiểm tra giữa kì II"><option value="Kiểm tra cuối kì II"><option value="Thi thử vào 10"><option value="Thi thử tốt nghiệp THPT"><option value="Kiểm tra 15 phút"><option value="Thi học sinh giỏi"><option value="IELTS"></datalist>' +
      '<label>Dòng chữ trên ảnh <small>(tự ghép lớp · bài kiểm tra, sửa thoải mái)</small></label><input type="text" data-f="slogan" maxlength="80" placeholder="Ví dụ: Lớp 9 · Kiểm tra giữa kì I">' +
      '<label>Điều Ms muốn khen ở con</label><textarea data-f="khen" rows="3" placeholder="Ví dụ: Con đi học đều, làm bài về nhà đầy đủ và không ngại hỏi lại chỗ chưa hiểu."></textarea>' +
    '</section>' +

    // 4. Kiểu ảnh
    '<section class="dm-card"><div class="dm-sh"><span class="dm-num">4</span><div><h3>Kiểu ảnh</h3><p>Chọn một lần, trang nhớ cho các ảnh sau</p></div></div>' +
      '<div class="dm-opts">' +
        '<span>Mẫu nền</span><div><div class="dm-seg" data-g="nen"><button data-v="ombrexanh">Ombre chân ảnh</button><button data-v="haidau">Ombre trên + dưới</button><button data-v="kinhmo">Kính mờ</button><button data-v="temmaybay">Tem thư máy bay</button><button data-v="temtrang">Tem trắng viền lá</button></div></div>' +
        '<span>Tên trung tâm</span><div><div class="dm-seg" data-g="pos"><button data-v="duoi">Ở dưới</button><button data-v="tren">Ở trên, cạnh logo</button><button data-v="chiduoi">Chỉ ombre dưới (bỏ đầu)</button></div></div>' +
        '<span>Màu ombre</span><div><div class="dm-seg" data-g="tone"><button data-v="xanh">Xanh lá nhạt</button><button data-v="cam">Cam nhạt</button></div></div>' +
        '<span>Khổ ảnh</span><div><div class="dm-seg" data-g="mau"><button data-v="doc">Dọc 4:5</button><button data-v="vuong">Vuông 1:1</button></div></div>' +
      '</div>' +
      '<div class="dm-gt" style="margin-top:16px">Dòng chữ trên ảnh <small style="text-transform:none;letter-spacing:0;font-weight:500">· bỏ tick để ẩn, sửa chữ trực tiếp, xóa trắng = chữ gốc</small></div>' +
      TXR("line", "Lớp · bài kiểm tra") + TXR("brand", "Tên trung tâm") + TXR("tag", "Câu đồng hành") + TXR("cta1", "Lời mời") + TXR("cta2", "Liên hệ") +
      '<div class="dm-gt" style="margin-top:14px">Độ dài dải ombre</div>' +
      SL("Dải trên", 'min="0" max="400" value="100" data-l="oht"') + SL("Dải dưới", 'min="0" max="300" value="100" data-l="oh"') +
      '<details class="dm-lay"><summary>Chỉnh cỡ chữ, logo và vị trí</summary>' +
        '<div class="dm-gt" style="margin-top:12px">Khối trên · logo + tên trung tâm</div>' +
        SL("Cỡ chữ", 'min="60" max="170" value="100" data-l="ts"') + SL("Cỡ logo", 'min="50" max="220" value="100" data-l="ls"') +
        SL("Ngang", 'min="-300" max="500" value="0" data-l="tx"') + SL("Dọc", 'min="-40" max="600" value="0" data-l="ty"') +
        '<div class="dm-gt" style="margin-top:14px">Khối dưới · lớp, lời mời, liên hệ</div>' +
        SL("Cỡ chữ", 'min="60" max="170" value="100" data-l="bs"') + SL("Ngang", 'min="-400" max="400" value="0" data-l="bx"') +
        SL("Dọc", 'min="-700" max="40" value="0" data-l="by"') +
        '<div class="dm-tools" style="margin-top:12px"><button data-lreset>Về mặc định chữ & logo</button></div>' +
      '</details>' +
    '</section>' +

    // 5. Caption
    '<section class="dm-card"><div class="dm-sh"><span class="dm-num">5</span><div><h3>Caption</h3><p>Tự cập nhật theo thông tin ở bước 3, sửa thoải mái</p></div></div>' +
      '<div class="dm-seg" data-g="kieu" style="margin-bottom:10px"><button data-v="0">Đầy đủ</button><button data-v="1">Ngắn</button><button data-v="2">Hành trình</button></div>' +
      '<textarea class="dm-cap" data-cap></textarea>' +
      '<div class="dm-hint">Đã sửa tay mà muốn lấy lại bản tự động thì bấm lại một kiểu ở trên.</div>' +
    '</section>' +

    '</div>' +
    '<div class="dm-prev"><div class="dm-card"><div class="dm-pt"><span>Xem trước</span><span>1080 px</span></div>' +
      '<canvas width="' + W + '" height="' + H + '" data-cv aria-label="Ảnh xem trước"></canvas>' +
      '<div class="dm-acts"><button class="dm-b main full" data-dl>⬇ Tải ảnh</button>' +
      '<button class="dm-b" data-cpimg>📋 Chép ảnh</button><button class="dm-b" data-copy>Chép caption</button>' +
      '<button class="dm-b green full" data-save>💾 Lưu vào Backup</button></div>' +
      '<div class="dm-hint" style="text-align:center">Bấm Chép ảnh (hoặc Ctrl+C) là bài tự lưu vào Backup. Mở Zalo / Facebook bấm Ctrl+V để dán.</div>' +
      '<div style="text-align:center;margin-top:4px"><button class="dm-b link" data-reset>Làm bài cho bạn khác</button></div>' +
    '</div></div></div>';

  var $ = function (s) { return root.querySelector(s); };
  function phctl(hide) { root.querySelectorAll("[data-phctl]").forEach(function (el) { el.hidden = hide; }); var e = $("[data-phempty]"); if (e) e.hidden = !hide; }
  var cv = $("[data-cv]"), cx = cv.getContext("2d");
  var LAY0 = { ts: 100, ls: 100, tx: 0, ty: 0, bs: 100, bx: 0, by: 0, oh: 100, oht: 100, wm: 14 };
  var st = { on: {}, tt: {}, sp: {}, lay: Object.assign({}, LAY0), pos: "duoi", tone: "xanh", nen: "ombrexanh", mau: "doc", kieu: "0", f: {}, capEdited: false };
  var photo = null, photoSrc = null, rot = 0, logo = null, masks = [], boxes = [], boxOn = "", boxing = null, PT = null, maskOn = false, painting = null, hover = null, OFF = [];
  function offCv(i) { var c = OFF[i] || (OFF[i] = document.createElement("canvas")); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } var x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.filter = "none"; x.clearRect(0, 0, W, H); return c; }
  function applyRot() {
    if (!photoSrc) { photo = null; return; }
    if (!rot) { photo = photoSrc; return; }
    var sw = photoSrc.width, sh = photoSrc.height, side = rot % 180 !== 0, c = document.createElement("canvas");
    c.width = side ? sh : sw; c.height = side ? sw : sh;
    var x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180); x.drawImage(photoSrc, -sw / 2, -sh / 2);
    photo = c;
  }
  try { var sv = JSON.parse(localStorage.getItem(DKEY) || "null"); if (sv) { st.mau = sv.mau === "vuong" ? "vuong" : "doc"; if (sv.nen && /^(ombrexanh|haidau|kinhmo|temmaybay|temtrang)$/.test(sv.nen)) st.nen = sv.nen; if (sv.tone === "cam") st.tone = "cam"; if (sv.pos === "tren" || sv.pos === "chiduoi") st.pos = sv.pos; if (sv.lay) Object.keys(LAY0).forEach(function (k) { if (typeof sv.lay[k] === "number") st.lay[k] = sv.lay[k]; }); st.kieu = sv.kieu || st.kieu; st.f = sv.f || {}; if (sv.on) st.on = sv.on; if (sv.tt) st.tt = sv.tt; if (sv.sp) st.sp = sv.sp; } } catch (e) {}
  root.querySelectorAll("[data-f]").forEach(function (el) { if (st.f[el.dataset.f] != null) el.value = st.f[el.dataset.f]; });
  if (!st.f.thang) { $('[data-f="thang"]').value = "10"; }

  function saveDraft() { try { localStorage.setItem(DKEY, JSON.stringify({ lay: st.lay, nen: st.nen, tone: st.tone, pos: st.pos, mau: st.mau, kieu: st.kieu, f: st.f, on: st.on, tt: st.tt, sp: st.sp })); } catch (e) {} }
  function readF() { root.querySelectorAll("[data-f]").forEach(function (el) { st.f[el.dataset.f] = el.value.trim(); }); }
  function isTem() { return /^tem/.test(st.nen); }
  // mẫu tem: ô ảnh gần vuông, nên mặc định giữ phần đầu bài (nơi có điểm)
  function temTop() { var y = $("[data-y]"); if (isTem() && +y.value === 0) y.value = 76; else if (!isTem() && +y.value === 76) y.value = 0; }
  function segSync() {
    root.querySelectorAll('[data-g="mau"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.mau); });
    root.querySelectorAll('[data-g="nen"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.nen); });
    root.querySelectorAll('[data-g="tone"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.tone); b.disabled = isTem(); });
    root.querySelectorAll('[data-g="pos"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.pos); b.disabled = st.nen === "haidau" || isTem(); });
    root.querySelectorAll('[data-g="kieu"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.kieu && !st.capEdited); });
  }
  function num(s) { var n = parseFloat(String(s || "").replace(",", ".")); return isNaN(n) ? null : n; }
  function fmtN(s) { return String(s || "").replace(".", ","); }

  // ---------- caption ----------
  function caption() {
    var f = st.f, ten = f.ten || "con", lop = f.lop ? " (" + f.lop + ")" : "", bai = f.bai || "bài kiểm tra", d = fmtN(f.diem) || "…", th = fmtN(f.thang || "10");
    var up = num(f.truoc) != null && num(f.diem) != null && num(f.diem) > num(f.truoc);
    var khen = f.khen || "Điểm số này là kết quả của cả quá trình con đi học đều, làm bài về nhà đầy đủ và không ngại hỏi lại chỗ chưa hiểu.";
    var out;
    if (st.kieu === "1") {
      out = (ten + lop + " – " + d + "/" + th + " điểm " + bai).toUpperCase() + "\n\n" +
        "Thêm một bạn nhỏ của lớp Ms có kết quả thật xứng đáng." + (up ? " Lần trước con được " + fmtN(f.truoc) + ", lần này đã lên " + d + " rồi." : "") + "\n\n" +
        khen + "\n\n" +
        "Ms tin là chăm từng chút mỗi buổi sẽ ra kết quả như vậy. Chúc mừng " + ten + "!";
    } else if (st.kieu === "2") {
      out = (up ? "TỪ " + fmtN(f.truoc) + " LÊN " + d + " ĐIỂM: HÀNH TRÌNH CỦA " + ten : "HÀNH TRÌNH ĐẾN " + d + " ĐIỂM CỦA " + ten).toUpperCase() + "\n\n" +
        (up ? "Lúc mới vào lớp, bài " + bai + " của " + ten + lop + " chỉ được " + fmtN(f.truoc) + " điểm. Hôm nay con mang về " + d + "/" + th + "." : ten + lop + " vừa mang về " + d + "/" + th + " điểm bài " + bai + ".") + "\n\n" +
        "Không có phép màu nào cả, chỉ là:\n" +
        "1. Học chắc từ vựng và ngữ pháp sau từng Unit\n" +
        "2. Làm bài đều đặn, sai chỗ nào sửa kỹ chỗ đó\n" +
        "3. Ms theo sát và nhắc con từng buổi\n\n" +
        khen + "\n\n" +
        "Chúc mừng con, Ms tự hào lắm!";
    } else {
      out = ("Chúc mừng " + ten + lop + " đạt " + d + "/" + th + " điểm " + bai).toUpperCase() + " 🎉\n\n" +
        "Hôm nay Ms nhận được tin " + ten + " đạt " + d + " điểm bài " + bai + (up ? ", tăng từ " + fmtN(f.truoc) + " lên " + d : "") + ". Ms vui thật sự!\n\n" +
        khen + "\n\n" +
        "Ở lớp Ms, mỗi bạn đều được:\n" +
        "1. Ôn và kiểm tra lại từ vựng, ngữ pháp sau từng Unit\n" +
        "2. Chữa bài kỹ từng lỗi sai\n" +
        "3. Ms theo sát tiến độ và trao đổi với ba mẹ thường xuyên\n\n" +
        "Chúc mừng con, cố gắng giữ phong độ ở bài tiếp theo nha!";
    }
    return out + "\n\n" + CTA + (window.FOOTER ? "\n\n" + window.FOOTER : "");
  }
  var bai = {};   // bài đang làm: {id, sig, cap, tieu, anh}; đổi ảnh hoặc "Làm bài cho bạn khác" thì sang bài mới
  function title() { var f = st.f; return "Chúc mừng " + (f.ten || "học sinh") + (fmtN(f.diem) ? " đạt " + fmtN(f.diem) + " điểm " : " · ") + (f.bai || "bài kiểm tra"); }
  function fillCap() { if (!st.capEdited) $("[data-cap]").value = caption(); }

  // ---------- vẽ ảnh ----------
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function fitText(t, font, max, size) { var s = size; do { cx.font = font.replace("#", s); if (cx.measureText(t).width <= max) break; s -= 2; } while (s > 18); return s; }
  function wrap(t, max) { var words = String(t).split(/\s+/), lines = [], ln = ""; words.forEach(function (w) { var test = ln ? ln + " " + w : w; if (cx.measureText(test).width > max && ln) { lines.push(ln); ln = w; } else ln = test; }); if (ln) lines.push(ln); return lines; }
  function center(t, y) { cx.textAlign = "center"; cx.fillText(t, W / 2, y); }
  // ---------- các mẫu nền ----------
  var BRAND, TAG, CTA1, CTA2, WEB = "msminhthu.com";
  function setTexts() {   // chữ cô sửa ở bước 4 (trống = chữ gốc)
    BRAND = st.tt.brand || TX0.brand; TAG = st.tt.tag || TX0.tag; CTA1 = st.tt.cta1 || TX0.cta1; CTA2 = st.tt.cta2 || TX0.cta2;
  }
  function on(k) { return st.on[k] !== false; }
  function gp(k) { return (st.sp && +st.sp[k]) || 0; }   // giãn dòng: khoảng cách thêm giữa dòng k và dòng phía trên
  var RED = "#D62828", SERIF = "Fraunces, Georgia, serif", SANS = "'Be Vietnam Pro', sans-serif";
  function ls(v) { if (cx.letterSpacing !== undefined) cx.letterSpacing = v + "px"; }
  function txt(t, x, y, font, color, align, sp) { cx.font = font; cx.fillStyle = color; cx.textAlign = align || "left"; ls(sp || 0); cx.fillText(t, x, y); ls(0); }
  function fitFont(t, tpl, max, size) { var s = fitText(t, tpl, max, size); return tpl.replace("#", s); }
  function shadow(c, b, oy) { cx.shadowColor = c; cx.shadowBlur = b; cx.shadowOffsetX = 0; cx.shadowOffsetY = oy || 0; }
  function noShadow() { cx.shadowColor = "transparent"; cx.shadowBlur = 0; cx.shadowOffsetY = 0; }
  function blob(x, y, r, color, blur) { cx.save(); if ("filter" in cx) cx.filter = "blur(" + blur + "px)"; cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); cx.restore(); }
  function logoAt(x, y, r, ring, ringW) {
    if (!logo) return;
    cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fillStyle = "#fff"; cx.fill(); cx.clip(); cx.drawImage(logo, x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 4); cx.restore();
    cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.strokeStyle = ring; cx.lineWidth = ringW || 3; cx.stroke();
  }
  function diamondLine(y, half, color) {
    cx.strokeStyle = color; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(W / 2 - half, y); cx.lineTo(W / 2 - 14, y); cx.moveTo(W / 2 + 14, y); cx.lineTo(W / 2 + half, y); cx.stroke();
    cx.fillStyle = color; cx.beginPath(); cx.moveTo(W / 2, y - 7); cx.lineTo(W / 2 + 7, y); cx.lineTo(W / 2, y + 7); cx.lineTo(W / 2 - 7, y); cx.closePath(); cx.fill();
  }
  function drawPhoto(x, y, w, h, radius, clipFn) {
    cx.save(); if (clipFn) clipFn(); else rr(x, y, w, h, radius); cx.clip();
    cx.fillStyle = "#fff"; cx.fillRect(x, y, w, h);
    if (photo) {
      var z = +$("[data-z]").value / 100, ox = +$("[data-x]").value / 100, oy = +$("[data-y]").value / 100;
      var s = Math.min(w / photo.width, h / photo.height) * z, dw = photo.width * s, dh = photo.height * s;
      cx.drawImage(photo, x + (w - dw) / 2 + ox * Math.abs(dw - w) / 2, y + (h - dh) / 2 + oy * Math.abs(dh - h) / 2, dw, dh);
    } else {
      cx.setLineDash([10, 10]); cx.strokeStyle = "#D9C9AE"; cx.lineWidth = 2; cx.strokeRect(x + 10, y + 10, w - 20, h - 20); cx.setLineDash([]);
      txt("Ảnh điểm của học sinh", x + w / 2, y + h / 2, "500 28px " + SANS, "#B9A88E", "center");
      txt("(bài kiểm tra · bảng điểm · giấy khen)", x + w / 2, y + h / 2 + 36, "400 20px " + SANS, "#B9A88E", "center");
    }
    cx.restore();
  }
  function badge(x, y, r, d, th, fill, ring, rot) {
    if (!d) return;
    cx.save(); cx.translate(x, y); if (rot) cx.rotate(rot);
    shadow("rgba(0,0,0,.18)", 18, 6); cx.beginPath(); cx.arc(0, 0, r + 8, 0, Math.PI * 2); cx.fillStyle = ring; cx.fill(); noShadow();
    cx.beginPath(); cx.arc(0, 0, r, 0, Math.PI * 2); cx.fillStyle = fill; cx.fill();
    cx.setLineDash([3, 7]); cx.beginPath(); cx.arc(0, 0, r - 10, 0, Math.PI * 2); cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 2; cx.stroke(); cx.setLineDash([]);
    cx.font = fitFont(d, "700 #px " + SERIF, r * 1.4, Math.round(r * 0.78)); cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.fillText(d, 0, r * 0.18);
    txt("/ " + th + " ĐIỂM", 0, r * 0.55, "600 " + Math.round(r * 0.19) + "px " + SANS, "#fff", "center", 1);
    cx.restore();
  }
  function info() {
    var f = st.f, th = fmtN(f.thang || "10");
    return { name: f.ten || "", d: fmtN(f.diem), th: th, meta: f.slogan || [f.lop, f.bai].filter(Boolean).join(" · "),
      line: f.slogan || [f.lop, f.bai].filter(Boolean).join(" · ") };
  }

  // ảnh tràn khung (cắt vừa khung), dùng cho các mẫu đè chữ lên ảnh
  var PB = null;
  function coverPhoto(x, y, w, h, blur) {
    var B0 = PB || { x: 0, y: 0, w: W, h: H };
    cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip();
    if (photo) {
      var z = +$("[data-z]").value / 100, ox = +$("[data-x]").value / 100, oy = +$("[data-y]").value / 100;
      var s0 = Math.max(B0.w / photo.width, B0.h / photo.height), s = s0 * z, dw = photo.width * s, dh = photo.height * s;
      if (z < 1 && !blur) { cx.save(); if ("filter" in cx) cx.filter = "blur(30px) brightness(1.05)"; cx.drawImage(photo, B0.x + (B0.w - photo.width * s0) / 2, B0.y + (B0.h - photo.height * s0) / 2, photo.width * s0, photo.height * s0); cx.restore(); }
      if (blur && "filter" in cx) cx.filter = "blur(" + blur + "px)";
      var pdx = B0.x + (B0.w - dw) / 2 + ox * (dw - B0.w) / 2, pdy = B0.y + (B0.h - dh) / 2 + oy * (dh - B0.h) / 2;
      cx.drawImage(photo, pdx, pdy, dw, dh);
      if (!blur) {
        PT = { dx: pdx, dy: pdy, dw: dw, dh: dh, bw: B0.w, bh: B0.h };
        if (masks.length) {
          var mk = offCv(0), mx = mk.getContext("2d");
          mx.lineCap = "round"; mx.lineJoin = "round"; mx.strokeStyle = "#000"; mx.fillStyle = "#000";
          masks.forEach(function (m) {
            var lw = m.r * 2 * dw; mx.lineWidth = lw; mx.shadowColor = "#000"; mx.shadowBlur = lw * 0.4;
            var p = m.pts.map(function (q) { return [pdx + q[0] * dw, pdy + q[1] * dh]; });
            mx.beginPath(); mx.moveTo(p[0][0], p[0][1]);
            if (p.length === 1) mx.lineTo(p[0][0] + 0.1, p[0][1]); else for (var i = 1; i < p.length; i++) mx.lineTo(p[i][0], p[i][1]);
            mx.stroke();
          });
          var bl = offCv(1), bx = bl.getContext("2d");
          if ("filter" in bx) bx.filter = "blur(" + Math.round(dw / 55) + "px)";
          bx.drawImage(photo, pdx, pdy, dw, dh); bx.filter = "none";
          bx.globalCompositeOperation = "destination-in"; bx.drawImage(mk, 0, 0); bx.globalCompositeOperation = "source-over";
          cx.drawImage(bl, 0, 0);
        }
        if (st.lay.wm > 0) {   // watermark chìm: chữ chéo lặp lại khắp ảnh
          cx.save(); cx.globalAlpha = st.lay.wm / 100; cx.fillStyle = "#fff"; cx.strokeStyle = "rgba(60,60,60,.55)"; cx.lineWidth = 1;
          cx.font = "600 30px " + SANS; cx.textAlign = "center"; cx.textBaseline = "middle";
          cx.translate(W / 2, H / 2); cx.rotate(-Math.PI / 7);
          var WM = "Ms. Minh Thư · 0966.101.957", gx = cx.measureText(WM).width + 110, gy = 150;
          for (var wy = -H, r = 0; wy <= H; wy += gy, r++) for (var wx = -W - (r % 2) * gx / 2; wx <= W + gx; wx += gx) { cx.strokeText(WM, wx, wy); cx.fillText(WM, wx, wy); }
          cx.restore();
        }
        boxes.forEach(function (b) {
          var x1 = pdx + Math.min(b.a[0], b.b[0]) * dw, y1 = pdy + Math.min(b.a[1], b.b[1]) * dh, x2 = pdx + Math.max(b.a[0], b.b[0]) * dw, y2 = pdy + Math.max(b.a[1], b.b[1]) * dh;
          cx.save(); cx.lineWidth = b.w * dw; cx.strokeStyle = "#E11D2A"; cx.lineJoin = "round"; cx.shadowColor = "rgba(0,0,0,.18)"; cx.shadowBlur = 6;
          cx.beginPath();
          if (b.t === "o") cx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.max(2, (x2 - x1) / 2), Math.max(2, (y2 - y1) / 2), 0, 0, Math.PI * 2);
          else { var r = Math.min(18 * dw / W, (x2 - x1) / 3, (y2 - y1) / 3); rr(x1, y1, x2 - x1, y2 - y1, Math.max(0, r)); }
          cx.stroke(); cx.restore();
        });
        if (maskOn && hover) { cx.save(); var hr = +$("[data-brush]").value / 2; cx.beginPath(); cx.arc(hover.x, hover.y, hr, 0, Math.PI * 2); cx.lineWidth = 3; cx.strokeStyle = "rgba(255,255,255,.9)"; cx.stroke(); cx.beginPath(); cx.arc(hover.x, hover.y, hr, 0, Math.PI * 2); cx.setLineDash([6, 6]); cx.strokeStyle = C.orange; cx.stroke(); cx.restore(); }
      }
    } else {
      var g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#E9E1D3"); g.addColorStop(1, "#CFC3B0"); cx.fillStyle = g; cx.fillRect(x, y, w, h);
      if (!blur) { txt("Thả ảnh điểm của học sinh vào đây", W / 2, H * 0.36, "500 32px " + SANS, "#8C7D66", "center"); txt(PB ? "(ảnh nằm trong con tem)" : "(ảnh tràn hết khung, chữ đè lên phần dưới)", W / 2, H * 0.36 + 42, "400 22px " + SANS, "#8C7D66", "center"); }
    }
    cx.restore();
  }
  function ombre(y0, y1, rgb, a0, a1, mid) {
    var g = cx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "rgba(" + rgb + "," + a0 + ")"); g.addColorStop(0.45, "rgba(" + rgb + "," + (mid != null ? mid : (a0 + a1) * 0.55) + ")"); g.addColorStop(1, "rgba(" + rgb + "," + a1 + ")");
    cx.fillStyle = g; cx.fillRect(0, y0, W, y1 - y0);
  }
  // dải ombre chỉ nằm sau chữ: đặc ngay sau chữ, mờ dần nhanh ra phía ảnh để ảnh vẫn rõ
  function band(edge, len, fromTop) {
    len = Math.max(1, len);
    if (fromTop) {
      var e1 = Math.min(H, edge + len), f = edge / e1, g = cx.createLinearGradient(0, 0, 0, e1);
      g.addColorStop(0, "rgba(" + LG + ",1)"); g.addColorStop(f, "rgba(" + LG + ",.9)");
      g.addColorStop(f + (1 - f) * 0.35, "rgba(" + LG + ",.4)"); g.addColorStop(f + (1 - f) * 0.7, "rgba(" + LG + ",.07)"); g.addColorStop(1, "rgba(" + LG + ",0)");
      cx.fillStyle = g; cx.fillRect(0, 0, W, e1);
    } else {
      var y0 = Math.max(0, edge - len), k = (edge - y0) / (H - y0), g2 = cx.createLinearGradient(0, y0, 0, H);
      g2.addColorStop(0, "rgba(" + LG + ",0)"); g2.addColorStop(k * 0.3, "rgba(" + LG + ",.07)"); g2.addColorStop(k * 0.65, "rgba(" + LG + ",.4)");
      g2.addColorStop(k, "rgba(" + LG + ",.9)"); g2.addColorStop(1, "rgba(" + LG + ",1)");
      cx.fillStyle = g2; cx.fillRect(0, y0, W, H - y0);
    }
  }
  // đo khối chữ chân ảnh (vẽ ẩn) rồi đặt ombre ngay sau chữ
  function footBand(o) {
    cx.save(); cx.globalAlpha = 0; var r = footText(o); cx.restore();
    var top = r + st.lay.by + o.s(8) - o.s(30);
    band(top, o.s(170) * st.lay.oh / 100, false);
  }
  function corner(sq, ring) {   // logo góc trái + điểm góc phải
    var I = info();
    var L = st.lay, lr = (sq ? 38 : 42) * L.ls / 100;
    shadow("rgba(0,0,0,.22)", 14, 4); logoAt(36 + lr + L.tx, 36 + lr + L.ty, lr, ring || "#fff", 3); noShadow();
  }
  function botS(s) { var k = st.lay.bs / 100; return function (v) { return s(v) * k; }; }
  function botShift(fn) { cx.save(); cx.translate(st.lay.bx, st.lay.by); fn(); cx.restore(); }
  function botStart(base, top) { var L = st.lay; var v = Math.max(0, H * (base - (L.bs / 100 - 1) * (top ? 0.16 : 0.28)) + Math.min(0, L.by)); return Math.max(0, H - (H - v) * (L.oh || 100) / 100); }
  // khối chữ chân ảnh: dòng chúc mừng, tên trung tâm, câu đồng hành, CTA, liên hệ (từ dưới lên)
  function footText(o) {
    var I = info(), y = H - o.pad, al = o.align || "center", x = al === "left" ? o.x : W / 2;
    if (on("cta2")) { txt(CTA2, x, y, "500 " + o.s(19) + "px " + SANS, o.c3, al); y -= o.s(36 + gp("cta2")); }
    if (on("cta1")) { txt(CTA1, x, y - o.s(4), "800 " + o.s(22) + "px " + SANS, ON_LIGHT.cta, al, 1.5); y -= o.s(50 + gp("cta1")); }
    else if (on("cta2")) y -= o.s(14 + gp("cta2"));
    if (!o.noBrand) {
      if (on("tag")) { txt(TAG, x, y, "italic 600 " + o.s(19) + "px " + SERIF, o.c2, al); y -= o.s(34 + gp("tag")); }
      if (!on("brand")) {}
      else if (o.logo) {   // logo nhỏ ngay trước tên trung tâm
        var bf = "700 " + o.s(36) + "px " + SERIF; cx.font = bf; var tw = cx.measureText(BRAND).width, lr2 = o.s(30), gap = o.s(14);
        var x0 = al === "left" ? x : x - (2 * lr2 + gap + tw) / 2;
        logoAt(x0 + lr2, y - o.s(12), lr2, o.ring, 2.5);
        txt(BRAND, x0 + 2 * lr2 + gap, y, bf, o.c1, "left");
        y -= o.s(44 + gp("brand"));
      } else { txt(BRAND, x, y, "700 " + o.s(36) + "px " + SERIF, o.c1, al); y -= o.s(44 + gp("brand")); }
    }
    if (I.line && on("line")) {
      cx.font = fitFont(I.line, "italic 600 #px " + SERIF, W - 2 * (o.x || 80), o.s(24)); cx.fillStyle = o.accentText || o.accent; cx.textAlign = al; cx.fillText(I.line, x, y);
      y -= o.s(36 + gp("line"));
    }
    return y;
  }
  var TONES = {
    xanh: { cta: "#D2560F", rgb: "225,239,214", ring: C.green, edge: "rgba(90,146,63,.35)", c1: C.greenDk, c2: "#4F6B43", c3: C.ink, accent: C.orange, accentText: C.greenDk, pill: C.orange, pillText: "#fff" },
    cam: { cta: "#2F6B1F", rgb: "253,229,211", ring: C.orange, edge: "rgba(232,116,47,.38)", c1: "#A9480C", c2: "#7E5536", c3: C.ink, accent: C.green, accentText: C.greenDk, pill: C.greenDk, pillText: "#fff" }
  };
  var LG = TONES.xanh.rgb, ON_LIGHT = TONES.xanh;
  function opt(o) { var r = {}; Object.keys(ON_LIGHT).forEach(function (k) { r[k] = ON_LIGHT[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
  function topBrand(sq, s) {
    var L = st.lay, k = L.ts / 100, lr = (sq ? 38 : 42) * L.ls / 100;
    var cy = 36 + lr + L.ty, tx = 36 + 2 * lr + 22 + L.tx;
    band(Math.max(36 + 2 * lr + L.ty, cy + s(40) * k) + 14, s(120) * L.oht / 100, true);
    corner(sq, ON_LIGHT.ring);
    if (on("brand")) txt(BRAND, tx, cy - 4 * k, "700 " + s(34) * k + "px " + SERIF, ON_LIGHT.c1);
    if (on("tag")) txt(TAG, tx, cy - 4 * k + (s(32) + s(gp("tag"))) * k, "italic 600 " + s(18) * k + "px " + SERIF, ON_LIGHT.c2);
  }
  var NEN = {
    // 1. Ombre ở chân ảnh
    ombrexanh: function (sq) {
      coverPhoto(0, 0, W, H);
      var s = function (v) { return Math.round(v * (sq ? 0.9 : 1)); };
      var top = st.pos === "tren";
      var only = st.pos === "chiduoi";
      var fo = opt({ s: botS(s), pad: s(44), noBrand: top, logo: only });
      footBand(fo);
      if (top) topBrand(sq, s); else if (!only) corner(sq, ON_LIGHT.ring);
      botShift(function () { footText(fo); });
    },
    // 2. Ombre trên + dưới: tên trung tâm ở trên, lời mời ở dưới
    haidau: function (sq) {
      coverPhoto(0, 0, W, H);
      var s = function (v) { return Math.round(v * (sq ? 0.9 : 1)); }, L = st.lay, k = L.ts / 100;
      var lr = s(38) * L.ls / 100, cy = 32 + lr + L.ty, by = cy + lr + s(50) * k;
      band(by + s(42) * k + 14, s(120) * L.oht / 100, true);
      var fo = opt({ s: botS(s), pad: s(44), noBrand: true });
      footBand(fo);
      logoAt(W / 2 + L.tx, cy, lr, ON_LIGHT.ring, 3);
      if (on("brand")) txt(BRAND, W / 2 + L.tx, by, "700 " + s(36) * k + "px " + SERIF, ON_LIGHT.c1, "center");
      if (on("tag")) txt(TAG, W / 2 + L.tx, by + (s(34) + s(gp("tag"))) * k, "italic 600 " + s(19) * k + "px " + SERIF, ON_LIGHT.c2, "center");
      botShift(function () { footText(fo); });
    },
    // 3. Khung kính mờ ở chân ảnh, căn trái
    kinhmo: function (sq) {
      coverPhoto(0, 0, W, H);
      var s = function (v) { return Math.round(v * (sq ? 0.9 : 1)); }, I = info(), L = st.lay;
      var top = st.pos === "tren";
      if (top) topBrand(sq, s);
      var ph = (s(262) - s(I.line && on("line") ? 0 : 36) - (top ? s(78) : s(on("brand") ? 0 : 44) + s(on("tag") ? 0 : 34)) - s(on("cta1") ? 0 : 36) - s(on("cta2") ? 0 : 36) + s((I.line && on("line") ? gp("line") : 0) + (top ? 0 : (on("brand") ? gp("brand") : 0) + (on("tag") ? gp("tag") : 0)) + (on("cta1") ? gp("cta1") : 0) + (on("cta2") ? gp("cta2") : 0))) * L.bs / 100, py = H - 40 - ph + L.by, px = 40, pw = W - 80;
      shadow("rgba(40,70,30,.18)", 24, 6); cx.fillStyle = "#fff"; rr(px, py, pw, ph, 28); cx.fill(); noShadow();
      cx.save(); rr(px, py, pw, ph, 28); cx.clip(); coverPhoto(px, py, pw, ph, 22); cx.fillStyle = "rgba(" + LG + ",.82)"; cx.fillRect(px, py, pw, ph); cx.restore();
      cx.strokeStyle = ON_LIGHT.edge; cx.lineWidth = 1.5; rr(px, py, pw, ph, 28); cx.stroke();
      if (!top && st.pos !== "chiduoi") corner(sq, ON_LIGHT.ring);
      cx.save(); rr(px, py, pw, ph, 28); cx.clip();
      botShift(function () { footText(opt({ s: botS(s), pad: 40 + s(30) * L.bs / 100, align: "left", x: px + 36, noBrand: top, logo: st.pos === "chiduoi" })); });
      cx.restore();
    }
  };
  // 4–5. Con tem viền răng cưa + dấu bưu điện (Ms chọn 2026-12-28)
  function temPath(x, y, w, h, r, nx, ny) {
    var i, m; cx.beginPath(); cx.moveTo(x, y);
    for (i = 0; i < nx; i++) { m = x + (i + .5) * w / nx; cx.lineTo(m - r, y); cx.arc(m, y, r, Math.PI, 0, true); } cx.lineTo(x + w, y);
    for (i = 0; i < ny; i++) { m = y + (i + .5) * h / ny; cx.lineTo(x + w, m - r); cx.arc(x + w, m, r, -Math.PI / 2, Math.PI / 2, true); } cx.lineTo(x + w, y + h);
    for (i = nx - 1; i >= 0; i--) { m = x + (i + .5) * w / nx; cx.lineTo(m + r, y + h); cx.arc(m, y + h, r, 0, Math.PI, true); } cx.lineTo(x, y + h);
    for (i = ny - 1; i >= 0; i--) { m = y + (i + .5) * h / ny; cx.lineTo(x, m + r); cx.arc(x, m, r, Math.PI / 2, -Math.PI / 2, true); } cx.closePath();
  }
  function dauBuuDien(x, y, k) {
    var DG = "#2F5F22"; cx.save(); cx.translate(x, y); cx.rotate(-.16); cx.scale(k, k);
    cx.beginPath(); cx.arc(0, 0, 122, 0, 7); cx.fillStyle = "#fff"; cx.fill(); cx.strokeStyle = DG; cx.lineWidth = 5; cx.stroke();
    cx.beginPath(); cx.arc(0, 0, 82, 0, 7); cx.lineWidth = 2.5; cx.stroke();
    var f = "600 23px " + SANS; cx.font = f; var ch = Array.from(BRAND), ws = ch.map(function (q) { return cx.measureText(q).width + 2.5; }), tw = ws.reduce(function (a, b) { return a + b; }, 0), sc = Math.min(1 / 94, 4 / tw), a = -tw * sc / 2;
    ch.forEach(function (q, i) { cx.save(); cx.rotate(a + ws[i] * sc / 2); txt(q, 0, -94, f, DG, "center"); cx.restore(); a += ws[i] * sc; });
    for (var i = -2; i <= 2; i++) { cx.beginPath(); cx.arc(102 * Math.sin(Math.PI + i * .2), -102 * Math.cos(Math.PI + i * .2), 3, 0, 7); cx.fillStyle = DG; cx.fill(); }
    if (logo) { cx.beginPath(); cx.arc(0, 0, 72, 0, 7); cx.clip(); cx.drawImage(logo, -83.5, -83.5, 167, 167); }
    cx.restore();
  }
  function tem(o) {
    var DG = "#2F5F22", OR = "#C4500F", I = info(), L = st.lay, x = 80, y = 58, w = 920, h = H - 296;
    cx.fillStyle = o.bg; cx.fillRect(0, 0, W, H);
    if (o.soc) {   // viền sọc phong bì máy bay
      cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.rect(26, 26, W - 52, H - 52); cx.clip("evenodd");
      for (var i = -30; i < 44; i++) { var sx = i * 62; cx.beginPath(); cx.moveTo(sx, 0); cx.lineTo(sx + 38, 0); cx.lineTo(sx + 38 + H * .6, H); cx.lineTo(sx + H * .6, H); cx.closePath(); cx.fillStyle = i % 2 ? "#7DB85C" : "#F0843F"; cx.fill(); }
      cx.restore();
    }
    temPath(x, y, w, h, 13, 23, Math.round(h / 40)); cx.fillStyle = o.tem;
    shadow(o.bong, 46, 24); cx.fill(); shadow(o.bong, 8, 4); cx.fill(); noShadow();
    PB = { x: 126, y: 104, w: 828, h: h - 208 };
    try { coverPhoto(PB.x, PB.y, PB.w, PB.h); } finally { PB = null; }
    if (I.line && on("line")) {   // "Lớp 9 · Kiểm tra…" → tên bài lớn, lớp nhỏ ở dưới
      var p = I.line.split(/\s*·\s*/), nho = p.length > 1 ? p.shift() : "", lon = p.join(" · "), by = y + h;
      txt(lon, 128, by - (nho ? 88 : 66), fitFont(lon, "600 #px " + SERIF, 560, 42), DG);
      if (nho) txt(nho, 128, by - 42, "600 28px " + SANS, OR);
    }
    dauBuuDien(832, y + h - 148, Math.min(1.15, L.ls / 100));
    botShift(function () {
      var k = L.bs / 100, by = H - 60, c1 = st.tt.cta1 || "Kiểm tra đầu vào & học thử miễn phí", c2 = st.tt.cta2 || "0966.101.957", c2w = 0;
      if (on("cta2")) { var f2 = fitFont(c2, "700 #px " + SANS, on("cta1") ? 420 : 920, Math.round(34 * k)); cx.font = f2; c2w = cx.measureText(c2).width; txt(c2, on("cta1") ? 1000 : 80, by, f2, OR, on("cta1") ? "right" : "left"); }
      if (on("cta1")) txt(c1, 80, by, fitFont(c1, "500 #px " + SANS, 890 - c2w, Math.round(27 * k)), "#3A4A33");
      if (on("cta1") || on("cta2")) by -= (52 + Math.max(gp("cta1"), gp("cta2"))) * k;
      if (on("tag")) { txt(TAG, 80, by, fitFont(TAG, "600 #px " + SANS, 920, Math.round(28 * k)), OR); by -= (46 + gp("tag")) * k; }
      if (on("brand")) txt(BRAND, 80, by, fitFont(BRAND, "600 #px " + SERIF, 920, Math.round(54 * k)), DG);
    });
  }
  NEN.temmaybay = function () { tem({ bg: "#FFFEFA", tem: "#FFF8E8", bong: "rgba(107,90,58,.22)", soc: true }); };
  NEN.temtrang = function () { tem({ bg: "#FFFFFF", tem: "#DFF1D0", bong: "rgba(63,110,42,.25)" }); };
  function draw() {
    setTexts(); ON_LIGHT = TONES[st.tone] || TONES.xanh; LG = ON_LIGHT.rgb;
    var sq = st.mau === "vuong"; H = sq ? 1080 : 1350; if (cv.height !== H) cv.height = H;
    cx.save(); cx.textBaseline = "alphabetic"; noShadow(); ls(0);
    (NEN[st.nen] || NEN.ombrexanh)(sq);
    cx.restore();
  }

  function refresh() { readF(); segSync(); txSync(); draw(); fillCap(); saveDraft(); }

  // ---------- sự kiện ----------
  // ô Lớp / Bài kiểm tra đổi thì dòng chữ trên ảnh đổi theo
  (function () {   // mở trang: dòng chữ trên ảnh thiếu tên bài thì ghép lại
    var sl = $('[data-f="slogan"]'), lop = $('[data-f="lop"]').value.trim(), bai = $('[data-f="bai"]').value.trim();
    if (bai && sl.value.trim() && sl.value.indexOf(bai) < 0) { sl.value = [lop, bai].filter(Boolean).join(" · "); st.f.slogan = sl.value; }
  })();
  var prevLB = { lop: $('[data-f="lop"]').value.trim(), bai: $('[data-f="bai"]').value.trim() };
  ["lop", "bai"].forEach(function (k) {
    $('[data-f="' + k + '"]').addEventListener("input", function (e) {
      var sl = $('[data-f="slogan"]'), nv = e.target.value.trim(), ov = prevLB[k];
      var lop = $('[data-f="lop"]').value.trim(), bai = $('[data-f="bai"]').value.trim();
      if (ov && sl.value.indexOf(ov) >= 0) sl.value = sl.value.replace(ov, nv).replace(/^[s·-]+|[s·-]+$/g, "");
      else sl.value = [lop, bai].filter(Boolean).join(" · ");
      prevLB[k] = nv;
    });
  });
  root.querySelectorAll("[data-f]").forEach(function (el) { el.addEventListener("input", refresh); });
  function txSync() {
    root.querySelectorAll("[data-txr]").forEach(function (r) {
      var k = r.dataset.txr, t = r.querySelector("input[type=text]");
      r.querySelector("input[type=checkbox]").checked = on(k); r.classList.toggle("off", !on(k));
      var rg = r.querySelector(".dm-sp input"); rg.value = gp(k); r.querySelector(".dm-sp b").textContent = (gp(k) > 0 ? "+" : "") + gp(k);
      if (document.activeElement !== t) t.value = k === "line" ? ($('[data-f="slogan"]').value || "") : (st.tt[k] || "");
    });
  }
  root.querySelectorAll("[data-txr]").forEach(function (r) {
    var k = r.dataset.txr, t = r.querySelector("input[type=text]"), c = r.querySelector("input[type=checkbox]");
    c.addEventListener("change", function () { st.on[k] = c.checked; refresh(); });
    r.querySelector(".dm-sp input").addEventListener("input", function (e) { st.sp[k] = +e.target.value; refresh(); });
    r.querySelector(".dm-sp button").addEventListener("click", function () { st.sp[k] = 0; refresh(); });
    t.addEventListener("input", function () {
      if (k === "line") $('[data-f="slogan"]').value = t.value; else st.tt[k] = t.value.trim();
      refresh();
    });
  });
  root.querySelectorAll('[data-g="mau"] button').forEach(function (b) { b.addEventListener("click", function () { st.mau = b.dataset.v; refresh(); }); });
  root.querySelectorAll('[data-g="nen"] button').forEach(function (b) { b.addEventListener("click", function () { st.nen = b.dataset.v; temTop(); refresh(); }); });
  root.querySelectorAll('[data-g="tone"] button').forEach(function (b) { b.addEventListener("click", function () { st.tone = b.dataset.v; refresh(); }); });
  root.querySelectorAll('[data-g="pos"] button').forEach(function (b) { b.addEventListener("click", function () { st.pos = b.dataset.v; refresh(); }); });
  root.querySelectorAll('[data-g="kieu"] button').forEach(function (b) { b.addEventListener("click", function () { st.kieu = b.dataset.v; st.capEdited = false; refresh(); }); });
  $("[data-cap]").addEventListener("input", function () { st.capEdited = true; segSync(); });
  ["[data-z]", "[data-x]", "[data-y]"].forEach(function (s) { $(s).addEventListener("input", draw); });

  function loadPhoto(file) {
    if (!file || !/^image\//.test(file.type)) { B.toast("Chỉ nhận file ảnh nha"); return; }
    var r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { bai = {}; photoSrc = im; rot = 0; masks = []; boxes = []; applyRot(); phctl(false); $("[data-z]").value = 100; $("[data-x]").value = 0; $("[data-y]").value = 0; temTop(); refresh(); }; im.src = r.result; };
    r.readAsDataURL(file);
  }
  var drop = $("[data-drop]"), fin = $("[data-file]");
  drop.addEventListener("click", function () { fin.click(); });
  fin.addEventListener("change", function () { if (fin.files[0]) loadPhoto(fin.files[0]); fin.value = ""; });
  drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("on"); });
  drop.addEventListener("dragleave", function () { drop.classList.remove("on"); });
  drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("on"); if (e.dataTransfer.files[0]) loadPhoto(e.dataTransfer.files[0]); });
  document.addEventListener("paste", function (e) {
    if (root.hidden) return;
    var it = [].slice.call((e.clipboardData || {}).items || []).find(function (i) { return /^image\//.test(i.type); });
    if (it) { e.preventDefault(); loadPhoto(it.getAsFile()); }
  });
  $("[data-rot]").addEventListener("click", function () { if (!photoSrc) return; rot = (rot + 90) % 360; masks = []; boxes = []; boxes = []; applyRot(); $("[data-x]").value = 0; $("[data-y]").value = 0; temTop(); draw(); });
  function cvPt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function setBox(t) {
    boxOn = t; if (t && maskOn) setMask(false);
    root.querySelectorAll("[data-box]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.box === t); });
    $("[data-bhint]").hidden = !t; cv.style.cursor = t ? "crosshair" : "grab";
  }
  root.querySelectorAll("[data-box]").forEach(function (b) { b.addEventListener("click", function () { if (!photo) { B.toast("Thêm ảnh trước rồi mới vẽ khung nha"); return; } setBox(boxOn === b.dataset.box ? "" : b.dataset.box); }); });
  $("[data-bundo]").addEventListener("click", function () { boxes.pop(); draw(); });
  $("[data-bclr]").addEventListener("click", function () { boxes = []; draw(); });
  function setMask(on) { if (on && boxOn) setBox(""); maskOn = on; hover = null; if (!on) redraw(); $("[data-mask]").setAttribute("aria-pressed", on); $("[data-mhint]").hidden = !on; cv.style.cursor = on ? "crosshair" : "grab"; }
  $("[data-mask]").addEventListener("click", function () { if (!photo) { B.toast("Thêm ảnh trước rồi mới che nha"); return; } setMask(!maskOn); });
  $("[data-mundo]").addEventListener("click", function () { masks.pop(); draw(); });
  $("[data-mclr]").addEventListener("click", function () { masks = []; draw(); });
  var pan = null, pinch = null, touches = {};
  function clampV(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function setZ(v) { var z = $("[data-z]"); z.value = clampV(Math.round(v), +z.min, +z.max); draw(); }
  cv.addEventListener("pointerdown", function (e) {
    if (maskOn || boxOn || !photo || !PT) return; e.preventDefault(); touches[e.pointerId] = cvPt(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    var ids = Object.keys(touches);
    if (ids.length === 2) { var a = touches[ids[0]], b = touches[ids[1]]; pan = null; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: +$("[data-z]").value }; }
    else { var p = touches[ids[0]]; pan = { x: p.x, y: p.y, ox: +$("[data-x]").value, oy: +$("[data-y]").value, ex: (PT.dw - PT.bw) / 2, ey: (PT.dh - PT.bh) / 2 }; }
  });
  cv.addEventListener("pointermove", function (e) {
    if (maskOn || boxOn || !touches[e.pointerId]) return; touches[e.pointerId] = cvPt(e);
    var ids = Object.keys(touches);
    if (pinch && ids.length === 2) { var a = touches[ids[0]], b = touches[ids[1]]; setZ(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / (pinch.d || 1)); return; }
    if (pan) {
      var p = touches[e.pointerId];
      if (Math.abs(pan.ex) > 1) $("[data-x]").value = clampV(Math.round(pan.ox + (p.x - pan.x) / pan.ex * 100), -100, 100);
      if (Math.abs(pan.ey) > 1) $("[data-y]").value = clampV(Math.round(pan.oy + (p.y - pan.y) / pan.ey * 100), -100, 100);
      redraw();
    }
  });
  function endPan(e) { delete touches[e.pointerId]; if (Object.keys(touches).length < 2) pinch = null; if (!Object.keys(touches).length) pan = null; }
  cv.addEventListener("pointerup", endPan); cv.addEventListener("pointercancel", endPan);
  cv.addEventListener("wheel", function (e) { if (!photo || maskOn || boxOn) return; e.preventDefault(); setZ(+$("[data-z]").value * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); }, { passive: false });
  cv.style.touchAction = "none"; cv.style.cursor = "grab";
  function laySync() { root.querySelectorAll("[data-l]").forEach(function (el) { el.value = st.lay[el.dataset.l]; }); }
  laySync();
  root.querySelectorAll("[data-l]").forEach(function (el) { el.addEventListener("input", function () { st.lay[el.dataset.l] = +el.value; saveDraft(); redraw(); }); });
  $("[data-lreset]").addEventListener("click", function () { st.lay = Object.assign({}, LAY0); laySync(); saveDraft(); draw(); });
  $("[data-fit]").addEventListener("click", function () { $("[data-z]").value = 100; $("[data-x]").value = 0; $("[data-y]").value = 0; temTop(); draw(); });
  var raf = 0; function redraw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
  function toPhoto(p) { return [(p.x - PT.dx) / PT.dw, (p.y - PT.dy) / PT.dh]; }
  cv.addEventListener("pointerdown", function (e) {
    if (!boxOn || !PT) return; e.preventDefault(); var q = toPhoto(cvPt(e));
    boxing = { t: boxOn, a: q, b: q, w: +$("[data-bw]").value / PT.dw }; boxes.push(boxing);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {} redraw();
  });
  cv.addEventListener("pointermove", function (e) { if (boxing && PT) { boxing.b = toPhoto(cvPt(e)); redraw(); } });
  function endBox() { if (boxing && Math.abs(boxing.a[0] - boxing.b[0]) * PT.dw < 8 && Math.abs(boxing.a[1] - boxing.b[1]) * PT.dh < 8) boxes.pop(); boxing = null; redraw(); }
  cv.addEventListener("pointerup", endBox); cv.addEventListener("pointercancel", endBox);
  cv.addEventListener("pointerdown", function (e) {
    if (!maskOn || !PT) return; e.preventDefault(); var p = cvPt(e); hover = p;
    painting = { r: (+$("[data-brush]").value / 2) / PT.dw, pts: [toPhoto(p)] }; masks.push(painting);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {} redraw();
  });
  cv.addEventListener("pointermove", function (e) {
    if (!maskOn) return; var p = cvPt(e); hover = p;
    if (painting && PT) { var q = toPhoto(p), l = painting.pts[painting.pts.length - 1]; if (Math.abs(q[0] - l[0]) * PT.dw + Math.abs(q[1] - l[1]) * PT.dh > 3) painting.pts.push(q); }
    redraw();
  });
  function endPaint() { painting = null; redraw(); }
  cv.addEventListener("pointerup", endPaint); cv.addEventListener("pointercancel", endPaint);
  cv.addEventListener("pointerleave", function () { if (!painting) { hover = null; redraw(); } });
  $("[data-rmph]").addEventListener("click", function () { bai = {}; photoSrc = null; photo = null; rot = 0; masks = []; boxes = []; phctl(true); refresh(); });

  function fileName() { var s = (st.f.ten || "hoc-sinh").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""); return "diem-" + s.toLowerCase() + ".png"; }
  function getBlob() { return new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(b) : no(); }, "image/png"); }); }
  function needInfo() { if (!st.f.ten || !st.f.diem) { B.toast("Cô gõ tên và điểm của con trước nha"); ($(st.f.ten ? '[data-f="diem"]' : '[data-f="ten"]')).focus(); return true; } return false; }

  $("[data-dl]").addEventListener("click", async function () {
    if (needInfo()) return;
    var blob = await getBlob(), dl = B.dl();
    if (dl) { try { await dl.save({ filename: fileName(), data: blob }); B.toast("Đã tải ảnh ✓"); return; } catch (e) {} }
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
  function capNow() { return $("[data-cap]").value.replace(/\s+$/, ""); }
  // lưu bài vào Backup: cùng một bài thì cập nhật bài cũ, không tạo bài trùng. Trả về "moi" | "sua" | "cu" | "loi"
  var hangLuu = Promise.resolve(), saveBtn = null;
  function luuBai(b, anh, tieu, cap) {
    var nut = function (t, khoa) { if (saveBtn) { saveBtn.textContent = t; saveBtn.disabled = khoa; } };
    var p = hangLuu.then(async function () {
      nut("Đang lưu…", true);
      try {
        var db = B.db(), as = B.assets(), now = new Date().toISOString(), blob = anh ? await anh : null, sig = b.sig, cu = null;
        if (blob) { var a = new Uint8Array(await blob.arrayBuffer()), h = 5381; for (var i = 0; i < a.length; i++) h = (h * 33 ^ a[i]) | 0; sig = a.length + ":" + h; }
        if (b.id) { var d = await db.collection("mine").doc(b.id).get(); cu = d.exists ? d.data() : null; }
        var id = cu ? b.id : "m-" + Date.now().toString(36), doiAnh = !cu || sig !== b.sig;
        if (cu && !doiAnh && cap === b.cap && tieu === b.tieu) { nut("✓ Đã lưu vào Backup", false); return "cu"; }
        if (doiAnh && blob && as) {
          var r = await as.upload(new File([blob], fileName(), { type: "image/png" })), ds = [];
          if (cu) { var ph = await db.collection("myphotos").doc(id).get(); ds = ((ph.exists && ph.data().list) || []).filter(function (x) { return x.id !== b.anh; }); }
          await db.collection("myphotos").doc(id).set({ list: [{ id: r.id, url: r.url }].concat(ds), at: now });   // giữ ảnh Ms thêm riêng
          b.anh = r.id;
        }
        if (cu) { var n = Object.assign({}, cu); if (tieu !== b.tieu) n.title = tieu; if (cap !== b.cap) n.caption = cap; await db.collection("mine").doc(id).set(n); }   // giữ ngày đã xếp
        else await db.collection("mine").doc(id).set({ date: "", time: "", title: tieu, platform: "fbzalo", pillar: "brand", format: "Bài viết", caption: cap, kind: "diem", at: now });
        b.id = id; b.sig = sig; b.cap = cap; b.tieu = tieu;
        nut("✓ Đã lưu vào Backup", false); return cu ? "sua" : "moi";
      } catch (er) { luuBai.loi = er; nut("💾 Lưu vào Backup", false); return "loi"; }
    });
    hangLuu = p.then(function () { setTimeout(function () { if (saveBtn && !saveBtn.disabled) saveBtn.textContent = "💾 Lưu vào Backup"; }, 2500); });
    return p;
  }
  async function copyImg() {
    if (!photo) { B.toast("Thêm ảnh bài kiểm tra trước nha"); return; }
    var b0 = bai, t0 = title(), c0 = capNow(), anh = getBlob(), bl; anh.catch(function () {});
    try {
      if (!navigator.clipboard || !window.ClipboardItem) throw 0;
      try { await navigator.clipboard.write([new ClipboardItem({ "image/png": anh })]); }
      catch (e1) { bl = await anh; await navigator.clipboard.write([new ClipboardItem({ "image/png": bl })]); }
    } catch (e) { B.toast("Trình duyệt chưa cho chép ảnh ở đây, cô bấm ⬇ Tải ảnh nha"); return; }
    B.toast("Đã chép ảnh ✓ Mở Zalo / Facebook bấm Ctrl+V để dán");
    if (!B.db() || !B.canWrite()) return;
    var kq = await luuBai(b0, anh, t0, c0);
    if (kq === "moi") B.toast("Đã chép ảnh ✓ và tự lưu vào Backup ✓");
    else if (kq === "sua") B.toast("Đã chép ảnh ✓ và cập nhật bài trong Backup ✓");
    else if (kq === "cu") B.toast("Đã chép ảnh ✓ Bài này đã có trong Backup");
    else B.toast("Đã chép ảnh ✓ nhưng chưa lưu được, Ms bấm 💾 Lưu vào Backup nha");
  }
  $("[data-cpimg]").addEventListener("click", copyImg);
  document.addEventListener("keydown", function (e) {
    if (root.hidden || !(e.ctrlKey || e.metaKey) || (e.key || "").toLowerCase() !== "c") return;
    var a = document.activeElement, tag = a && a.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || (a && a.isContentEditable)) return;
    var sel = window.getSelection && String(window.getSelection()); if (sel) return;
    e.preventDefault(); copyImg();
  });
  $("[data-copy]").addEventListener("click", function () {
    var t = $("[data-cap]").value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { B.toast("Đã chép caption ✓"); if (bai.id && B.db() && B.canWrite() && capNow() !== bai.cap) luuBai(bai, null, title(), capNow()).then(function (k) { if (k === "sua") B.toast("Đã chép caption ✓ và cập nhật bài trong Backup ✓"); }); }, function () { $("[data-cap]").select(); B.toast("Nhấn Ctrl+C để chép nha"); });
  });
  saveBtn = $("[data-save]");
  saveBtn.addEventListener("click", async function () {
    if (needInfo()) return;
    if (!B.db() || !B.canWrite()) { B.toast("Mở trang trong Claude để lưu nhé"); return; }
    var k = await luuBai(bai, getBlob(), title(), capNow());
    B.toast(k === "moi" ? "Đã lưu vào Backup ✓ Kéo bài vào ngày đăng ở tab Lịch đăng nha" : k === "sua" ? "Đã cập nhật bài trong Backup ✓" : k === "cu" ? "Bài này đã có trong Backup rồi ✓" : "Chưa lưu được" + (luuBai.loi && luuBai.loi.code === "too_large" ? " (ảnh quá lớn)" : "") + ", cô thử lại nha");
  });
  $("[data-reset]").addEventListener("click", function () {
    ["ten", "diem", "truoc", "khen", "slogan"].forEach(function (k) { var el = $('[data-f="' + k + '"]'); if (el) el.value = ""; });
    bai = {}; photoSrc = null; photo = null; rot = 0; masks = []; boxes = []; phctl(true); st.capEdited = false; refresh(); $('[data-f="ten"]').focus();
  });

  // ---------- khởi động ----------
  var lg = new Image(); lg.onload = function () { logo = lg; draw(); }; lg.src = "assets/logo.png";
  refresh();
  if (document.fonts && document.fonts.load) {
    Promise.all(["700 60px Fraunces", "italic 700 38px Fraunces", "112px 'Great Vibes'", "600 30px 'Be Vietnam Pro'"].map(function (f) { return document.fonts.load(f).catch(function () {}); }))
      .then(function () { return document.fonts.ready; }).then(draw);
  }
})();
