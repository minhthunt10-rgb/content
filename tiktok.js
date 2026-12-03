// Thẻ TikTok: hiển thị bảng "Video tuần" (vteam.js).
(function () {
  const box = document.getElementById("v-tiktok"); if (!box) return;
  box.replaceChildren();
  if (window.VTEAM) box.appendChild(window.VTEAM);
})();
