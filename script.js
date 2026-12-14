/* =========================================================
   SCRIPT.JS - Undangan Pernikahan
   Daftar isi:
   0. Pengaturan (edit di sini)
   1. Nama tamu dari URL
   2. Buka undangan
   3. Hitung mundur
   4. Fallback foto (jika file belum ada)
   5. Lightbox galeri
   6. Kirim RSVP via WhatsApp
   7. Menu aktif saat scroll
   8. Musik latar
   9. Animasi saat scroll
   10. Tahun di footer
   ========================================================= */

/* ---------- 0. PENGATURAN ---------- */
const CONFIG = {
  weddingDate: "2026-12-20T11:00:00+07:00", // tanggal & jam akad (WIB)
  whatsapp: "6285781567166"                 // nomor WA penerima RSVP (format 62, tanpa +)
};

/* ---------- 1. NAMA TAMU DARI URL ----------
   Contoh: index.html?to=Budi+Santoso  ->  "Budi Santoso" */
const guestParam = new URLSearchParams(location.search).get("to");
if (guestParam) {
  document.getElementById("guestName").textContent = guestParam;
  document.getElementById("fName").value = guestParam;
}

/* ---------- 2. BUKA UNDANGAN ---------- */
const cover = document.getElementById("cover");
document.getElementById("openBtn").addEventListener("click", () => {
  cover.classList.add("is-open");          // cover naik ke atas
  document.body.classList.remove("locked"); // scroll aktif kembali
  document.body.classList.add("is-opened");  // memicu animasi hero
  window.scrollTo(0, 0);
  startMusic();                              // klik = izin browser untuk memutar lagu
});

/* ---------- 3. HITUNG MUNDUR ---------- */
const target = new Date(CONFIG.weddingDate).getTime();
const cd = {
  d: document.getElementById("cdDays"),
  h: document.getElementById("cdHours"),
  m: document.getElementById("cdMinutes"),
  s: document.getElementById("cdSeconds")
};

function updateCountdown() {
  const diff = Math.max(0, target - Date.now());
  cd.d.textContent = Math.floor(diff / 86400000);
  cd.h.textContent = Math.floor(diff / 3600000) % 24;
  cd.m.textContent = Math.floor(diff / 60000) % 60;
  cd.s.textContent = Math.floor(diff / 1000) % 60;
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ---------- 4. FALLBACK FOTO ----------
   Jika file foto belum dimasukkan ke folder images/,
   tampilkan kotak pengganti agar layout tetap rapi. */
const placeholder =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800">' +
    '<rect width="100%" height="100%" fill="#a9bdb1"/>' +
    '<text x="50%" y="50%" fill="#1c3530" font-family="sans-serif" font-size="28" text-anchor="middle">Ganti dengan fotomu</text></svg>'
  );

document.querySelectorAll("img[src]:not(#lbImg)").forEach((img) => {
  const usePlaceholder = () => { img.src = placeholder; };
  // gambar bisa saja sudah gagal dimuat sebelum script ini berjalan
  if (img.complete && img.naturalWidth === 0) usePlaceholder();
  else img.addEventListener("error", usePlaceholder, { once: true });
});

/* ---------- 5. LIGHTBOX GALERI ---------- */
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const galleryImgs = [...document.querySelectorAll("#gallery img")];
let current = 0;

function showPhoto(i) {
  current = (i + galleryImgs.length) % galleryImgs.length; // berputar
  lbImg.src = galleryImgs[current].src;
  lbImg.alt = galleryImgs[current].alt;
  lbImg.classList.remove("is-in"); void lbImg.offsetWidth; lbImg.classList.add("is-in");
}
function openLightbox(i) {
  showPhoto(i);
  lightbox.hidden = false;
  document.body.classList.add("locked");   // halaman di belakang tidak ikut scroll
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove("locked");
}

galleryImgs.forEach((img, i) => img.addEventListener("click", () => openLightbox(i)));
document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => showPhoto(current - 1));
document.getElementById("lbNext").addEventListener("click", () => showPhoto(current + 1));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

// Navigasi keyboard
document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPhoto(current - 1);
  if (e.key === "ArrowRight") showPhoto(current + 1);
});

/* ---------- 6. KIRIM RSVP VIA WHATSAPP ---------- */
document.getElementById("rsvpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("fName").value.trim();
  const status = document.getElementById("fStatus").value;
  const msg = document.getElementById("fMsg").value.trim();

  const text =
    `Halo, saya ${name}.\nKonfirmasi: ${status}.` +
    (msg ? `\nUcapan: ${msg}` : "");

  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
});

/* ---------- 7. MENU AKTIF SAAT SCROLL ---------- */
const navLinks = [...document.querySelectorAll(".nav a")];
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => {
    const sec = document.querySelector(a.getAttribute("href"));
    if (sec) spy.observe(sec);
  });
}

/* ---------- 8. MUSIK LATAR ---------- */
const music = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");
let wantPlay = false;

function setMusicUI(on) {
  musicBtn.classList.toggle("is-playing", on);
  musicBtn.setAttribute("aria-pressed", String(on));
}
function startMusic() {
  music.volume = 0.7;
  music.play().then(() => { wantPlay = true; setMusicUI(true); }).catch(() => setMusicUI(false));
}
musicBtn.addEventListener("click", () => {
  if (music.paused) startMusic();
  else { music.pause(); wantPlay = false; setMusicUI(false); }
});
// Jeda saat tab disembunyikan, lanjut saat kembali
document.addEventListener("visibilitychange", () => {
  if (document.hidden) music.pause();
  else if (wantPlay) music.play().catch(() => {});
});
// Jika file lagu belum ada, sembunyikan tombol agar tidak membingungkan
music.querySelector("source").addEventListener("error", () => { musicBtn.hidden = true; });

/* ---------- 9. ANIMASI SAAT SCROLL ----------
   Elemen diberi kelas "reveal" lewat JS, lalu muncul saat masuk layar.
   Jika JS tidak jalan, semua konten tetap terlihat normal. */
const revealMap = [
  [".title",            ""],
  ["main .orn",         ""],
  [".ayat",             "zoom"],
  [".quote",            ""],
  [".quote__src",       ""],
  [".tafsir",           ""],
  [".person:first-child","left"],
  [".couple__and",      "zoom"],
  [".person:last-child","right"],
  [".countdown div",    "zoom"],
  [".event",            ""],
  [".gallery figure",   "zoom"],
  [".form",             ""],
  [".footer__thanks",   ""],
  [".footer__copy",     ""]
];

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in-view");
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

  revealMap.forEach(([selector, variant]) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add("reveal");
      if (variant) el.classList.add("reveal--" + variant);
      // jeda bertahap untuk elemen sejenis dalam satu kelompok
      el.style.setProperty("--d", Math.min(i, 5) * 0.12 + "s");
      io.observe(el);
    });
  });
}

/* ---------- 10. TAHUN DI FOOTER ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
