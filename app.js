/* ==================== GABER GROUP RAMADAN 2027 APP ==================== */

const APP_STATE = {
  route: "home",
  city: "Cairo",
  lat: CITIES_CONFIG.Cairo.lat,
  long: CITIES_CONFIG.Cairo.long,
  theme: localStorage.getItem("gaber_theme") || "dark", // dark | light | reading
  days: [],
  timerInt: null,

  // Radio
  isRadioPlaying: false,
  radioStreamIdx: 0,

  // Mushaf & Synced Reciters
  currentSurah: parseInt(localStorage.getItem("gaber_bookmark_surah") || "1", 10),
  bookmarkedSurah: parseInt(localStorage.getItem("gaber_bookmark_surah") || "1", 10),
  lastReadAyahIdx: 0,
  currentReciter: localStorage.getItem("gaber_reciter") || "afs_128",
  surahCache: {},
  surahGlobalAyahs: {},
  tafsirCache: {},
  surahAudioPlaying: false,
  currentAudioAyahIdx: 0,

  // Qurani Continue Reading
  currentAyahIndex: 0,
  currentAyahAspect: "tafsir",

  // Adhkar & Tasbih (Goal 100)
  adhkarMode: new Date().getHours() >= 15 || new Date().getHours() < 4 ? "evening" : "morning",
  adhkarDisplayMode: localStorage.getItem("gaber_adhkar_disp") || "all",
  adhkarSeqIdx: 0,
  dhikrProgress: {},

  tasbihCount: parseInt(localStorage.getItem("gaber_tasbih") || "0", 10),
  tasbihTotal: parseInt(localStorage.getItem("gaber_tasbih_total") || "0", 10),
  tasbihTarget: 100,
  tasbihCycle: parseInt(localStorage.getItem("gaber_tasbih_cycle") || "1", 10),
  tasbihPhrase: localStorage.getItem("gaber_tasbih_phrase") || TASBIH_PHRASES[0],

  // Memorial
  memorial: JSON.parse(localStorage.getItem("gaber_memorial") || "null"),
  memorialPhotoTemp: "",

  // Rafiq Al-Saim / Zad Al-Muslim
  zadyDay: 1,
  alerts: JSON.parse(localStorage.getItem("gaber_alerts") || '{"cannon":true,"vibrate":true,"sound":true}'),
  fontFamily: localStorage.getItem("gaber_font") || "amiri",
  fontScale: parseFloat(localStorage.getItem("gaber_font_scale") || "1")
};

// ==================== HELPERS ====================
const toAr = (val) => String(val).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

function parseTimeToMinutes(timeStr) {
  const clean = String(timeStr).split(" ")[0];
  const [h, m] = clean.split(":").map(Number);
  return h * 60 + m;
}

function formatMinutes12Ar(totalMin, withPeriod = false) {
  const mNorm = ((totalMin % 1440) + 1440) % 1440;
  const h24 = Math.floor(mNorm / 60);
  const min = mNorm % 60;
  const h12 = h24 % 12 || 12;
  const base = `${toAr(h12)}:${toAr(String(min).padStart(2, "0"))}`;
  if (!withPeriod) return base;
  return `${base} ${h24 >= 12 ? "م" : "ص"}`;
}

function formatDurationAr(diffMin) {
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `${toAr(h)} س ${toAr(m)} د`;
}

function formatAudioSeconds(sec) {
  if (!isFinite(sec) || sec < 0) return "٠٠:٠٠";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return toAr(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
}

function getGregorianMonthAr(monthNum) {
  const months = ["", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  return months[monthNum] || "";
}

// ==================== HEADER DATE (تاريخ اليوم الحقيقي) ====================
const HIJRI_MONTHS_AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
const HIJRI_WEEKDAYS_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

/* تقويم أم القرى من Intl، وحساب جدولي احتياطي لو Intl أو التقويم غير متاح */
function hijriTabular(now) {
  const jd = Math.floor(now.getTime() / 86400000 + 2440587.5);
  const l0 = jd - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  let l = l0 - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

function hijriToday(now) {
  try {
    const fmt = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" });
    const parts = fmt.formatToParts(now);
    const get = (t) => Number((parts.find((p) => p.type === t) || {}).value);
    const day = get("day");
    const month = get("month");
    const year = get("year");
    if (day >= 1 && day <= 30 && month >= 1 && month <= 12 && year > 1400) return { day, month, year };
  } catch (_) {}
  return hijriTabular(now);
}

/* الهيدر يعرض تاريخ اليوم من ساعة الجهاز، مش أول يوم في جدول رمضان */
function updateHeaderDate() {
  const now = new Date();
  const h = hijriToday(now);
  const weekday = HIJRI_WEEKDAYS_AR[now.getDay()];
  const hijriText = `${weekday} ${toAr(h.day)} ${HIJRI_MONTHS_AR[h.month - 1]} ${toAr(h.year)}`;
  const gregText = `${toAr(now.getDate())} ${getGregorianMonthAr(now.getMonth() + 1)} ${toAr(now.getFullYear())}`;
  const line = `${hijriText} · ${gregText}`;
  const desk = document.getElementById("header-date-desktop");
  const mob = document.getElementById("header-date-mobile");
  if (desk) desk.textContent = line;
  if (mob) mob.textContent = line;
  const fy = document.getElementById("footer-year");
  if (fy) fy.textContent = toAr(now.getFullYear());
}

function normalizeArabic(text) {
  return String(text)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase();
}

// ==================== SITE URL ====================
/* رابط الموقع الحقيقي وقت التشغيل، عشان أي شير أو صورة تطلع بالرابط الصح
   على أي دومين. لو الصفحة مفتوحة من الملف مباشرة (file://) مفيش رابط حقيقي،
   فبنستخدم نص واضح بدل ما نحط رابط غلط. */
function siteBaseURL() {
  const loc = window.location;
  if (loc.protocol !== "http:" && loc.protocol !== "https:") return "";
  return loc.origin + loc.pathname.replace(/index\.html?$/i, "");
}

function siteShareURL() {
  return siteBaseURL() || "افتح الموقع من رابطه الأونلاين وشاركه";
}

function syncSiteLinks() {
  const base = siteBaseURL();
  const wa = document.getElementById("share-site-link");
  if (wa) {
    const msg = "🌙✨ تتشرف شركة جابر جروب بتهنئتكم بحلول شهر رمضان المبارك.\nتابعوا إمساكية رمضان 2027 من Gaber Group:" +
      (base ? "\n" + base : "");
    wa.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }
  if (!base) return;
  const abs = (v) => { try { return new URL(v, base).href; } catch (e) { return v; } };
  document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach((m) => {
    const v = m.getAttribute("content");
    if (v) m.setAttribute("content", abs(v));
  });
  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute("content", base);
}

// ==================== INITIALIZATION ====================
window.addEventListener("DOMContentLoaded", () => {
  /* الوضع (يوم عادي / رمضان) بيتحدد قبل أي رسم، عشان مفيش وميض لعناصر رمضان */
  APP_STATE.mode = isRamadanDate() ? "ramadan" : "normal";
  APP_STATE.calendar = localCalendar();
  APP_STATE.renderIso = isoOf(new Date());
  document.body.classList.toggle("is-ramadan", APP_STATE.mode === "ramadan");
  document.body.classList.toggle("is-normal", APP_STATE.mode !== "ramadan");
  initTheme();
  syncSiteLinks();
  applyFontSettings();
  initCity();
  initNavigation();
  initQurani();
  initMushaf();
  initAdhkar();
  initTasbihPro();
  initMemorialFromURLOrStorage();
  initZady();
  initTiltEffect();
  initQuickButtons();
  initFloatingReadButton();
  window.addEventListener("resize", updateNavSliders, { passive: true });

  if (APP_STATE.mode === "ramadan") {
    const cachedRamadan = readStore(`gaber_ramadan_${hijriYearNow()}`, null);
    if (cachedRamadan && Array.isArray(cachedRamadan.days) && cachedRamadan.days.length) {
      APP_STATE.days = cachedRamadan.days;
    } else {
      APP_STATE.days = buildFallbackRamadan1448("Cairo");
    }
  }
  applyModeUI();
  updateHeaderDate();
  setInterval(updateHeaderDate, 60000);
  renderAllScheduleUI();
  startCountdownEngine();
  fetchPrayerData();

  initStickyHeader();
  initSplashIntro();
});

function initStickyHeader() {
  const topHeader = document.querySelector(".top-header");
  if (!topHeader) return;
  const onScroll = () => topHeader.classList.toggle("is-stuck", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* مقدمة الموقع: فيلم ١٦:٩ مرة واحدة للزائر الجديد، وبعدها الشاشة السريعة زي ما هي */
function initSplashIntro() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  const film = document.getElementById("splash-film");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = localStorage.getItem("siraj_intro_seen") === "1"; } catch (e) {}
  const done = () => {
    splash.classList.add("fade-out");
    try { localStorage.setItem("siraj_intro_seen", "1"); } catch (e) {}
  };
  if (seen || reduce || !film) { setTimeout(done, 1900); return; }
  let timer = setTimeout(done, 2200);
  splash.addEventListener("click", done, { once: true });
  film.addEventListener("loadedmetadata", () => {
    clearTimeout(timer);
    splash.classList.add("is-filming");
    const d = Number.isFinite(film.duration) && film.duration > 0 ? film.duration : 7.2;
    timer = setTimeout(done, d * 1000 + 1200);
  }, { once: true });
  film.addEventListener("ended", done, { once: true });
  film.addEventListener("error", () => {
    splash.classList.remove("is-filming");
    film.remove();
    clearTimeout(timer);
    timer = setTimeout(done, 1900);
  }, { once: true });
  film.src = "media/siraj-intro-16x9.mp4";
  film.play().catch(() => { splash.classList.remove("is-filming"); });
}

function initQuickButtons() {
  document.getElementById("radio-header-btn")?.addEventListener("click", toggleRadio);
  const themeBtn = document.getElementById("theme-header-btn");
  const themeMenu = document.getElementById("theme-menu");
  if (themeBtn && themeMenu) {
    themeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = themeMenu.hidden;
      themeMenu.hidden = !willOpen;
      themeBtn.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#theme-dropdown-wrap")) {
        themeMenu.hidden = true;
        themeBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
}

// ==================== 3-THEME SYSTEM + EXPANDING CIRCLE ANIMATION ====================
function applyThemeAttribute(themeName) {
  if (themeName === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else if (themeName === "reading") {
    document.documentElement.setAttribute("data-theme", "reading");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  updateThemeLabels();
}

function initTheme() {
  applyThemeAttribute(APP_STATE.theme);
}

function selectTheme(themeName, event) {
  const menu = document.getElementById("theme-menu");
  if (menu) menu.hidden = true;

  if (APP_STATE.theme === themeName) return;

  const btn = event?.currentTarget || document.getElementById("theme-header-btn");
  const rect = (document.getElementById("theme-header-btn") || btn)?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 30;
  const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const commit = () => {
    APP_STATE.theme = themeName;
    localStorage.setItem("gaber_theme", themeName);
    applyThemeAttribute(themeName);
  };

  if (typeof document.startViewTransition === "function") {
    const transition = document.startViewTransition(() => commit());
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 550,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    }).catch(() => {});
  } else {
    // Fallback expanding circle ripple
    const ripple = document.createElement("div");
    ripple.className = "theme-ripple-fallback";
    const size = maxRadius * 2;
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x - maxRadius}px`;
    ripple.style.top = `${y - maxRadius}px`;
    ripple.style.background = themeName === "reading" ? "#FFFFFF" : themeName === "light" ? "#F6F1E6" : "#04100E";
    document.body.appendChild(ripple);
    setTimeout(commit, 150);
    setTimeout(() => ripple.remove(), 650);
  }
}

function openThemeChoiceModal() {
  openModal(`
    <h2 class="modal-title">◆ اختر مظهر الموقع ◆</h2>
    <div class="modal-stack">
      <button class="btn-outline-gold" onclick="selectTheme('dark', event); closeModal();">
        <i class="fas fa-moon"></i> ليلي (زمردي وذهبي)
      </button>
      <button class="btn-outline-gold" onclick="selectTheme('light', event); closeModal();">
        <i class="fas fa-sun"></i> نهاري (مشرق)
      </button>
      <button class="btn-outline-gold" onclick="selectTheme('reading', event); closeModal();">
        <i class="fas fa-book-open"></i> وضع القراءة (أبيض وأسود ورمادي)
      </button>
    </div>
  `);
}

function updateThemeLabels() {
  const icon = document.getElementById("theme-icon");
  const label = document.getElementById("theme-status-label");
  document.querySelectorAll(".theme-opt-btn").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-theme-choice") === APP_STATE.theme);
  });

  if (APP_STATE.theme === "light") {
    if (icon) icon.className = "fas fa-sun";
    if (label) label.textContent = "نهاري";
  } else if (APP_STATE.theme === "reading") {
    if (icon) icon.className = "fas fa-book-open";
    if (label) label.textContent = "قراءة (داكن)";
  } else {
    if (icon) icon.className = "fas fa-moon";
    if (label) label.textContent = "ليلي";
  }
}

// ==================== NAVIGATION ====================
function initNavigation() {
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-route]");
    if (!target) return;
    const route = target.getAttribute("data-route");
    if (route) {
      e.preventDefault();
      navigateTo(route);
    }
  });

  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace("#", "");
    if (h && document.getElementById(`view-${h}`)) {
      navigateTo(h, false);
    }
  });

  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && document.getElementById(`view-${initialHash}`)) {
    navigateTo(initialHash, false);
  } else {
    requestAnimationFrame(updateNavSliders);
  }
}

function positionNavSlider(navId, sliderId, activeSelector) {
  const nav = document.getElementById(navId);
  const slider = document.getElementById(sliderId);
  if (!nav || !slider) return;
  const activeTab = nav.querySelector(activeSelector);
  if (!activeTab || activeTab.offsetWidth === 0) {
    slider.style.opacity = "0";
    return;
  }
  slider.style.opacity = "1";
  slider.style.width = `${activeTab.offsetWidth}px`;
  slider.style.transform = `translateX(${activeTab.offsetLeft}px)`;
}

function updateNavSliders() {
  positionNavSlider("desktop-nav", "d-nav-slider", ".nav-tab.active");
  positionNavSlider("mobile-bottom-nav", "m-nav-slider", ".m-nav-tab.active");
}

function navigateTo(route, updateHash = true) {
  /* الإمساكية صفحة رمضان: برّه رمضان مفيش وصول ليها حتى بالرابط المباشر */
  if (route === "imsakiya" && APP_STATE.mode !== "ramadan") route = "home";
  const targetView = document.getElementById(`view-${route}`);
  if (!targetView) return;

  // Stop Quran reciter audio automatically when leaving Mushaf
  if (APP_STATE.route === "mushaf" && route !== "mushaf" && APP_STATE.surahAudioPlaying) {
    stopSurahAudio();
  }

  APP_STATE.route = route;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  targetView.classList.add("active");

  const navHighlight = route === "mushaf" ? "qurani" : route;
  document.querySelectorAll(".nav-tab, .m-nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-route") === navHighlight);
  });

  requestAnimationFrame(updateNavSliders);

  if (updateHash) {
    history.replaceState(null, "", `#${route}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== CITY (CAIRO ONLY) ====================
function initCity() {
  APP_STATE.city = "Cairo";
  APP_STATE.lat = CITIES_CONFIG.Cairo.lat;
  APP_STATE.long = CITIES_CONFIG.Cairo.long;
}

// ==================== PRAYER DATA & COUNTDOWN ====================
/* نافذة رمضان بتتقرا من التقويم نفسه (أول يوم وآخر يوم في إمساكية رمضان)
   وبتتخزن على الجهاز، واللي تحت احتياطي لو الجهاز لسه ما نزّلش التقويم. */
const RAMADAN_WINDOW_FALLBACK = { start: "2027-02-08", end: "2027-03-09", hijriYear: 1448 };
const PRAYER_ORDER = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const PRAYER_LABELS = {
  Imsak: "الإمساك",
  Fajr: "الفجر",
  Sunrise: "الشروق",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
  Qiyam: "قيام الليل"
};
const CAL_TTL = 1000 * 60 * 60 * 24 * 3;

const pad2 = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const isoFromAladhan = (s) => {
  const [d, m, y] = String(s).split("-");
  return `${y}-${m}-${d}`;
};
function readStore(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v == null ? fallback : v;
  } catch (_) {
    return fallback;
  }
}
function writeStore(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {}
}

function ramadanWindow() {
  const saved = readStore("gaber_ramadan_window", null);
  if (saved && saved.start && saved.end) return saved;
  return RAMADAN_WINDOW_FALLBACK;
}
function isRamadanDate(date) {
  const win = ramadanWindow();
  const today = isoOf(date || new Date());
  return today >= win.start && today <= win.end;
}
function hijriYearNow() {
  const win = ramadanWindow();
  return win.hijriYear || 1448;
}

/* حساب محلي لمواقيت الصلاة (طريقة الهيئة المصرية العامة للمساحة: الفجر ١٩.٥° والعشاء ١٧.٥°)
   بيشتغل احتياطي لو الشبكة وقعت، والتقويم الرسمي بيفضل هو المصدر الأول. */
const RAD = Math.PI / 180;
function solarTimes(date, lat, lng) {
  const tz = -date.getTimezoneOffset() / 60;
  const jd = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = (Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD + 360) % 360;
  const decl = Math.asin(Math.sin(e) * Math.sin(L)) / RAD;
  let eqt = q - ra;
  eqt = (((eqt + 180) % 360) + 360) % 360 - 180;
  const noon = 12 + tz - lng / 15 - (eqt * 4) / 60;
  const hourAngle = (alt) => {
    const cosH =
      (Math.sin(alt * RAD) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) /
      (Math.cos(lat * RAD) * Math.cos(decl * RAD));
    if (cosH > 1 || cosH < -1) return null;
    return Math.acos(cosH) / RAD / 15;
  };
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * RAD))) / RAD;
  const fajrH = hourAngle(-19.5);
  const riseH = hourAngle(-0.833);
  const ishaH = hourAngle(-17.5);
  const asrH = hourAngle(asrAlt);
  const out = {};
  const put = (key, hours) => {
    if (hours == null || !isFinite(hours)) return;
    const total = Math.round(hours * 60);
    const norm = ((total % 1440) + 1440) % 1440;
    out[key] = `${pad2(Math.floor(norm / 60))}:${pad2(norm % 60)}`;
  };
  put("Fajr", noon - fajrH);
  put("Sunrise", noon - riseH);
  put("Dhuhr", noon);
  put("Asr", noon + asrH);
  put("Maghrib", noon + riseH);
  put("Isha", noon + ishaH);
  return out;
}

function localDay(offset) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return { iso: isoOf(d), timings: solarTimes(d, APP_STATE.lat, APP_STATE.long), source: "local" };
}
function localCalendar() {
  return [-1, 0, 1, 2].map(localDay);
}

async function fetchMonthCalendar(year, month) {
  const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${APP_STATE.lat}&longitude=${APP_STATE.long}&method=5`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("calendar " + res.status);
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data)) throw new Error("calendar bad");
  return json.data.map((day) => ({
    iso: isoFromAladhan(day.date.gregorian.date),
    timings: day.timings,
    source: "aladhan"
  }));
}

/* تقويم الشهر الحالي (واللي قبله/بعده وقت الحاجة) — بيتخزن على الجهاز
   فالصفحة بتفتح بمواقيت صح حتى لو النت وقع. */
async function loadCalendar() {
  const now = new Date();
  const months = [[now.getFullYear(), now.getMonth() + 1]];
  if (now.getDate() <= 3) {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    months.push([prev.getFullYear(), prev.getMonth() + 1]);
  }
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  if (now.getDate() >= lastDay - 1) {
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    months.push([next.getFullYear(), next.getMonth() + 1]);
  }
  const map = new Map();
  for (const day of localCalendar()) map.set(day.iso, day);
  await Promise.all(
    months.map(async ([y, m]) => {
      const key = `gaber_cal_${y}_${m}`;
      const cached = readStore(key, null);
      if (cached && Array.isArray(cached.days) && cached.days.length) {
        cached.days.forEach((day) => map.set(day.iso, day));
        if (Date.now() - (cached.at || 0) < CAL_TTL) return;
      }
      try {
        const days = await fetchMonthCalendar(y, m);
        days.forEach((day) => map.set(day.iso, day));
        writeStore(key, { at: Date.now(), days });
      } catch (_) {
        /* الكاش المحلي بيفضل شغال */
      }
    })
  );
  APP_STATE.calendar = [...map.values()].sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
}

async function loadRamadanMonth(year) {
  const targetYear = year || hijriYearNow();
  const key = `gaber_ramadan_${targetYear}`;
  const cached = readStore(key, null);
  if (cached && Array.isArray(cached.days) && cached.days.length) {
    APP_STATE.days = cached.days;
    saveRamadanWindow(cached.days);
  }
  try {
    const url = `https://api.aladhan.com/v1/hijriCalendar/${targetYear}/9?latitude=${APP_STATE.lat}&longitude=${APP_STATE.long}&method=5`;
    const res = await fetch(url, { cache: "no-store" });
    const json = await res.json();
    if (json.code === 200 && Array.isArray(json.data) && json.data.length >= 28) {
      APP_STATE.days = json.data;
      writeStore(key, { at: Date.now(), days: json.data });
      saveRamadanWindow(json.data);
      return true;
    }
  } catch (err) {
    if (!APP_STATE.days.length) APP_STATE.days = buildFallbackRamadan1448("Cairo");
  }
  return false;
}

function saveRamadanWindow(days) {
  if (!days || !days.length) return;
  const first = days[0];
  const last = days[days.length - 1];
  writeStore("gaber_ramadan_window", {
    start: isoFromAladhan(first.date.gregorian.date),
    end: isoFromAladhan(last.date.gregorian.date),
    hijriYear: Number(first.date.hijri.year) || 1448
  });
}

async function fetchPrayerData() {
  APP_STATE.mode = isRamadanDate() ? "ramadan" : "normal";
  applyModeUI();

  /* نافذة رمضان بتتحدّث من التقويم: السنة الهجرية الجديدة بتروح تجيب رمضانها لوحدها */
  const h = hijriToday(new Date());
  const win = ramadanWindow();
  if (win.hijriYear !== h.year) await loadRamadanMonth(h.year);
  else if (APP_STATE.mode === "ramadan") await loadRamadanMonth(win.hijriYear);

  await loadCalendar();
  APP_STATE.mode = isRamadanDate() ? "ramadan" : "normal";
  applyModeUI();
  renderAllScheduleUI();
  startCountdownEngine();
}

/* مواقيت يوم معيّن: تقويم رمضان لو اليوم جواه، وإلا التقويم العادي */
function calendarEntry(iso) {
  if (APP_STATE.days && APP_STATE.days.length) {
    const hit = APP_STATE.days.find((day) => isoFromAladhan(day.date.gregorian.date) === iso);
    if (hit) return { iso, timings: hit.timings, source: "ramadan" };
  }
  const found = APP_STATE.calendar.find((day) => day.iso === iso);
  if (found) return found;
  const d = new Date(iso + "T12:00:00");
  return { iso, timings: solarTimes(d, APP_STATE.lat, APP_STATE.long), source: "local" };
}
function todayEntry() {
  return calendarEntry(isoOf(new Date()));
}
function entryOffset(offset) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return calendarEntry(isoOf(d));
}

/* ==================== وضع الموقع: يوم عادي / رمضان ==================== */
function applyModeUI() {
  const ramadan = APP_STATE.mode === "ramadan";
  document.body.classList.toggle("is-ramadan", ramadan);
  document.body.classList.toggle("is-normal", !ramadan);

  const year = hijriYearNow();
  const h = hijriToday(new Date());

  const eid = document.getElementById("eid-banner");
  const eidOn = h.month === 10 && h.day <= 3;
  if (eid) {
    eid.hidden = !eidOn;
    const badge = eid.querySelector(".eid-badge");
    if (badge && eidOn) badge.textContent = `◆ عيد فطر مبارك ${toAr(h.year)} ◆`;
  }

  const pill = document.getElementById("pre-ramadan-pill");
  if (pill) pill.hidden = true;

  const grid = document.getElementById("prayer-tiles-grid");
  if (grid) grid.classList.toggle("is-normal", !ramadan);

  const ramadanTitle = `سِـــــراج — رفيق المسلم · إمساكية رمضان ${toAr(year)} ومواقيت الصلاة | Gaber Group`;
  const normalTitle = "سِـــــراج — رفيق المسلم · مواقيت الصلاة وورد القرآن والأذكار | Gaber Group";
  document.title = ramadan ? ramadanTitle : normalTitle;

  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    desc.setAttribute(
      "content",
      ramadan
        ? `إمساكية رمضان ${toAr(year)} بتوقيت القاهرة، ومواقيت الصلاة والإمساك والإفطار، وورد القرآن مع التفسير، والأذكار والسبحة، والمستشار الإسلامي اللي بيجيب الإجابة بمصدرها. من Gaber Group.`
        : "مواقيت الصلاة اليومية بتوقيت القاهرة مع عدّاد تنازلي لكل صلاة، وورد القرآن مع التفسير، والأذكار والسبحة، والمستشار الإسلامي اللي بيجيب الإجابة بمصدرها. من Gaber Group."
    );
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", ramadan ? `سِـــــراج — إمساكية رمضان ${toAr(year)} ومواقيت الصلاة` : "سِـــــراج — رفيق المسلم · مواقيت الصلاة والأذكار");

  const h1 = document.querySelector("h1.sr-only");
  if (h1) {
    h1.textContent = ramadan
      ? `سِـــــراج — رفيق المسلم: إمساكية رمضان ${toAr(year)} ومواقيت الصلاة وورد القرآن والأذكار`
      : "سِـــــراج — رفيق المسلم: مواقيت الصلاة اليومية وورد القرآن والأذكار";
  }

  const splashSub = document.getElementById("splash-sub");
  if (splashSub) splashSub.textContent = ramadan ? `رفيق المسلم · إمساكية رمضان ${toAr(year)}` : "رفيق المسلم · مواقيت الصلاة";

  const zadyTitle = document.getElementById("zady-page-title");
  if (zadyTitle) {
    zadyTitle.textContent = ramadan ? `◆ سِـــــراج · اليوم ${toAr(APP_STATE.zadyDay || 1)} ◆` : "◆ سِـــــراج ◆";
  }

  if (!ramadan && APP_STATE.route === "imsakiya") navigateTo("home", true);
}

function renderAllScheduleUI() {
  updateHeaderDate();
  renderHomePrayerTiles(todayEntry(), entryOffset(1));
  if (APP_STATE.mode === "ramadan") {
    renderImsakiyaTables();
  } else {
    const homeTbody = document.getElementById("home-preview-tbody");
    if (homeTbody) homeTbody.innerHTML = "";
  }
  updateSmartDua(new Date(), APP_STATE.days);
}

function renderImsakiyaTables() {
  const days = APP_STATE.days;
  if (!days || !days.length) return;

  const now = new Date();
  let activeIdx = days.findIndex((day) => isoFromAladhan(day.date.gregorian.date) === isoOf(now));
  if (activeIdx < 0) activeIdx = 0;

  const homeTbody = document.getElementById("home-preview-tbody");
  if (homeTbody) {
    homeTbody.innerHTML = days
      .slice(0, 10)
      .map((day, idx) => {
        const fajrMin = parseTimeToMinutes(day.timings.Fajr);
        const imsakMin = fajrMin - 10;
        const maghribMin = parseTimeToMinutes(day.timings.Maghrib);
        const ishaMin = parseTimeToMinutes(day.timings.Isha);
        return `
          <tr class="${idx === activeIdx ? "is-today" : ""}" data-day-idx="${idx}">
            <td>${toAr(idx + 1)}</td>
            <td>${formatMinutes12Ar(imsakMin)}</td>
            <td>${formatMinutes12Ar(fajrMin)}</td>
            <td><b>${formatMinutes12Ar(maghribMin)}</b></td>
            <td>${formatMinutes12Ar(ishaMin)}</td>
          </tr>
        `;
      })
      .join("");
  }

  const container = document.getElementById("imsakiya-tables-container");
  if (!container) return;
  const mid = Math.ceil(days.length / 2);
  const halves = [
    { title: "النصف الأول (١ - ١٥ رمضان)", list: days.slice(0, mid), offset: 0 },
    { title: `النصف الثاني (${toAr(mid + 1)} - ${toAr(days.length)} رمضان)`, list: days.slice(mid), offset: mid }
  ];

  container.innerHTML = halves
    .map((half) => {
      const rowsHtml = half.list
        .map((day, i) => {
          const idx = half.offset + i;
          const [d, m] = day.date.gregorian.date.split("-").map(Number);
          const fajrMin = parseTimeToMinutes(day.timings.Fajr);
          const imsakMin = fajrMin - 10;
          const dhuhrMin = parseTimeToMinutes(day.timings.Dhuhr);
          const asrMin = parseTimeToMinutes(day.timings.Asr);
          const maghribMin = parseTimeToMinutes(day.timings.Maghrib);
          const ishaMin = parseTimeToMinutes(day.timings.Isha);
          return `
            <tr class="${idx === activeIdx ? "is-today" : ""}" data-full-day="${idx}">
              <td>${toAr(idx + 1)}</td>
              <td>${toAr(d)} ${getGregorianMonthAr(m)}</td>
              <td>${formatMinutes12Ar(imsakMin)}</td>
              <td id="cell-${d}-${m}-Fajr">${formatMinutes12Ar(fajrMin)}</td>
              <td id="cell-${d}-${m}-Dhuhr">${formatMinutes12Ar(dhuhrMin)}</td>
              <td id="cell-${d}-${m}-Asr">${formatMinutes12Ar(asrMin)}</td>
              <td id="cell-${d}-${m}-Maghrib"><b>${formatMinutes12Ar(maghribMin)}</b></td>
              <td id="cell-${d}-${m}-Isha">${formatMinutes12Ar(ishaMin)}</td>
            </tr>
          `;
        })
        .join("");

      return `
        <section class="imsakiya-arch-section" aria-label="${half.title}">
          <table class="ramadan-table">
            <thead>
              <tr><th>رمضان</th><th>التاريخ</th><th>الإمساك</th><th>الفجر</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </section>
      `;
    })
    .join("");
}

/* مربعات الصلوات: كل صلاة بتاعتها الوقت + عدّادها التنازلي */
function renderHomePrayerTiles(day, nextDay) {
  const t = day.timings || {};
  const ramadan = APP_STATE.mode === "ramadan";
  const fajrMin = parseTimeToMinutes(t.Fajr);
  const tiles = [];

  if (ramadan) tiles.push({ key: "Imsak", name: "الإمساك", mins: fajrMin - 10, roll: true });
  tiles.push({ key: "Fajr", name: "الفجر", mins: fajrMin });
  tiles.push({ key: "Sunrise", name: "الشروق", mins: parseTimeToMinutes(t.Sunrise) });
  tiles.push({ key: "Dhuhr", name: "الظهر", mins: parseTimeToMinutes(t.Dhuhr) });
  tiles.push({ key: "Asr", name: "العصر", mins: parseTimeToMinutes(t.Asr) });
  tiles.push({ key: "Maghrib", name: "المغرب", mins: parseTimeToMinutes(t.Maghrib) });
  tiles.push({ key: "Isha", name: "العشاء", mins: parseTimeToMinutes(t.Isha) });
  if (ramadan) {
    const maghribMin = parseTimeToMinutes(t.Maghrib);
    const nextFajrMin = parseTimeToMinutes((nextDay || day).timings.Fajr) + 1440;
    tiles.push({
      key: "Qiyam",
      name: "قيام الليل",
      mins: Math.round(maghribMin + ((nextFajrMin - maghribMin) * 2) / 3),
      roll: true
    });
  }

  const grid = document.getElementById("prayer-tiles-grid");
  if (grid) {
    grid.classList.toggle("is-normal", !ramadan);
    grid.innerHTML = tiles
      .map(
        (x) => `
        <div class="prayer-tile" data-prayer-tile="${x.key}">
          <span class="tile-name">${x.name}</span>
          <b>${formatMinutes12Ar(x.mins, true)}</b>
          <small class="tile-count" data-count-key="${x.key}" data-count-mins="${x.mins}" data-count-roll="${x.roll ? 1 : 0}">—</small>
        </div>`
      )
      .join("");
  }

  if (ramadan) {
    const tomorrowFajr = parseTimeToMinutes((nextDay || day).timings.Fajr);
    const imsakEl = document.getElementById("tomorrow-imsak");
    if (imsakEl) imsakEl.textContent = formatMinutes12Ar(tomorrowFajr - 10, true);
    const fastEl = document.getElementById("fasting-duration");
    if (fastEl) fastEl.textContent = formatDurationAr(parseTimeToMinutes(t.Maghrib) - fajrMin);
  }
  updateTileCountdowns(new Date());
}

function prayerTimestamp(iso, mins) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, Math.floor(mins / 60), mins % 60, 0);
}

function updateTileCountdowns(now) {
  const els = document.querySelectorAll("[data-count-key]");
  if (!els.length) return;
  els.forEach((el) => {
    const mins = Number(el.getAttribute("data-count-mins"));
    if (!isFinite(mins)) return;
    const roll = el.getAttribute("data-count-roll") === "1";
    let target = prayerTimestamp(isoOf(now), mins);
    if (roll && target <= now) {
      const tomorrow = new Date(now.getTime() + 86400000);
      target = prayerTimestamp(isoOf(tomorrow), mins);
    }
    const diff = target - now;
    /* الصلاة اللي وقتها عدّى: بنعرض وقتها بس من غير سطر «مضى»،
       والسطر بيفضل موجود بارتفاعه عشان المربعات تفضل كلها زي بعضها */
    el.textContent = diff >= 0 ? "باقي " + formatCountdownHMS(diff) : "\u00A0";
  });
}

function buildTimeline() {
  const items = [];
  for (let off = -1; off <= 2; off++) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + off);
    const iso = isoOf(d);
    const timings = calendarEntry(iso).timings || {};
    for (const key of PRAYER_ORDER) {
      const mins = parseTimeToMinutes(timings[key]);
      if (!isFinite(mins)) continue;
      items.push({ key, iso, mins, ts: prayerTimestamp(iso, mins) });
    }
  }
  return items.sort((a, b) => a.ts - b.ts);
}

function startCountdownEngine() {
  if (APP_STATE.timerInt) clearInterval(APP_STATE.timerInt);

  const tick = () => {
    const now = new Date();
    const todayIso = isoOf(now);

    /* تغيير اليوم (ومنه بداية رمضان) بيحصل لوحده من غير ما حد يعمل حاجة */
    if (APP_STATE.renderIso !== todayIso) {
      APP_STATE.renderIso = todayIso;
      APP_STATE.mode = isRamadanDate(now) ? "ramadan" : "normal";
      applyModeUI();
      renderAllScheduleUI();
      fetchPrayerData();
    }

    updateSmartDua(now, APP_STATE.days);
    updateTileCountdowns(now);

    const items = buildTimeline();
    const idx = items.findIndex((it) => it.ts > now);
    if (idx < 0) return;
    const target = items[idx];
    const prev = items[Math.max(0, idx - 1)];
    const diff = target.ts - now;
    const total = Math.max(target.ts - prev.ts, 1000);
    const ramadan = APP_STATE.mode === "ramadan";

    setRingProgress(diff, total);
    const timerEl = document.getElementById("p-timer");
    if (timerEl) timerEl.textContent = formatCountdownHMS(diff);

    const statusLabel = document.getElementById("status-label");
    if (statusLabel) {
      statusLabel.textContent =
        ramadan && target.key === "Maghrib" ? "باقي على الإفطار" : `المتبقي على ${PRAYER_LABELS[target.key]}`;
    }
    const pNameEl = document.getElementById("p-name");
    if (pNameEl) pNameEl.textContent = `${PRAYER_LABELS[target.key]} ${formatMinutes12Ar(target.mins, true)}`;

    highlightPrayerTile(target.key);

    const circle = document.getElementById("progress-circle");
    const dot = document.getElementById("progress-dot");
    const fajrAlert = target.key === "Fajr" && diff < 20 * 60 * 1000;
    if (circle) circle.classList.toggle("red-alert", fajrAlert);
    if (dot) dot.classList.toggle("red-alert-dot", fajrAlert);

    /* مدفع الإفطار في رمضان بس، ومرة واحدة في اليوم */
    if (ramadan && target.key === "Maghrib" && diff < 1000 && APP_STATE.alerts.cannon) {
      if (APP_STATE.cannonDay !== todayIso) {
        APP_STATE.cannonDay = todayIso;
        showCannon();
      }
    }

    document.querySelectorAll(".upcoming-cell").forEach((el) => el.classList.remove("upcoming-cell"));
    if (ramadan) {
      const cell = document.getElementById(`cell-${now.getDate()}-${now.getMonth() + 1}-${target.key}`);
      if (cell) cell.classList.add("upcoming-cell");
    }
  };

  tick();
  APP_STATE.timerInt = setInterval(tick, 1000);
}

function formatCountdownHMS(ms) {
  const safe = Math.max(0, ms);
  const h = Math.floor(safe / 3600000);
  const m = Math.floor((safe % 3600000) / 60000);
  const s = Math.floor((safe % 60000) / 1000);
  return toAr(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
}

function setRingProgress(remainingMs, totalMs) {
  const circle = document.getElementById("progress-circle");
  const dotContainer = document.getElementById("dot-container");
  if (!circle) return;
  const circumference = 2 * Math.PI * 104;
  const pct = Math.min(1, Math.max(0, remainingMs / totalMs));
  circle.style.strokeDasharray = `${circumference}`;
  circle.style.strokeDashoffset = `${circumference * (1 - pct)}`;
  if (dotContainer) dotContainer.style.transform = `rotate(${pct * 360}deg)`;
}

function highlightPrayerTile(key) {
  document.querySelectorAll("[data-prayer-tile]").forEach((el) => {
    el.classList.toggle("is-next", el.getAttribute("data-prayer-tile") === key);
  });
}

function updateSmartDua(now, days) {
  const nowMin = now.getHours() * 60 + now.getMinutes();

  // Find today's prayer schedule (or day 0 if outside Ramadan)
  let todayObj = days?.[0];
  if (Array.isArray(days)) {
    const match = days.find((day) => {
      const [d, m, y] = day.date.gregorian.date.split("-").map(Number);
      return d === now.getDate() && m === now.getMonth() + 1 && y === now.getFullYear();
    });
    if (match) todayObj = match;
  }

  let selected = PROPHETIC_DUAS_BY_WINDOW.after_isha;
  let cta = "حصّن يومك بالأذكار";

  if (todayObj?.timings) {
    const t = todayObj.timings;
    const fajr = parseTimeToMinutes(t.Fajr);
    const sunrise = parseTimeToMinutes(t.Sunrise);
    const dhuhr = parseTimeToMinutes(t.Dhuhr);
    const asr = parseTimeToMinutes(t.Asr);
    const maghrib = parseTimeToMinutes(t.Maghrib);
    const isha = parseTimeToMinutes(t.Isha);

    const prayersList = [fajr, dhuhr, asr, maghrib, isha];
    const isBeforePrayer = prayersList.some((p) => p - nowMin > 0 && p - nowMin <= 15);

    if (nowMin >= maghrib && nowMin <= maghrib + 45) {
      selected = APP_STATE.mode === "ramadan" ? PROPHETIC_DUAS_BY_WINDOW.maghrib_iftar : PROPHETIC_DUAS_BY_WINDOW.after_isha;
      cta = "حان وقت أذكار المساء";
    } else if (nowMin >= maghrib - 60 && nowMin < maghrib) {
      selected = PROPHETIC_DUAS_BY_WINDOW.pre_maghrib;
      cta = "أذكار المساء قبل المغرب";
    } else if (isBeforePrayer) {
      selected = PROPHETIC_DUAS_BY_WINDOW.before_prayer;
      cta = "دعاء بين الأذان والإقامة";
    } else if (nowMin >= fajr && nowMin < sunrise) {
      selected = PROPHETIC_DUAS_BY_WINDOW.after_fajr;
      cta = "ابدأ أذكار الصباح";
    } else if (nowMin >= sunrise && nowMin < dhuhr - 15) {
      selected = PROPHETIC_DUAS_BY_WINDOW.duha;
      cta = "أذكار الصباح والضحى";
    } else if (nowMin >= dhuhr && nowMin < asr - 15) {
      selected = PROPHETIC_DUAS_BY_WINDOW.after_dhuhr;
      cta = "أذكار بعد الصلاة";
    } else if (nowMin >= asr && nowMin < maghrib - 60) {
      selected = PROPHETIC_DUAS_BY_WINDOW.after_asr;
      cta = "حان وقت أذكار المساء";
    } else if (nowMin > maghrib + 45 && nowMin < isha) {
      selected = PROPHETIC_DUAS_BY_WINDOW.after_asr;
      cta = "أذكار المساء";
    } else if (nowMin >= isha || nowMin < 120) {
      selected = PROPHETIC_DUAS_BY_WINDOW.after_isha;
      cta = "أذكار النوم والوتر";
    } else {
      selected = PROPHETIC_DUAS_BY_WINDOW.pre_fajr;
      cta = "استغفار السحر والقيام";
    }
  }

  document.getElementById("dynamic-dua-title").textContent = selected.title;
  document.getElementById("daily-dua").textContent = selected.text;
  document.getElementById("daily-dua-source").textContent = selected.source;
  document.getElementById("adhkar-cta-text").textContent = cta;
}

// ==================== QURAN RADIO (OFFICIAL HLS + FALLBACKS) ====================
const HLS_JS_SRC = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
let radioHls = null;
let radioWatchdog = null;
let hlsJsPromise = null;

function loadHlsJs() {
  if (window.Hls) return Promise.resolve(window.Hls);
  if (hlsJsPromise) return hlsJsPromise;
  hlsJsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = HLS_JS_SRC;
    s.async = true;
    s.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error("hls.js missing")));
    s.onerror = () => reject(new Error("hls.js failed to load"));
    document.head.appendChild(s);
  }).catch((err) => {
    hlsJsPromise = null;
    throw err;
  });
  return hlsJsPromise;
}

/* فصل كامل عن البث: hls.js يتدمر، والصوت يتوقف، والمصدر يتمسح ويتعاد تحميله */
function teardownRadio() {
  if (radioWatchdog) {
    clearTimeout(radioWatchdog);
    radioWatchdog = null;
  }
  if (radioHls) {
    try { radioHls.destroy(); } catch (_) {}
    radioHls = null;
  }
  const audio = document.getElementById("quran-audio");
  if (!audio) return null;
  audio.onerror = null;
  audio.onplaying = null;
  try { audio.pause(); } catch (_) {}
  audio.removeAttribute("src");
  try { audio.load(); } catch (_) {}
  return audio;
}

function stopRadio() {
  teardownRadio();
  APP_STATE.isRadioPlaying = false;
  updateRadioUI("paused");
}

function toggleRadio() {
  if (!document.getElementById("quran-audio")) return;
  if (APP_STATE.isRadioPlaying) {
    stopRadio();
    return;
  }
  APP_STATE.radioStreamIdx = 0;
  playRadioStreamAt(0);
}

function playRadioStreamAt(idx) {
  const audio = teardownRadio();
  if (!audio || idx >= QURAN_RADIO_STREAMS.length) {
    APP_STATE.isRadioPlaying = false;
    updateRadioUI("error");
    return;
  }

  const stream = QURAN_RADIO_STREAMS[idx];
  APP_STATE.radioStreamIdx = idx;
  APP_STATE.isRadioPlaying = true;
  updateRadioUI("loading", stream.name);

  const fail = () => {
    if (!APP_STATE.isRadioPlaying || APP_STATE.radioStreamIdx !== idx) return;
    playRadioStreamAt(idx + 1);
  };

  audio.onerror = fail;
  audio.onplaying = () => {
    if (APP_STATE.radioStreamIdx !== idx) return;
    if (radioWatchdog) {
      clearTimeout(radioWatchdog);
      radioWatchdog = null;
    }
    updateRadioUI("playing", stream.name);
  };

  /* لو مفيش صوت خلال ١٥ ثانية نجرّب اللي بعده */
  radioWatchdog = setTimeout(() => {
    if (APP_STATE.isRadioPlaying && APP_STATE.radioStreamIdx === idx && audio.readyState < 3) fail();
  }, 15000);

  const nativeHls = !!audio.canPlayType("application/vnd.apple.mpegurl");

  if (stream.type === "hls" && !nativeHls) {
    loadHlsJs()
      .then((Hls) => {
        if (!APP_STATE.isRadioPlaying || APP_STATE.radioStreamIdx !== idx) return;
        if (!Hls.isSupported()) {
          fail();
          return;
        }
        radioHls = new Hls({ enableWorker: true, lowLatencyMode: false });
        radioHls.on(Hls.Events.ERROR, (_evt, data) => {
          if (data && data.fatal) fail();
        });
        radioHls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (APP_STATE.radioStreamIdx !== idx) return;
          audio.play().catch(fail);
        });
        radioHls.loadSource(stream.url);
        radioHls.attachMedia(audio);
      })
      .catch(fail);
    return;
  }

  /* Safari وبعض مشغلات أندرويد بتشغل HLS من غير hls.js، والـ mp3 مباشر */
  audio.src = stream.url;
  audio.play().catch(fail);
}

function updateRadioUI(state, streamName = "") {
  const headerBtn = document.getElementById("radio-header-btn");
  const headerIcon = headerBtn?.querySelector("i");
  const statusTxt = document.getElementById("radio-status-txt");
  const qIcon = document.getElementById("qurani-radio-icon");

  if (state === "playing") {
    if (headerIcon) headerIcon.className = "fas fa-broadcast-tower spin-anim";
    headerBtn?.classList.add("playing-radio");
    if (qIcon) qIcon.className = "fas fa-stop";
    document.querySelectorAll(".radio-btn-label").forEach((el) => (el.textContent = "إيقاف البث"));
    if (statusTxt) statusTxt.textContent = `يعمل الآن · ${streamName}`;
  } else if (state === "loading") {
    if (headerIcon) headerIcon.className = "fas fa-spinner spin-anim";
    headerBtn?.classList.add("playing-radio");
    document.querySelectorAll(".radio-btn-label").forEach((el) => (el.textContent = "جاري الاتصال..."));
    if (statusTxt) statusTxt.textContent = `جاري الاتصال بـ ${streamName}...`;
  } else if (state === "error") {
    if (headerIcon) headerIcon.className = "fas fa-radio";
    headerBtn?.classList.remove("playing-radio");
    if (qIcon) qIcon.className = "fas fa-play";
    document.querySelectorAll(".radio-btn-label").forEach((el) => (el.textContent = "تشغيل الإذاعة"));
    if (statusTxt) statusTxt.textContent = "تعذر الاتصال بالبث المباشر حالياً";
  } else {
    if (headerIcon) headerIcon.className = "fas fa-radio";
    headerBtn?.classList.remove("playing-radio");
    if (qIcon) qIcon.className = "fas fa-play";
    document.querySelectorAll(".radio-btn-label").forEach((el) => (el.textContent = "تشغيل الإذاعة"));
    if (statusTxt) statusTxt.textContent = "بث مباشر · القاهرة";
  }
}

// ==================== QURANI VIEW ====================
function initQurani() {
  const dayIdx = (new Date().getDate() - 1) % QURANI_DAILY.length;
  APP_STATE.currentAyahIndex = dayIdx;
  renderQuraniAyah();

  document.querySelectorAll("#ayah-aspect-tabs .arch-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#ayah-aspect-tabs .arch-tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      APP_STATE.currentAyahAspect = btn.getAttribute("data-aspect");
      renderQuraniAyah();
    });
  });

  renderContinueReadingUI();

  const notesEl = document.getElementById("qurani-notes");
  const statusEl = document.getElementById("notes-saved-status");
  if (notesEl) {
    notesEl.value = localStorage.getItem("gaber_qurani_notes") || "";
    notesEl.addEventListener("input", () => {
      localStorage.setItem("gaber_qurani_notes", notesEl.value);
      if (statusEl) statusEl.textContent = "تم الحفظ ✓";
    });
  }
}

function renderQuraniAyah() {
  const item = QURANI_DAILY[APP_STATE.currentAyahIndex];
  const labels = {
    tafsir: "التفسير الميسر",
    nuzul: "أسباب النزول",
    tadabbur: "التدبرات",
    life: "في حياتنا"
  };

  document.getElementById("qurani-ayah-ref").textContent = `آية اليوم · ${item.ref}`;
  document.getElementById("qurani-ayah-text").textContent = item.text;
  document.getElementById("qurani-ayah-detail").textContent = `${labels[APP_STATE.currentAyahAspect]}: ${item[APP_STATE.currentAyahAspect]}`;

  document.getElementById("home-ayah-ref").textContent = `قرآني · ${item.ref}`;
  document.getElementById("home-ayah-text").textContent = item.text;
}

function renderContinueReadingUI() {
  const sNum = Math.max(1, Math.min(114, APP_STATE.bookmarkedSurah || 1));
  const sName = SURAH_NAMES_AR[sNum - 1] || "الفاتحة";
  const pct = Math.max(2, Math.round((sNum / 114) * 100));

  const labelEl = document.getElementById("khatma-juz-label");
  const fillEl = document.getElementById("khatma-bar-fill");
  const motEl = document.getElementById("khatma-motivation");
  const btnEl = document.getElementById("khatma-continue-btn");
  const homeLink = document.getElementById("home-khatma-link");

  if (labelEl) labelEl.textContent = `سورة ${sName} · ${toAr(sNum)} من ١١٤`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (motEl) {
    motEl.textContent = sNum === 1
      ? "ابدأ وردك اليومي الآن — كل حرف بحسنة والحسنة بعشر أمثالها!"
      : `ما شاء الله! وصلت إلى سورة ${sName} (${toAr(pct)}٪) — واصل لتنال نور القرآن وبركته!`;
  }
  if (btnEl) btnEl.innerHTML = `<i class="fas fa-book-open"></i> أكمل القراءة في سورة ${sName}`;
  if (homeLink) homeLink.textContent = `أكمل القراءة · سورة ${sName}`;
}

function continueBookmarkedSurah() {
  const sNum = APP_STATE.bookmarkedSurah || 1;
  selectSurah(sNum);
  navigateTo("mushaf");
}

// ==================== MUSHAF DRAWER, SYNCED RECITERS & AYAH-BY-AYAH TAFSIR ====================
function initMushaf() {
  const recSel = document.getElementById("reciter-selector");
  if (recSel) {
    recSel.innerHTML = RECITERS_LIST.map(
      (r) => `<option value="${r.id}">${r.name}</option>`
    ).join("");
    if (!RECITERS_LIST.some((r) => r.id === APP_STATE.currentReciter)) {
      APP_STATE.currentReciter = RECITERS_LIST[0].id;
    }
    recSel.value = APP_STATE.currentReciter;
    recSel.addEventListener("change", () => {
      APP_STATE.currentReciter = recSel.value;
      localStorage.setItem("gaber_reciter", APP_STATE.currentReciter);
      if (APP_STATE.surahAudioPlaying) {
        const resumeIdx = APP_STATE.currentAudioAyahIdx || 0;
        playAyahAtIndex(resumeIdx);
      }
    });
  }

  document.getElementById("surah-search")?.addEventListener("input", (e) => renderSurahList(e.target.value));
  renderSurahList("");
  loadSurah(APP_STATE.currentSurah);
}

function initFloatingReadButton() {
  const backBtn = document.getElementById("back-to-reading-btn");
  if (!backBtn) return;
  window.addEventListener("scroll", () => {
    if (APP_STATE.route !== "mushaf") {
      backBtn.hidden = true;
      return;
    }
    const tafsirPanel = document.getElementById("mushaf-tafsir-panel");
    if (!tafsirPanel || tafsirPanel.hidden) {
      backBtn.hidden = true;
      return;
    }
    const rect = tafsirPanel.getBoundingClientRect();
    backBtn.hidden = rect.top > window.innerHeight * 0.75;
  }, { passive: true });
}

function scrollToMushafReading() {
  const targetAyah = document.getElementById(`ayah-span-${APP_STATE.lastReadAyahIdx || 0}`);
  if (targetAyah) {
    targetAyah.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const versesEl = document.getElementById("mushaf-verses");
  if (versesEl) versesEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function jumpToTafsirSection() {
  const panel = document.getElementById("mushaf-tafsir-panel");
  if (panel.hidden) {
    await toggleSurahTafsir(true);
  }
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function toggleSurahDrawer() {
  const drawer = document.getElementById("surah-drawer");
  if (drawer?.hidden) openSurahDrawer();
  else closeSurahDrawer();
}

function openSurahDrawer() {
  document.getElementById("surah-drawer").hidden = false;
  document.getElementById("surah-drawer-backdrop").hidden = false;
}

function closeSurahDrawer() {
  document.getElementById("surah-drawer").hidden = true;
  document.getElementById("surah-drawer-backdrop").hidden = true;
}

function renderSurahList(query) {
  const listEl = document.getElementById("surah-list");
  if (!listEl) return;
  const q = query.trim();

  listEl.innerHTML = SURAH_NAMES_AR.map((name, i) => {
    const num = i + 1;
    const rev = MADANI_SURAHS.has(num) ? "مدنية" : "مكية";
    return { num, name, info: `${rev} · آياتها ${toAr(SURAH_COUNTS[i])}` };
  })
    .filter((s) => !q || s.name.includes(q) || String(s.num) === q || toAr(s.num) === q)
    .map((s) => {
      const isBookmarked = s.num === APP_STATE.bookmarkedSurah;
      return `
      <button class="surah-item-btn ${s.num === APP_STATE.currentSurah ? "active" : ""}" onclick="selectSurah(${s.num})">
        <span class="surah-num-box">${toAr(s.num)}</span>
        <span class="surah-name-txt">${s.name}</span>
        ${isBookmarked ? '<span class="bookmark-badge"><i class="fas fa-bookmark"></i> أكمل القراءة</span>' : ""}
        <span class="surah-meta-txt">${s.info}</span>
      </button>
    `;
    })
    .join("");
}

function selectSurah(num) {
  APP_STATE.currentSurah = num;
  document.getElementById("mushaf-tafsir-panel").hidden = true;
  stopSurahAudio();
  closeSurahDrawer(); // Auto-close drawer so full-width Mushaf is immediately visible!
  renderSurahList(document.getElementById("surah-search")?.value || "");
  loadSurah(num);
}

async function loadSurah(num) {
  const name = SURAH_NAMES_AR[num - 1];
  const rev = MADANI_SURAHS.has(num) ? "مدنية" : "مكية";
  document.getElementById("mushaf-surah-title").textContent = `سورة ${name}`;
  document.getElementById("mushaf-surah-meta").textContent = `${rev} · ${toAr(SURAH_COUNTS[num - 1])} آية · رقم ${toAr(num)}`;
  document.getElementById("drawer-surah-btn-label").textContent = `فهرس السور · ${name}`;

  const bismillah = document.getElementById("mushaf-bismillah");
  if (bismillah) bismillah.hidden = (num === 1 || num === 9);

  const versesEl = document.getElementById("mushaf-verses");
  if (num === 1) APP_STATE.tafsirCache[1] = FATIHA_TAFSIR;

  if (APP_STATE.surahCache[num]) {
    renderVersesArray(APP_STATE.surahCache[num]);
    return;
  }

  versesEl.innerHTML = `<div class="muted-text" style="padding:40px 0">جاري تحميل سورة ${name} من المصحف الشريف...</div>`;
  /* النص العثماني بقى محلي: quran/surah/N.json — نفس ملف Quran_text.csv
     اللي جايّ مع خط حفص v20 من مجمع الملك فهد، فالنص والخط بيتبعوا بعض.
     لو الملف مش موجود بنرجع لخدمة المصحف على الإنترنت. */
  try {
    let texts = null, globals = null;
    try {
      const lr = await fetch(`quran/surah/${num}.json`, { cache: "force-cache" });
      if (lr.ok) {
        const lj = await lr.json();
        if (lj && Array.isArray(lj.ayahs) && lj.ayahs.length) { texts = lj.ayahs; globals = lj.g; }
      }
    } catch (_) { /* نكمل على الإنترنت */ }
    if (!texts) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/quran-uthmani`);
      const json = await res.json();
      if (json.code === 200 && json.data?.ayahs) {
        texts = json.data.ayahs.map((a) => a.text);
        globals = json.data.ayahs.map((a) => a.number);
      }
    }
    if (texts) {
      APP_STATE.surahCache[num] = texts;
      APP_STATE.surahGlobalAyahs[num] = globals;
      if (APP_STATE.currentSurah === num) renderVersesArray(texts);
    } else {
      versesEl.innerHTML = `<div class="muted-text">تعذر تحميل السورة الآن.</div>`;
    }
  } catch {
    versesEl.innerHTML = `<div class="muted-text">تعذر الاتصال بخدمة المصحف. يمكنك قراءة سورة الفاتحة أو المحاولة لاحقاً.</div>`;
  }
}

function stripLeadingBismillah(txt) {
  return String(txt)
    .replace(/^[\uFEFF\s]*بِسْمِ\s+[^\s]+\s+الرَّحْمَٰ?نِ\s+الرَّحِيمِ\s*/u, "")
    .replace(/^[\uFEFF\s]*بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰ?نِ\s+ٱلرَّحِيمِ\s*/u, "")
    .replace(/^[\uFEFF\s]*بسم\s+الله\s+الرحمن\s+الرحيم\s*/u, "")
    .trim();
}

function renderVersesArray(ayahs) {
  const versesEl = document.getElementById("mushaf-verses");
  versesEl.innerHTML = ayahs
    .map((txt, idx) => {
      const cleaned = idx === 0 && APP_STATE.currentSurah !== 1 && APP_STATE.currentSurah !== 9
        ? stripLeadingBismillah(txt)
        : txt;
      return `<span class="ayah-span" id="ayah-span-${idx}" onclick="onAyahClick(${idx})">${cleaned} <span class="ayah-end-mark">۝${toAr(idx + 1)}</span></span>`;
    })
    .join(" ");
}

function onAyahClick(ayahIdx) {
  APP_STATE.lastReadAyahIdx = ayahIdx;
  if (APP_STATE.surahAudioPlaying) {
    playAyahAtIndex(ayahIdx);
  }
  focusAyahTafsir(ayahIdx);
}

async function focusAyahTafsir(ayahIdx) {
  APP_STATE.lastReadAyahIdx = ayahIdx;
  const panel = document.getElementById("mushaf-tafsir-panel");
  if (panel.hidden) {
    await toggleSurahTafsir(true);
  }
  const targetCard = document.getElementById(`tafsir-card-${ayahIdx}`);
  if (targetCard) {
    targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
    targetCard.classList.remove("tafsir-flash");
    void targetCard.offsetWidth; // restart animation
    targetCard.classList.add("tafsir-flash");
    setTimeout(() => targetCard.classList.remove("tafsir-flash"), 2100);
  }
}

async function toggleSurahTafsir(forceOpen = false) {
  const panel = document.getElementById("mushaf-tafsir-panel");
  const content = document.getElementById("mushaf-tafsir-content");
  if (!panel.hidden && !forceOpen) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const num = APP_STATE.currentSurah;

  if (APP_STATE.tafsirCache[num]) {
    renderStructuredTafsir(num, APP_STATE.tafsirCache[num]);
    return;
  }

  content.innerHTML = `<div class="muted-text">جاري تحميل التفسير الميسر آية بآية...</div>`;
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/ar.muyassar`);
    const json = await res.json();
    if (json.code === 200 && json.data?.ayahs) {
      APP_STATE.tafsirCache[num] = json.data.ayahs.map((a) => a.text);
      renderStructuredTafsir(num, APP_STATE.tafsirCache[num]);
    } else {
      content.innerHTML = `<div class="muted-text">تعذر تحميل التفسير الميسر حالياً.</div>`;
    }
  } catch {
    content.innerHTML = `<div class="muted-text">تعذر الاتصال بمصدر التفسير.</div>`;
  }
}

function renderStructuredTafsir(surahNum, tafsirAyahs) {
  const content = document.getElementById("mushaf-tafsir-content");
  const quranAyahs = APP_STATE.surahCache[surahNum] || [];
  const surahName = SURAH_NAMES_AR[surahNum - 1];

  content.innerHTML = tafsirAyahs
    .map((tafsirTxt, idx) => {
      const ayahTxt = quranAyahs[idx] || "";
      return `
        <div class="tafsir-ayah-card" id="tafsir-card-${idx}">
          <span class="tafsir-ayah-badge">سورة ${surahName} · الآية ${toAr(idx + 1)}</span>
          ${ayahTxt ? `<div class="tafsir-ayah-quran">${ayahTxt}</div>` : ""}
          <div class="tafsir-ayah-meaning">${tafsirTxt}</div>
        </div>
      `;
    })
    .join("");
}

function getAyahAudioCandidates(reciterId, surahNum, ayahIdx) {
  const rec = RECITERS_LIST.find((r) => r.id === reciterId) || RECITERS_LIST[0];
  const paddedSurah = String(surahNum).padStart(3, "0");
  const paddedAyah = String(ayahIdx + 1).padStart(3, "0");
  const urls = [];

  if (rec.everyAyahFolder) {
    urls.push(`https://everyayah.com/data/${rec.everyAyahFolder}/${paddedSurah}${paddedAyah}.mp3`);
  }

  const globalNum = APP_STATE.surahGlobalAyahs[surahNum]?.[ayahIdx];
  if (rec.alquranEdition && globalNum) {
    urls.push(`https://cdn.islamic.network/quran/audio/128/${rec.alquranEdition}/${globalNum}.mp3`);
  }

  return urls;
}

function highlightPlayingAyah(ayahIdx) {
  document.querySelectorAll(".ayah-span.active-ayah").forEach((el) => el.classList.remove("active-ayah"));
  if (ayahIdx === null || ayahIdx < 0) return;

  const span = document.getElementById(`ayah-span-${ayahIdx}`);
  if (span) {
    span.classList.add("active-ayah");
    // Only auto-scroll if the user is NOT currently reading the Tafsir section below
    const tafsirPanel = document.getElementById("mushaf-tafsir-panel");
    const isReadingTafsir = tafsirPanel && !tafsirPanel.hidden && tafsirPanel.getBoundingClientRect().top < window.innerHeight * 0.7;
    if (!isReadingTafsir) {
      span.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}

function toggleSurahAudio() {
  if (APP_STATE.surahAudioPlaying) {
    stopSurahAudio();
    return;
  }
  playAyahAtIndex(0);
}

function playAyahAtIndex(ayahIdx, candidateTryIdx = 0) {
  const totalAyahs = SURAH_COUNTS[APP_STATE.currentSurah - 1] || 7;
  if (ayahIdx >= totalAyahs) {
    stopSurahAudio();
    return;
  }

  const audio = document.getElementById("surah-audio");
  const lbl = document.getElementById("mushaf-audio-label");
  const icon = document.getElementById("mushaf-audio-icon");
  const syncEl = document.getElementById("ayah-sync-status");

  const candidates = getAyahAudioCandidates(APP_STATE.currentReciter, APP_STATE.currentSurah, ayahIdx);
  if (candidateTryIdx >= candidates.length) {
    stopSurahAudio();
    if (lbl) lbl.textContent = "تعذر تشغيل التلاوة";
    return;
  }

  APP_STATE.surahAudioPlaying = true;
  APP_STATE.currentAudioAyahIdx = ayahIdx;
  highlightPlayingAyah(ayahIdx);

  if (lbl) lbl.textContent = "إيقاف التلاوة";
  if (icon) icon.className = "fas fa-pause";
  if (syncEl) syncEl.textContent = `الآية ${toAr(ayahIdx + 1)} من ${toAr(totalAyahs)}`;

  audio.src = candidates[candidateTryIdx];
  audio.onerror = () => {
    if (APP_STATE.surahAudioPlaying) {
      playAyahAtIndex(ayahIdx, candidateTryIdx + 1);
    }
  };
  audio.onended = () => {
    if (APP_STATE.surahAudioPlaying) {
      playAyahAtIndex(ayahIdx + 1, 0);
    }
  };
  audio.play().catch(() => {
    if (APP_STATE.surahAudioPlaying) {
      playAyahAtIndex(ayahIdx, candidateTryIdx + 1);
    }
  });
}

function stopSurahAudio() {
  const audio = document.getElementById("surah-audio");
  const lbl = document.getElementById("mushaf-audio-label");
  const icon = document.getElementById("mushaf-audio-icon");
  const syncEl = document.getElementById("ayah-sync-status");
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
  APP_STATE.surahAudioPlaying = false;
  APP_STATE.currentAudioAyahIdx = 0;
  highlightPlayingAyah(null);
  if (lbl) lbl.textContent = "استماع للسورة";
  if (icon) icon.className = "fas fa-play";
  if (syncEl) syncEl.textContent = "مزامنة بالآية";
}

function saveMushafBookmark() {
  APP_STATE.bookmarkedSurah = APP_STATE.currentSurah;
  localStorage.setItem("gaber_bookmark_surah", String(APP_STATE.currentSurah));
  renderSurahList(document.getElementById("surah-search")?.value || "");
  renderContinueReadingUI();
  const btn = document.getElementById("mushaf-bookmark-btn");
  if (btn) {
    btn.innerHTML = `<i class="fas fa-check"></i> تم الحفظ`;
    setTimeout(() => (btn.innerHTML = `<i class="fas fa-bookmark"></i> حفظ العلامة`), 2000);
  }
}

// ==================== ADHKAR (ALL vs SEQUENTIAL) ====================
function switchAdhkarSection(sec) {
  document.getElementById("section-adhkar-list").hidden = sec !== "adhkar";
  document.getElementById("section-tasbih-pro").hidden = sec !== "tasbih";
  document.getElementById("section-memorial").hidden = sec !== "memorial";

  document.getElementById("tab-adhkar-list")?.classList.toggle("active", sec === "adhkar");
  document.getElementById("tab-tasbih-pro")?.classList.toggle("active", sec === "tasbih");
  document.getElementById("tab-memorial")?.classList.toggle("active", sec === "memorial");
}

function initAdhkar() {
  setAdhkarDisplayMode(APP_STATE.adhkarDisplayMode);
  setAdhkarMode(APP_STATE.adhkarMode);
}

function setAdhkarMode(mode) {
  APP_STATE.adhkarMode = mode;
  APP_STATE.adhkarSeqIdx = 0;
  document.querySelectorAll("[data-adhkar-cat]").forEach((btn) => {
    btn.classList.toggle("done", btn.getAttribute("data-adhkar-cat") === mode);
  });
  renderAdhkarCards();
}

function setAdhkarDisplayMode(mode) {
  APP_STATE.adhkarDisplayMode = mode;
  localStorage.setItem("gaber_adhkar_disp", mode);
  document.getElementById("disp-all-btn")?.classList.toggle("active-mode", mode === "all");
  document.getElementById("disp-seq-btn")?.classList.toggle("active-mode", mode === "sequential");
  renderAdhkarCards();
}

function renderAdhkarCards() {
  const container = document.getElementById("adhkar-cards-container");
  if (!container) return;
  const items = ADHKAR_DATA[APP_STATE.adhkarMode] || ADHKAR_DATA.morning;

  if (APP_STATE.adhkarDisplayMode === "sequential") {
    const idx = Math.min(APP_STATE.adhkarSeqIdx, items.length - 1);
    const item = items[idx];
    const rem = APP_STATE.dhikrProgress[item.id] ?? item.count;
    const done = rem <= 0;

    container.innerHTML = `
      <div class="dhikr-seq-wrap">
        <div class="muted-center">الذكر ${toAr(idx + 1)} من ${toAr(items.length)}</div>
        <div class="glass-card dhikr-seq-card">
          <div class="scheherazade-lg">${item.text}</div>
          <div class="muted-text">${item.src}</div>
          <button class="btn-gold" onclick="tapDhikr('${item.id}', ${item.count}, true)">
            ${done ? "تم ✓ (التالي)" : `تكرار (${toAr(rem)})`}
          </button>
        </div>
        <div class="action-pills-row">
          <button class="btn-outline-gold btn-sm" onclick="moveAdhkarSeq(-1)">السابق</button>
          <button class="btn-outline-gold btn-sm" onclick="moveAdhkarSeq(1)">التالي</button>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `<div class="adhkar-list">${items
    .map((item) => {
      const rem = APP_STATE.dhikrProgress[item.id] ?? item.count;
      const done = rem <= 0;
      return `
        <div class="dhikr-item-card ${done ? "done" : ""}">
          <div class="scheherazade-md">${item.text}</div>
          <div class="muted-text">${item.src}</div>
          <button class="dhikr-count-btn" onclick="tapDhikr('${item.id}', ${item.count}, false)">
            ${done ? "تم ✓" : `المتبقي: ${toAr(rem)}`}
          </button>
        </div>
      `;
    })
    .join("")}</div>`;
}

// ==================== SOFT INTERACTIVE SOUNDS, TOAST & FONT SETTINGS ====================
let _audioCtx = null;
function playSoftChime(kind = "tap") {
  if (!APP_STATE.alerts.sound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_audioCtx) _audioCtx = new AudioCtx();
    if (_audioCtx.state === "suspended") _audioCtx.resume();

    const now = _audioCtx.currentTime;
    const notes = kind === "celebrate" ? [523.25, 659.25, 783.99] : [587.33];
    notes.forEach((freq, idx) => {
      const osc = _audioCtx.createOscillator();
      const gain = _audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(kind === "celebrate" ? 0.06 : 0.03, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + (kind === "celebrate" ? 0.45 : 0.14));
      osc.connect(gain);
      gain.connect(_audioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.5);
    });
  } catch {}
}

function showToast(msg) {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "app-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.hidden = true; }, 3200);
}

function applyFontSettings() {
  const map = {
    amiri: "'Amiri', serif",
    scheherazade: "'Scheherazade New', serif",
    noto: "'Noto Naskh Arabic', serif"
  };
  document.documentElement.style.setProperty("--app-font", map[APP_STATE.fontFamily] || map.amiri);
  document.documentElement.style.setProperty("--app-font-scale", String(APP_STATE.fontScale || 1));
}

function showCelebration(title, msg, sub = "بارك الله في وقتك وجعلها في ميزان حسناتك") {
  const el = document.getElementById("islamic-celebration");
  if (!el) return;
  document.getElementById("celebration-title").textContent = title;
  document.getElementById("celebration-msg").textContent = msg;
  document.getElementById("celebration-sub").textContent = sub;
  el.hidden = false;
  playSoftChime("celebrate");
  if (navigator.vibrate && APP_STATE.alerts.vibrate) navigator.vibrate([80, 60, 120]);
}

function closeCelebration() {
  const el = document.getElementById("islamic-celebration");
  if (el) el.hidden = true;
}

function tapDhikr(id, maxCount, isSequential) {
  const cur = APP_STATE.dhikrProgress[id] ?? maxCount;
  if (cur > 0) {
    APP_STATE.dhikrProgress[id] = cur - 1;
    playSoftChime("tap");
    if (navigator.vibrate && APP_STATE.alerts.vibrate) navigator.vibrate(25);
  }
  const items = ADHKAR_DATA[APP_STATE.adhkarMode] || [];
  const allDone = items.every((it) => (APP_STATE.dhikrProgress[it.id] ?? it.count) <= 0);

  if (isSequential && (APP_STATE.dhikrProgress[id] ?? 0) <= 0) {
    if (APP_STATE.adhkarSeqIdx < items.length - 1) {
      APP_STATE.adhkarSeqIdx += 1;
    }
  }
  renderAdhkarCards();

  if (allDone && cur > 0) {
    showCelebration(
      "تقبل الله أذكاركم",
      "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ۝ حَصَّنْتَ يَوْمَكَ بِذِكْرِ اللَّهِ",
      "أتممت جميع أذكار هذا القسم بنجاح"
    );
  }
}

function moveAdhkarSeq(delta) {
  const items = ADHKAR_DATA[APP_STATE.adhkarMode] || [];
  APP_STATE.adhkarSeqIdx = (APP_STATE.adhkarSeqIdx + delta + items.length) % items.length;
  renderAdhkarCards();
}

// ==================== PRO TASBIH (GOAL 100) ====================
function initTasbihPro() {
  const pillsEl = document.getElementById("tasbih-phrase-pills");
  if (pillsEl) {
    pillsEl.innerHTML = TASBIH_PHRASES.map(
      (p) => `<button class="wird-chip ${p === APP_STATE.tasbihPhrase ? "done" : ""}" onclick="selectTasbihPhrase('${p}')">${p}</button>`
    ).join("");
  }
  APP_STATE.tasbihTarget = 100;
  updateTasbihUI();
}

function selectTasbihPhrase(phrase) {
  APP_STATE.tasbihPhrase = phrase;
  localStorage.setItem("gaber_tasbih_phrase", phrase);
  document.querySelectorAll("#tasbih-phrase-pills .wird-chip").forEach((b) => {
    b.classList.toggle("done", b.textContent === phrase);
  });
}

function incrementTasbih() {
  APP_STATE.tasbihCount += 1;
  APP_STATE.tasbihTotal += 1;

  const orb = document.getElementById("tasbih-counter-btn");
  if (orb) {
    orb.classList.remove("tap-pop");
    void orb.offsetWidth;
    orb.classList.add("tap-pop");
  }

  if (APP_STATE.tasbihCount === 100) {
    showCelebration(
      "أتممت ١٠٠ تسبيحة",
      "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      "مبارك! وصلت إلى هدف المائة تسبيحة"
    );
  } else if (APP_STATE.tasbihCount > 100) {
    APP_STATE.tasbihCount = 1;
    APP_STATE.tasbihCycle += 1;
    localStorage.setItem("gaber_tasbih_cycle", String(APP_STATE.tasbihCycle));
  }

  localStorage.setItem("gaber_tasbih", String(APP_STATE.tasbihCount));
  localStorage.setItem("gaber_tasbih_total", String(APP_STATE.tasbihTotal));
  playSoftChime("tap");
  if (navigator.vibrate && APP_STATE.alerts.vibrate) navigator.vibrate(20);
  updateTasbihUI();
}

function resetTasbih() {
  APP_STATE.tasbihCount = 0;
  APP_STATE.tasbihCycle = 1;
  localStorage.setItem("gaber_tasbih", "0");
  localStorage.setItem("gaber_tasbih_cycle", "1");
  updateTasbihUI();
}

function updateTasbihUI() {
  const numEl = document.getElementById("tasbih-count-num");
  const tgtEl = document.getElementById("tasbih-target-label");
  const cycEl = document.getElementById("tasbih-cycle-num");
  const totEl = document.getElementById("tasbih-total-num");
  const ring = document.getElementById("tasbih-progress-ring");

  if (numEl) numEl.textContent = toAr(APP_STATE.tasbihCount);
  if (tgtEl) tgtEl.textContent = "من ١٠٠";
  if (cycEl) cycEl.textContent = toAr(APP_STATE.tasbihCycle);
  if (totEl) totEl.textContent = toAr(APP_STATE.tasbihTotal);

  if (ring) {
    const circ = 2 * Math.PI * 100; // 628.3
    const pct = Math.min(1, APP_STATE.tasbihCount / 100);
    ring.style.strokeDasharray = `${circ}`;
    ring.style.strokeDashoffset = `${circ * (1 - pct)}`;
  }
}

// ==================== DECEASED MEMORIAL / SADAQAH JARIYAH ====================
function handleMemorialPhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) {
    APP_STATE.memorialPhotoTemp = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 240;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      APP_STATE.memorialPhotoTemp = canvas.toDataURL("image/jpeg", 0.78);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function initMemorialFromURLOrStorage() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("memorial") === "1" && params.get("name")) {
      const mName = params.get("name");
      const savedLocal = APP_STATE.memorial && APP_STATE.memorial.name === mName ? APP_STATE.memorial : null;
      const goal = parseInt(params.get("goal") || "100", 10) || 100;
      APP_STATE.memorial = {
        name: mName,
        gender: params.get("gender") === "female" ? "female" : "male",
        dhikr: params.get("dhikr") || "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
        goal: [50, 100, 200].includes(goal) ? goal : 100,
        photo: savedLocal?.photo || "",
        count: parseInt(localStorage.getItem(`gaber_mem_cnt_${mName}`) || "0", 10)
      };
      renderMemorialView();
      switchAdhkarSection("memorial");
      navigateTo("adhkar", false);
      return;
    }

    if (APP_STATE.memorial) {
      renderMemorialView();
    }
  } catch (err) {
    console.warn("Memorial init error:", err);
  }
}

function createMemorialPage(e) {
  e.preventDefault();
  const name = document.getElementById("memorial-name-input").value.trim();
  const gender = document.querySelector('input[name="memorial-gender"]:checked')?.value || "male";
  const goal = parseInt(document.querySelector('input[name="memorial-goal"]:checked')?.value || "100", 10);
  const dhikr = document.getElementById("memorial-dhikr-select").value;
  if (!name) return;

  APP_STATE.memorial = {
    name,
    gender,
    goal,
    dhikr,
    photo: APP_STATE.memorialPhotoTemp || "",
    count: parseInt(localStorage.getItem(`gaber_mem_cnt_${name}`) || "0", 10)
  };
  try {
    localStorage.setItem("gaber_memorial", JSON.stringify(APP_STATE.memorial));
  } catch {
    APP_STATE.memorial.photo = "";
    localStorage.setItem("gaber_memorial", JSON.stringify(APP_STATE.memorial));
  }
  renderMemorialView();
}

function renderMemorialView() {
  const m = APP_STATE.memorial;
  if (!m) return;
  const isFemale = m.gender === "female";
  const goal = m.goal || 100;
  const count = m.count || 0;

  document.getElementById("memorial-setup-card").hidden = true;
  document.getElementById("memorial-active-card").hidden = false;

  const photoWrap = document.getElementById("memorial-photo-wrap");
  const photoImg = document.getElementById("memorial-photo-img");
  if (m.photo && photoWrap && photoImg) {
    photoImg.src = m.photo;
    photoWrap.hidden = false;
  } else if (photoWrap) {
    photoWrap.hidden = true;
  }

  document.getElementById("memorial-display-name").textContent = isFemale ? `المغفورة لها بإذن الله: ${m.name}` : `المغفور له بإذن الله: ${m.name}`;
  document.getElementById("memorial-subtitle").textContent = isFemale
    ? "اللهم اجعل هذا الذكر نوراً لها في قبرها ورفعةً في درجاتها"
    : "اللهم اجعل هذا الذكر نوراً له في قبره ورفعةً في درجاته";
  document.getElementById("memorial-dua-label").textContent = isFemale ? "◆ دعاء للمتوفية ◆" : "◆ دعاء للمتوفي ◆";
  document.getElementById("memorial-dua-text").textContent = DECEASED_DUAS[m.gender](m.name);
  document.getElementById("memorial-dhikr-phrase").textContent = m.dhikr;
  document.getElementById("memorial-count-num").textContent = toAr(count);
  document.getElementById("memorial-goal-label").textContent = `من ${toAr(goal)}`;

  const ring = document.getElementById("memorial-progress-ring");
  if (ring) {
    const circ = 2 * Math.PI * 100;
    const pct = Math.min(1, count / goal);
    ring.style.strokeDasharray = `${circ}`;
    ring.style.strokeDashoffset = `${circ * (1 - pct)}`;
  }
}

function incrementMemorialCount() {
  if (!APP_STATE.memorial) return;
  const goal = APP_STATE.memorial.goal || 100;
  APP_STATE.memorial.count = (APP_STATE.memorial.count || 0) + 1;

  const orb = document.getElementById("memorial-orb-btn");
  if (orb) {
    orb.classList.remove("tap-pop");
    void orb.offsetWidth;
    orb.classList.add("tap-pop");
  }

  localStorage.setItem(`gaber_mem_cnt_${APP_STATE.memorial.name}`, String(APP_STATE.memorial.count));
  try {
    localStorage.setItem("gaber_memorial", JSON.stringify(APP_STATE.memorial));
  } catch {}
  renderMemorialView();

  if (APP_STATE.memorial.count === goal) {
    showCelebration(
      "تقبل الله صدقتكم الجارية",
      `تم إتمام ${toAr(goal)} ذكر على روح (${APP_STATE.memorial.name})`,
      "اللهم اجعله نوراً وسروراً في قبره/ها"
    );
  }
  if (navigator.vibrate && APP_STATE.alerts.vibrate) navigator.vibrate(25);
}

function editMemorialSetup() {
  document.getElementById("memorial-active-card").hidden = true;
  document.getElementById("memorial-setup-card").hidden = false;
}

function buildMemorialShareURL() {
  const m = APP_STATE.memorial;
  const url = new URL(window.location.href.split("#")[0].split("?")[0]);
  url.searchParams.set("memorial", "1");
  url.searchParams.set("name", m.name);
  url.searchParams.set("gender", m.gender);
  url.searchParams.set("goal", String(m.goal || 100));
  url.searchParams.set("dhikr", m.dhikr);
  return url.toString();
}

function copyMemorialLink() {
  const link = buildMemorialShareURL();
  navigator.clipboard?.writeText(link).then(() => {
    const lbl = document.getElementById("copy-memorial-label");
    if (lbl) {
      lbl.textContent = "تم نسخ الرابط ✓";
      setTimeout(() => (lbl.textContent = "نسخ رابط المتوفي"), 2000);
    }
  });
}

function shareMemorialWhatsApp() {
  const m = APP_STATE.memorial;
  const link = buildMemorialShareURL();
  const title = m.gender === "female" ? `صدقة جارية على روح المغفورة لها (${m.name})` : `صدقة جارية على روح المغفور له (${m.name})`;
  const msg = `🤍 ${title}\nشاركنا الدعاء وحلقة الذكر من هنا:\n${link}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function openDuaNotebook() {
  const saved = JSON.parse(localStorage.getItem("gaber_dua_notebook") || '["اللهم بلغنا رمضان وبارك لنا فيه وتقبل منا صالح الأعمال","اللهم اغفر لي ولوالدي وأحبتي"]');
  const renderList = () => {
    const itemsHtml = saved.map((d, i) => `
      <div class="glass-card" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px">
        <span>${d}</span>
        <button class="btn-outline-gold btn-sm" onclick="removePersonalDua(${i})">حذف</button>
      </div>
    `).join("");
    openModal(`
      <h2 class="modal-title">◆ دفتر دعواتي ◆</h2>
      <div class="modal-stack">
        <div style="display:flex;gap:8px">
          <input id="new-dua-input" class="gold-input" placeholder="اكتب دعاءً تحب أن تداوم عليه...">
          <button class="btn-gold" onclick="addPersonalDua()">إضافة</button>
        </div>
        <div class="modal-stack">${itemsHtml || '<div class="muted-center">دفترك فارغ حالياً</div>'}</div>
      </div>
    `);
  };
  window.addPersonalDua = () => {
    const val = document.getElementById("new-dua-input")?.value.trim();
    if (!val) return;
    saved.unshift(val);
    localStorage.setItem("gaber_dua_notebook", JSON.stringify(saved));
    renderList();
  };
  window.removePersonalDua = (idx) => {
    saved.splice(idx, 1);
    localStorage.setItem("gaber_dua_notebook", JSON.stringify(saved));
    renderList();
  };
  renderList();
}

// ==================== ZAD AL-MUSLIM (30-DAY LOCK + REAL AI WITH 5 Q / 24H) ====================
function getRamadanDayNumber() {
  const now = new Date();
  const win = ramadanWindow();
  const today = isoOf(now);
  if (today < win.start) return 0; // قبل رمضان
  if (today > win.end) return 30; // بعد رمضان
  const start = new Date(win.start + "T00:00:00");
  return Math.min(30, Math.max(1, Math.floor((now - start) / 86400000) + 1));
}

function getMaxUnlockedDay() {
  const rDay = getRamadanDayNumber();
  return rDay <= 0 ? 1 : rDay;
}

function initZady() {
  APP_STATE.zadyDay = getMaxUnlockedDay();
  renderZady();
}

function changeZadyDay(delta) {
  const maxDay = getMaxUnlockedDay();
  const next = APP_STATE.zadyDay + delta;
  if (next < 1) return;
  if (next > maxDay) {
    showToast(`اليوم ${toAr(next)} رمضان لم يحن موعده بعد — يُفتح في يومه بإذن الله`);
    return;
  }
  APP_STATE.zadyDay = next;
  renderZady();
}

function renderZady() {
  const maxDay = getMaxUnlockedDay();
  const item = ZADY_DAYS[(APP_STATE.zadyDay - 1) % ZADY_DAYS.length];
  document.getElementById("zady-page-title").textContent =
    APP_STATE.mode === "ramadan" ? `◆ سِـــــراج · اليوم ${toAr(APP_STATE.zadyDay)} ◆` : "◆ سِـــــراج ◆";
  document.getElementById("zady-day-badge").textContent = `${toAr(APP_STATE.zadyDay)} رمضان`;
  document.getElementById("zady-seerah-title").textContent = item.seerahTitle;
  document.getElementById("zady-seerah-body").textContent = item.seerahBody;
  document.getElementById("zady-fiqh-text").textContent = item.fiqhText;
  document.getElementById("zady-fiqh-source").textContent = item.fiqhSource;
  document.getElementById("zady-akhlaq-title").textContent = item.akhlaqTitle;
  document.getElementById("zady-akhlaq-body").textContent = item.akhlaqBody;
  document.getElementById("zady-quiz-q").textContent = item.quizQ;
  document.getElementById("zady-asma-name").textContent = item.asmaName;

  const prevBtn = document.getElementById("zady-prev-btn");
  const nextBtn = document.getElementById("zady-next-btn");
  if (prevBtn) {
    prevBtn.disabled = APP_STATE.zadyDay <= 1;
    prevBtn.classList.toggle("zady-day-btn-disabled", APP_STATE.zadyDay <= 1);
  }
  if (nextBtn) {
    nextBtn.disabled = APP_STATE.zadyDay >= maxDay;
    nextBtn.classList.toggle("zady-day-btn-disabled", APP_STATE.zadyDay >= maxDay);
  }

  document.getElementById("home-zady-title").textContent = item.seerahTitle;
  document.getElementById("home-zady-desc").textContent = item.seerahBody;

  const feedbackEl = document.getElementById("zady-quiz-feedback");
  if (feedbackEl) feedbackEl.hidden = true;

  const optsEl = document.getElementById("zady-quiz-options");
  if (optsEl) {
    optsEl.innerHTML = item.quizOptions
      .map((opt) => `<button class="quiz-opt-btn" onclick="answerZadyQuiz(this, '${opt}')">${opt}</button>`)
      .join("");
  }
}

function answerZadyQuiz(btn, picked) {
  const item = ZADY_DAYS[(APP_STATE.zadyDay - 1) % ZADY_DAYS.length];
  document.querySelectorAll(".quiz-opt-btn").forEach((b) => b.classList.remove("correct", "wrong"));
  const feedbackEl = document.getElementById("zady-quiz-feedback");

  if (picked === item.quizAnswer) {
    btn.classList.add("correct");
    feedbackEl.textContent = `إجابة صحيحة! ${item.quizExplain}`;
  } else {
    btn.classList.add("wrong");
    feedbackEl.textContent = "حاول مرة أخرى — فكّر قليلاً!";
  }
  feedbackEl.hidden = false;
}

function openAsmaModal() {
  const item = ZADY_DAYS[(APP_STATE.zadyDay - 1) % ZADY_DAYS.length];
  openModal(`
    <h2 class="modal-title">◆ أسماء الله الحسنى ◆</h2>
    <div style="text-align:center;display:flex;flex-direction:column;gap:12px">
      <div style="font-family:'Aref Ruqaa',serif;font-size:46px;color:var(--gold-light)">${item.asmaName}</div>
      <p style="font-size:19px;line-height:1.8;margin:0">${item.asmaMeaning}</p>
    </div>
  `);
}

// ==================== GREETING CARD STUDIO & EXPORTS ====================
function openGreetingModal() {
  openModal(`
    <h2 class="modal-title">◆ صمم كارت تهنئة Gaber Group ◆</h2>
    <div class="modal-stack">
      <input id="card-user-name" class="gold-input" placeholder="اكتب اسمك هنا (مثال: أحمد جابر)" value="">
      <input id="card-user-msg" class="gold-input" placeholder="رسالة التهنئة" value="كل عام وأنتم بخير بمناسبة شهر رمضان المبارك">
      <canvas id="greeting-canvas" class="card-preview-canvas" width="900" height="540"></canvas>
      <div class="action-pills-row">
        <button class="btn-gold" onclick="downloadGreetingCard()">تحميل الكارت PNG</button>
        <button class="btn-outline-gold" onclick="drawGreetingCard()">تحديث المعاينة</button>
      </div>
    </div>
  `);

  document.getElementById("card-user-name")?.addEventListener("input", drawGreetingCard);
  document.getElementById("card-user-msg")?.addEventListener("input", drawGreetingCard);
  setTimeout(drawGreetingCard, 80);
}

function drawGreetingCard() {
  const canvas = document.getElementById("greeting-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const name = document.getElementById("card-user-name")?.value.trim() || "أسرة جابر جروب";
  const msg = document.getElementById("card-user-msg")?.value.trim() || "رمضان كريم";

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.25, 30, w * 0.5, h * 0.5, w * 0.78);
  grad.addColorStop(0, "#175448");
  grad.addColorStop(0.62, "#071E19");
  grad.addColorStop(1, "#04100E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle Islamic corner stars
  ctx.strokeStyle = "rgba(217, 181, 108, 0.22)";
  ctx.lineWidth = 1.5;
  [[66, 66], [w - 66, 66], [66, h - 66], [w - 66, h - 66]].forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.restore();
  });

  // Double gold border
  ctx.strokeStyle = "#D9B56C";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.strokeStyle = "rgba(243, 223, 174, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Crescent Icon
  ctx.fillStyle = "#F3DFAE";
  ctx.beginPath();
  ctx.arc(w / 2, 102, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#114037";
  ctx.beginPath();
  ctx.arc(w / 2 - 13, 95, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#E6C679";
  ctx.textAlign = "center";
  ctx.font = "22px Amiri, serif";
  ctx.fillText("﴿شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ﴾", w / 2, 162);

  ctx.fillStyle = "#F3DFAE";
  ctx.font = "bold 58px 'Aref Ruqaa', Amiri, serif";
  ctx.fillText("رمضان كريم", w / 2, 232);

  ctx.fillStyle = "#F7F1E3";
  ctx.font = "28px Amiri, serif";
  ctx.fillText(msg, w / 2, 295);

  ctx.fillStyle = "#E6C679";
  ctx.font = "bold 34px Amiri, serif";
  ctx.fillText(`مع خالص الدعاء والمحبة: ${name}`, w / 2, 362);

  ctx.fillStyle = "#CFC7B2";
  ctx.font = "20px Amiri, serif";
  ctx.fillText("تقبل الله منا ومنكم الصيام والقيام وصالح الأعمال", w / 2, 422);

  ctx.fillStyle = "rgba(243, 223, 174, 0.78)";
  ctx.font = "19px 'Reem Kufi', sans-serif";
  ctx.fillText("Gaber Group · صدقة جارية ورفيقك في العبادة · ١٤٤٨ هـ", w / 2, 474);
}

function downloadGreetingCard() {
  const canvas = document.getElementById("greeting-canvas");
  if (!canvas) return;
  const link = document.createElement("a");
  link.download = "Gaber-Group-Ramadan-2027-Card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function exportImsakiyaPDF() {
  navigateTo("imsakiya");
  setTimeout(() => window.print(), 250);
}

function shareImsakiyaImage() {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(480, 140, 40, 480, 340, 620);
  grad.addColorStop(0, "#14493F");
  grad.addColorStop(0.65, "#071E19");
  grad.addColorStop(1, "#04100E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 680);

  ctx.strokeStyle = "#D9B56C";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 916, 636);
  ctx.strokeStyle = "rgba(243, 223, 174, 0.4)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(34, 34, 892, 612);

  ctx.fillStyle = "#E6C679";
  ctx.textAlign = "center";
  ctx.font = "22px Amiri, serif";
  ctx.fillText("﴿أَيَّامًا مَّعْدُودَاتٍ﴾ · تقبل الله منا ومنكم الصيام والقيام", 480, 74);

  ctx.fillStyle = "#F3DFAE";
  ctx.font = "bold 46px 'Aref Ruqaa', Amiri, serif";
  ctx.fillText("إمساكية رمضان ١٤٤٨ · ٢٠٢٧", 480, 128);

  ctx.fillStyle = "#CFC7B2";
  ctx.font = "23px Amiri, serif";
  ctx.fillText("بتوقيت القاهرة · صُممت عوناً على العبادة والطاعة", 480, 168);

  APP_STATE.days.slice(0, 6).forEach((day, idx) => {
    const y = 224 + idx * 58;
    const f = parseTimeToMinutes(day.timings.Fajr);
    const m = parseTimeToMinutes(day.timings.Maghrib);
    ctx.fillStyle = idx === 0 ? "rgba(230,198,121,0.22)" : "rgba(255,255,255,0.06)";
    ctx.fillRect(68, y - 32, 824, 46);
    ctx.fillStyle = "#F3DFAE";
    ctx.font = "22px 'Reem Kufi', sans-serif";
    ctx.fillText(`${toAr(idx + 1)} رمضان   |   الإمساك ${formatMinutes12Ar(f - 10)}   |   الفجر ${formatMinutes12Ar(f)}   |   المغرب ${formatMinutes12Ar(m)}`, 480, y);
  });

  ctx.fillStyle = "#E6C679";
  ctx.font = "21px Amiri, serif";
  ctx.fillText("شارك الإمساكية بنية الدال على الخير · Gaber Group", 480, 594);
  ctx.fillStyle = "#CFC7B2";
  ctx.font = "18px 'Reem Kufi', sans-serif";
  const shareHost = siteBaseURL().replace(/^https?:\/\//, "").replace(/\/$/, "");
  ctx.fillText(shareHost || "افتح الموقع من رابطه وشاركه", 480, 628);

  const link = document.createElement("a");
  link.download = `Imsakiya-Gaber-Group-2027-Cairo.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function downloadImsakiyaICS() {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gaber Group//Ramadan 1448//AR"];
  APP_STATE.days.forEach((day, idx) => {
    const [d, m, y] = day.date.gregorian.date.split("-").map(Number);
    const [mh, mmin] = day.timings.Maghrib.split(" ")[0].split(":").map(Number);
    const dateStr = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
    const startStr = `${dateStr}T${String(mh).padStart(2, "0")}${String(mmin).padStart(2, "0")}00`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:ramadan-1448-day-${idx + 1}@gabergroup`);
    lines.push(`DTSTART:${startStr}`);
    lines.push(`SUMMARY:إفطار ${idx + 1} رمضان ١٤٤٨ - Gaber Group`);
    lines.push("DESCRIPTION:موعد أذان المغرب والإفطار بتوقيت إمساكية Gaber Group");
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Gaber-Group-Ramadan-2027.ics";
  a.click();
  URL.revokeObjectURL(url);
}

// ==================== MORE TOOLS MODALS ====================
function openToolModal(tool) {
  if (tool === "last10") {
    renderLast10Modal(21);
  } else if (tool === "settings") {
    const scalePct = Math.round((APP_STATE.fontScale || 1) * 100);
    openModal(`
      <h2 class="modal-title">◆ إعدادات الموقع ◆</h2>
      <div class="modal-stack">
        <div class="settings-group">
          <div class="gold-kicker">المظهر (الثيم)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="wird-chip ${APP_STATE.theme === "dark" ? "done" : ""}" onclick="selectTheme('dark', event); openToolModal('settings');">ليلي زمردي</button>
            <button class="wird-chip ${APP_STATE.theme === "light" ? "done" : ""}" onclick="selectTheme('light', event); openToolModal('settings');">نهاري مشرق</button>
            <button class="wird-chip ${APP_STATE.theme === "reading" ? "done" : ""}" onclick="selectTheme('reading', event); openToolModal('settings');">قراءة داكن</button>
          </div>
        </div>

        <div class="settings-group">
          <div class="gold-kicker">الخط العربي</div>
          <select id="settings-font-select" class="gold-input" onchange="changeSiteFont(this.value)">
            <option value="amiri" ${APP_STATE.fontFamily === "amiri" ? "selected" : ""}>خط أميري (الافتراضي)</option>
            <option value="scheherazade" ${APP_STATE.fontFamily === "scheherazade" ? "selected" : ""}>خط شهرزاد النسخي</option>
            <option value="noto" ${APP_STATE.fontFamily === "noto" ? "selected" : ""}>خط النسخ الإسلامي الحديث</option>
          </select>
          <div class="settings-row">
            <span class="muted-text">حجم الخط: <strong id="font-scale-label" class="gold-text">${toAr(scalePct)}٪</strong></span>
            <button class="btn-outline-gold btn-sm" onclick="changeSiteFontScale(1); openToolModal('settings');">افتراضي</button>
          </div>
          <input type="range" min="0.88" max="1.35" step="0.05" value="${APP_STATE.fontScale}" oninput="changeSiteFontScale(this.value)" style="accent-color:#E6C679;width:100%">
        </div>

        <label class="glass-card" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center">
          <span>أصوات تفاعلية هادئة (التسبيح والأذكار)</span>
          <input type="checkbox" ${APP_STATE.alerts.sound ? "checked" : ""} onchange="toggleAlertOpt('sound', this.checked)" style="accent-color:#E6C679;width:18px;height:18px">
        </label>
        <label class="glass-card" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center">
          <span>الاهتزاز (Vibration) عند الذكر</span>
          <input type="checkbox" ${APP_STATE.alerts.vibrate ? "checked" : ""} onchange="toggleAlertOpt('vibrate', this.checked)" style="accent-color:#E6C679;width:18px;height:18px">
        </label>
        <label class="glass-card" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center">
          <span>تنبيه مدفع الإفطار وقت المغرب</span>
          <input type="checkbox" ${APP_STATE.alerts.cannon ? "checked" : ""} onchange="toggleAlertOpt('cannon', this.checked)" style="accent-color:#E6C679;width:18px;height:18px">
        </label>
        <div class="settings-group">
          <div class="gold-kicker">تنبيهات الصلاة على النبي ﷺ</div>
          <p class="muted-text" style="margin:0;font-size:14px;line-height:1.7">خمس مرات في اليوم: ٧:٠٠ ص، ١٠:٣٠ ص، ١:٠٠ م، ٤:٣٠ م، ٧:٣٠ م، وكل وقت بصيغة مختلفة.</p>
          <label class="settings-row" style="justify-content:space-between;gap:12px">
            <span>مفعّلة</span>
            <input type="checkbox" id="salawat-opt" onchange="window.SirajNotify && window.SirajNotify.setEnabled(this.checked)" style="accent-color:#E6C679;width:18px;height:18px">
          </label>
          <p class="muted-text" id="salawat-note" style="margin:0;font-size:13px;line-height:1.7"></p>
        </div>
        <button class="btn-gold" id="push-optin-btn" onclick="triggerPushOptIn()">تفعيل إشعارات مواقيت الصلاة</button>
      </div>
    `);
    setTimeout(() => { window.SirajNotify && window.SirajNotify.paint(); paintPushButton(); }, 0);
  } else if (tool === "zakat") {
    openModal(`
      <h2 class="modal-title">◆ حاسبة الزكاة ◆</h2>
      <div class="modal-stack">
        <label class="muted-text">إجمالي المدخرات المالية (بالجنيه المصري)</label>
        <input id="zakat-cash" type="number" class="gold-input" placeholder="مثال: 100000" oninput="calcZakat()">
        <label class="muted-text">عدد أفراد الأسرة لزكاة الفطر (تقدير ٤٠ جنيهاً للفرد)</label>
        <input id="zakat-fitr-count" type="number" class="gold-input" value="1" min="0" oninput="calcZakat()">
        <div class="glass-card" style="padding:16px;text-align:center" id="zakat-result">
          أدخل المبلغ لحساب زكاة المال (٢.٥٪) وزكاة الفطر
        </div>
      </div>
    `);
  } else if (tool === "about") {
    openModal(`
      <h2 class="modal-title">◆ عن Gaber Group ◆</h2>
      <div style="text-align:center;display:flex;flex-direction:column;gap:12px">
        <div class="ruqaa-lg-gold">صدقة جارية وخدمة للإسلام والمسلمين</div>
        <p style="margin:0;font-size:18px;line-height:1.9">
          صُمم هذا الموقع وطُوّر بواسطة <strong>أحمد خالد جابر</strong> خالصاً لوجه الله تعالى؛ ليكون عوناً للمسلمين في عبادتهم اليومية، وتيسيراً لقراءة القرآن الكريم والأذكار ومواقيت الصلاة في كل وقت.
        </p>
        <p style="margin:0;font-size:16px;line-height:1.8;color:var(--text-muted)">
          هذا العمل غير ربحي تماماً وخالٍ من الإعلانات؛ لا نبتغي منه إلا رضا الله ونفع الناس. نسألكم الدعاء بظهر الغيب بالقبول والبركة وحسن الخاتمة.
        </p>
        <a href="https://linktr.ee/gaber_group" target="_blank" rel="noopener" class="btn-gold">تواصل مع أحمد خالد جابر · Gaber Group</a>
      </div>
    `);
  }
}

function renderLast10Modal(selectedNight) {
  const currentRamadanDay = getRamadanDayNumber(); // 0 before Ramadan
  const savedKhatma = JSON.parse(localStorage.getItem("gaber_last10_khatma") || "{}");
  const doneCount = LAST_10_NIGHTS_DATA.filter((n) => savedKhatma[n.night]).length;
  const pct = Math.round((doneCount / 10) * 100);

  const selectedObj = LAST_10_NIGHTS_DATA.find((x) => x.night === selectedNight) || LAST_10_NIGHTS_DATA[0];
  const isSelectedUnlocked = currentRamadanDay >= selectedObj.night;

  const gridHtml = LAST_10_NIGHTS_DATA.map((item) => {
    const unlocked = currentRamadanDay >= item.night;
    const isActive = item.night === selectedNight;
    return `
      <button class="last10-night-btn ${isActive ? "active" : ""} ${unlocked ? "" : "is-locked"}" onclick="onLast10NightClick(${item.night}, ${unlocked})">
        <span>${unlocked ? "🔓" : "🔒"} ليلة ${toAr(item.night)} ${item.odd ? "★" : ""}</span>
        <small class="muted-text">${item.khatmaGoal}</small>
      </button>
    `;
  }).join("");

  const detailHtml = isSelectedUnlocked
    ? `
      <div class="last10-night-detail">
        <div class="gold-kicker">ماذا كان يفعل النبي ﷺ في ${selectedObj.title}</div>
        <p style="margin:0;font-size:17px;line-height:1.8">${selectedObj.sunnah}</p>
        <label class="gold-check" style="justify-content:center;margin-top:6px">
          <input type="checkbox" ${savedKhatma[selectedObj.night] ? "checked" : ""} onchange="toggleLast10Khatma(${selectedObj.night}, this.checked)">
          <span>أتممت ورد هذه الليلة (${selectedObj.khatmaGoal})</span>
        </label>
      </div>
    `
    : `
      <div class="last10-night-detail">
        <div class="gold-kicker">🔒 ليلة ${toAr(selectedObj.night)} رمضان مغلقة حالياً</div>
        <p style="margin:0;font-size:16px;color:var(--text-muted)">تُفتح هذه الليلة تلقائياً عند حلول يوم ${toAr(selectedObj.night)} رمضان ١٤٤٨ هـ بإذن الله لتعيش أجواءها وهدي النبي ﷺ فيها يوماً بيوم.</p>
      </div>
    `;

  openModal(`
    <h2 class="modal-title">◆ العشر الأواخر وليلة القدر ◆</h2>
    <div class="modal-stack">
      <div class="last10-khatma-box">
        <div class="khatma-head" style="font-size:17px">
          <b>هدف العشر الأواخر: ختمة كاملة</b>
          <span class="gold-text">${toAr(doneCount)} / ١٠ ليالٍ</span>
        </div>
        <div class="khatma-bar-bg"><div class="khatma-bar-fill" style="width:${pct}%"></div></div>
        <div class="muted-text">الخطة: ٣ أجزاء كل ليلة لتختم القرآن كاملاً في العشر الأواخر</div>
      </div>
      <div class="last10-nights-grid">${gridHtml}</div>
      ${detailHtml}
    </div>
  `);
}

window.onLast10NightClick = (nightNum, unlocked) => {
  if (!unlocked) {
    showToast(`تنبيه: ليلة ${toAr(nightNum)} رمضان لم تحن بعد — تُفتح في موعدها بالتقويم`);
  }
  renderLast10Modal(nightNum);
};

window.toggleLast10Khatma = (nightNum, val) => {
  const saved = JSON.parse(localStorage.getItem("gaber_last10_khatma") || "{}");
  saved[nightNum] = val;
  localStorage.setItem("gaber_last10_khatma", JSON.stringify(saved));
  if (val) playSoftChime("tap");
  renderLast10Modal(nightNum);
};

function changeSiteFont(fontKey) {
  APP_STATE.fontFamily = fontKey;
  localStorage.setItem("gaber_font", fontKey);
  applyFontSettings();
}

function changeSiteFontScale(val) {
  const scale = Math.min(1.35, Math.max(0.88, parseFloat(val) || 1));
  APP_STATE.fontScale = scale;
  localStorage.setItem("gaber_font_scale", String(scale));
  applyFontSettings();
  const lbl = document.getElementById("font-scale-label");
  if (lbl) lbl.textContent = `${toAr(Math.round(scale * 100))}٪`;
}

function toggleAlertOpt(key, val) {
  APP_STATE.alerts[key] = val;
  localStorage.setItem("gaber_alerts", JSON.stringify(APP_STATE.alerts));
}

async function triggerPushOptIn() {
  const btn = document.getElementById("push-optin-btn");
  const setBtn = (text, disabled) => { if (btn) { btn.textContent = text; btn.disabled = !!disabled; } };
  const P = window.SirajPush;
  if (!P || !P.supported()) { setBtn("المتصفح مش بيدعم الإشعارات", true); return; }
  setBtn("جارٍ التنفيذ…", true);
  try {
    const active = await P.current();
    const result = active ? await P.disable() : await P.enable();
    if (result.state === "on") setBtn("إيقاف إشعارات مواقيت الصلاة", false);
    else if (result.state === "denied") setBtn("الإشعارات مرفوضة من إعدادات المتصفح", false);
    else if (result.state === "unsupported") setBtn("المتصفح مش بيدعم الإشعارات", true);
    else if (!result.ok) setBtn("ما قدرناش نسجّل — جرّب تاني", false);
    else setBtn("تفعيل إشعارات مواقيت الصلاة", false);
  } catch (error) {
    setBtn("ما قدرناش نسجّل — جرّب تاني", false);
  }
}

async function paintPushButton() {
  const btn = document.getElementById("push-optin-btn");
  if (!btn || !window.SirajPush) return;
  const state = await window.SirajPush.state();
  if (state === "on") btn.textContent = "إيقاف إشعارات مواقيت الصلاة";
  else if (state === "denied") btn.textContent = "الإشعارات مرفوضة من إعدادات المتصفح";
  else if (state === "unsupported") { btn.textContent = "المتصفح مش بيدعم الإشعارات"; btn.disabled = true; }
}

function calcZakat() {
  const cash = parseFloat(document.getElementById("zakat-cash")?.value || "0") || 0;
  const fitrCount = parseInt(document.getElementById("zakat-fitr-count")?.value || "0", 10) || 0;
  const malZakat = Math.round(cash * 0.025);
  const fitrZakat = fitrCount * 40;
  const resEl = document.getElementById("zakat-result");
  if (resEl) {
    resEl.innerHTML = `
      <div>زكاة المال (٢.٥٪): <strong class="gold-text">${toAr(malZakat)} ج.م</strong></div>
      <div style="margin-top:6px">زكاة الفطر (${toAr(fitrCount)} فرد): <strong class="gold-text">${toAr(fitrZakat)} ج.م</strong></div>
      <div style="margin-top:8px;border-top:1px solid var(--border-soft);padding-top:8px">الإجمالي: <strong class="gold-text">${toAr(malZakat + fitrZakat)} ج.م</strong></div>
    `;
  }
}

function showCannon() {
  const el = document.getElementById("cannon-overlay");
  if (el) el.hidden = false;
  if (navigator.vibrate && APP_STATE.alerts.vibrate) navigator.vibrate([200, 100, 200]);
}

function closeCannon() {
  const el = document.getElementById("cannon-overlay");
  if (el) el.hidden = true;
}

function openModal(html) {
  const backdrop = document.getElementById("app-modal");
  const body = document.getElementById("modal-body-content");
  if (!backdrop || !body) return;
  body.innerHTML = html;
  backdrop.hidden = false;
}

function closeModal() {
  const backdrop = document.getElementById("app-modal");
  if (backdrop) backdrop.hidden = true;
}

document.getElementById("app-modal")?.addEventListener("click", (e) => {
  if (e.target.id === "app-modal") closeModal();
});

function initTiltEffect() {
  const card = document.getElementById("tilt-card");
  if (!card) return;
  card.addEventListener("mousemove", (e) => {
    if (window.innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
}
