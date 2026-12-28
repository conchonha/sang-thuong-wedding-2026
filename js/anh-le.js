// Dùng chung cho le-nap-tai.html và le-thanh-hon.html. Cấu hình từng trang nằm trong window.TRANG ở file .html
const { ten: TEN, nho: NHO, net: NET, goc: GOC, youtube: YOUTUBE_ID, chuong: CHUONG } = window.TRANG;
const anhs = window.ANH_LE, $ = s => document.querySelector(s);
const main = $('main'), nav = $('.muc');

nav.innerHTML = '<a href="#video">Video</a>';
$('.phim button').onclick = () => {
  const v = document.createElement('iframe');
  v.src = `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0&playsinline=1`;
  v.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; v.allowFullscreen = true;
  v.referrerPolicy = 'strict-origin-when-cross-origin'; v.title = `Video ${TEN}`;
  $('.phim').replaceChildren(v); v.focus();
};

CHUONG.forEach((c, k) => {
  const het = CHUONG[k + 1]?.tu ?? '~';
  const ds = anhs.map((a, i) => [i, ...a]).filter(a => a[1] >= c.tu && a[1] < het);
  nav.insertAdjacentHTML('beforeend', `<a href="#${c.id}">${c.ten}</a>`);
  main.insertAdjacentHTML('beforeend', `<section class="chuong" id="${c.id}"><header><h2>${c.ten}</h2><p>${ds.length} ảnh</p></header><div class="luoi">${
    ds.map(([i, f, w, h]) => `<button data-i="${i}" style="--r:${(w / h).toFixed(4)}" aria-label="Mở ảnh ${i + 1}"><img src="${NHO + f}" alt="" loading="lazy" decoding="async"></button>`).join('')
  }</div></section>`);
});

// Kho ảnh có thể tạm chặn khi quá đông: thử tải lại thumbnail lỗi, tối đa 3 lần
main.addEventListener('error', e => {
  const im = e.target, n = +(im.dataset.thu ?? 0);
  if (im.tagName !== 'IMG' || !im.closest('.luoi') || n >= 3) return;
  im.dataset.thu = n + 1;
  setTimeout(() => { im.src = im.src; }, 4000 * (n + 1));
}, true);

// Đánh dấu chương đang xem
const secs = [...document.querySelectorAll('.chuong')];
let dangXem;
const danhDau = () => {
  const s = secs.findLast(s => s.getBoundingClientRect().top < innerHeight * .4);
  if (s === dangXem) return;
  dangXem = s;
  for (const a of nav.children) {
    const on = !!s && a.hash === '#' + s.id;
    on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2 });
  }
};
addEventListener('scroll', danhDau, { passive: true }); danhDau();

// ── Xem ảnh lớn: hiện bản nhỏ ngay, tải bản nét rồi thay vào ──
const dlg = $('dialog'), khung = $('.khung'), anh = $('#anh'), tt = $('#tt');
let i = 0, z = 1, x = 0, y = 0, tai = null, cho = 0;
const ve = () => {
  const mx = khung.clientWidth * (z - 1) / 2, my = khung.clientHeight * (z - 1) / 2;
  x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  anh.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  khung.classList.toggle('to', z > 1);
};
const phong = (moi, cx, cy) => {   // giữ nguyên điểm dưới ngón tay/chuột
  const r = khung.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
  moi = Math.max(1, Math.min(8, moi));
  x = px - (px - x) * moi / z; y = py - (py - y) * moi / z; z = moi; ve();
  if (z > 1.2) taiGoc();
};
const huyTai = () => { clearTimeout(cho); if (tai) { tai.onload = tai.onerror = null; tai.src = ''; tai = null; } };
const thayAnh = (url, xong, loi) => {
  huyTai();
  const im = tai = new Image();
  im.onload = () => { tai = null; anh.src = im.src; xong(); };
  im.onerror = () => { tai = null; loi(); };
  im.src = url;
};
// Ba mức: thumbnail (hiện ngay) → 2000px (khi mở) → ảnh gốc (chỉ khi phóng to)
let muc = '';
const taiNet = () => {
  tt.textContent = 'Đang tải ảnh nét…';
  thayAnh(NET + anhs[i][0], () => { muc = 'net'; tt.textContent = 'Ảnh nét'; }, () => { tt.textContent = 'Chưa tải được ảnh nét'; });
};
const linkGoc = f => GOC.findLast(g => g.tu <= f).kho + f;
const taiGoc = () => {
  if (muc === 'goc' || muc === 'dang-goc' || muc === 'khong-goc') return;
  const daNet = muc === 'net', url = linkGoc(anhs[i][0]);
  muc = 'dang-goc'; tt.textContent = 'Đang tải ảnh gốc…';
  thayAnh(url, () => { muc = 'goc'; tt.textContent = 'Ảnh gốc'; $('#tai').href = url; $('#tai').textContent = 'Tải ảnh gốc'; },
    () => { muc = 'khong-goc'; if (daNet) tt.textContent = 'Ảnh nét'; else taiNetSauLoi(); });
};
const taiNetSauLoi = () => thayAnh(NET + anhs[i][0], () => { tt.textContent = 'Ảnh nét'; }, () => { tt.textContent = 'Chưa tải được ảnh nét'; });
function mo(n) {
  huyTai();
  i = (n + anhs.length) % anhs.length;
  const f = anhs[i][0];
  z = 1; x = y = 0; ve();
  anh.src = NHO + f; anh.alt = `Ảnh ${i + 1}`;
  $('#so').textContent = `${i + 1} / ${anhs.length}`;
  $('#tai').href = NET + f; $('#tai').textContent = 'Tải ảnh';
  muc = ''; tt.textContent = 'Đang tải ảnh nét…';
  cho = setTimeout(taiNet, 200);   // chờ một nhịp để lướt nhanh không tải thừa
  for (const d of [1, -1]) new Image().src = NHO + anhs[(i + d + anhs.length) % anhs.length][0];
}
main.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { dlg.showModal(); document.body.style.overflow = 'hidden'; mo(+b.dataset.i); } });
// Ảnh ở tên miền khác nên thuộc tính download không có tác dụng: tải về rồi lưu
$('#tai').onclick = async e => {
  e.preventDefault();
  const nut = e.currentTarget, url = nut.href, chu = nut.textContent;
  if (nut.dataset.dang) return;
  nut.dataset.dang = '1'; nut.textContent = 'Đang tải…';
  try {
    const r = await fetch(url); if (!r.ok) throw 0;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await r.blob()); a.download = url.split('/').pop(); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch { location.href = url; }
  delete nut.dataset.dang;
  if (nut.textContent === 'Đang tải…') nut.textContent = nut.href === url ? chu : 'Tải ảnh';
};
$('#dong').onclick = () => dlg.close();
$('#truoc').onclick = () => mo(i - 1);
$('#sau').onclick = () => mo(i + 1);
dlg.addEventListener('close', () => {
  huyTai(); document.body.style.overflow = '';
  const b = main.querySelector(`[data-i="${i}"]`); b.scrollIntoView({ block: 'nearest', behavior: 'instant' }); b.focus({ preventScroll: true });
});
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mo(i - 1); if (e.key === 'ArrowRight') mo(i + 1); });
khung.addEventListener('wheel', e => { e.preventDefault(); phong(z * Math.exp(-e.deltaY * .002), e.clientX, e.clientY); }, { passive: false });

// Kéo, vuốt chuyển ảnh, chụm hai ngón, chạm đúp
const tay = new Map(); let bd = null, nhieu = false, chamCuoi = 0;
khung.addEventListener('pointerdown', e => {
  if (e.target.closest('.chuyen') || e.button) return;
  khung.setPointerCapture(e.pointerId);
  tay.set(e.pointerId, e);
  if (tay.size === 1) { bd = { x: e.clientX, y: e.clientY }; nhieu = false; } else nhieu = true;
});
khung.addEventListener('pointermove', e => {
  const cu = tay.get(e.pointerId); if (!cu) return;
  if (tay.size === 2) {
    const kia = [...tay.values()].find(p => p.pointerId !== e.pointerId);
    const d = p => Math.hypot(p.clientX - kia.clientX, p.clientY - kia.clientY);
    phong(z * d(e) / Math.max(1, d(cu)), (e.clientX + kia.clientX) / 2, (e.clientY + kia.clientY) / 2);
  } else if (z > 1) { x += e.clientX - cu.clientX; y += e.clientY - cu.clientY; ve(); }
  tay.set(e.pointerId, e);
});
const tha = e => {
  if (!tay.delete(e.pointerId) || tay.size || nhieu || e.type === 'pointercancel') return;
  const dx = e.clientX - bd.x, dy = e.clientY - bd.y;
  if (z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return mo(i + (dx < 0 ? 1 : -1));
  if (Math.hypot(dx, dy) > 8) return;
  if (e.timeStamp - chamCuoi < 320) { phong(z > 1 ? 1 : 3, e.clientX, e.clientY); chamCuoi = 0; } else chamCuoi = e.timeStamp;
};
khung.addEventListener('pointerup', tha); khung.addEventListener('pointercancel', tha);
