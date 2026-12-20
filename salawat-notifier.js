/* ==================== تنبيهات الصلاة على النبي ﷺ ====================
   خمس مرات في اليوم بأوقات ثابتة: ٧:٠٠ ص، ١٠:٣٠ ص، ١:٠٠ م، ٤:٣٠ م، ٧:٣٠ م.
   - كل وقت بصيغة مختلفة، والصيغة بتتبدّل من يوم ليوم.
   - النص كله عام من غير أي اسم مستخدم، والعنوان ثابت: «الصلاة على النبي ﷺ».
   - سقف يومي واحد (٥) بيتعدّ فيه كل تنبيه محلي في الموقع، مش بس الصلاة على النبي.
   - المفتاح في «المزيد» ← «إعدادات الموقع».
   حد صريح: الإرسال من السيرفر (web push) لسه مش متوصّل،
   فالتنبيهات دي بتظهر والمتصفح مفتوح على الموقع أو التطبيق مثبّت. */
(function () {
  const CAP = 5;
  const K_ON = "gaber_salawat_on";
  const K_DAY = "gaber_notif_day";
  const CATCHUP = 90; /* دقيقة */

  const SLOTS = [
    { id: 0, name: "الصبح", at: 7 * 60 },
    { id: 1, name: "الضحى", at: 10 * 60 + 30 },
    { id: 2, name: "الظهر", at: 13 * 60 },
    { id: 3, name: "العصر", at: 16 * 60 + 30 },
    { id: 4, name: "المساء", at: 19 * 60 + 30 },
  ];

  const FORMULAS = [
    "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ",
    "صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ",
  ];
  const LINES = [
    ["صبّح بالصلاة على النبي ﷺ.", "أول ما تصحى، صلِّ على النبي ﷺ.", "بداية اليوم بالصلاة على النبي ﷺ."],
    ["وقت الضحى، لا تنسَ الصلاة على النبي ﷺ.", "في ضحاك، صلِّ على النبي ﷺ.", "وقفة قصيرة في الضحى للصلاة على النبي ﷺ."],
    ["مع الظهر، صلِّ على النبي ﷺ.", "وقت الظهر، صلاة على النبي ﷺ.", "بعد الظهر، لا تنسَ الصلاة على النبي ﷺ."],
    ["بعد العصر، وقتٌ للصلاة على النبي ﷺ.", "العصر، وصلِّ على النبي ﷺ.", "قبل ما تغرب الشمس، صلِّ على النبي ﷺ."],
    ["قبل المغرب، صلِّ على النبي ﷺ.", "قرب المغرب، صلاة على النبي ﷺ.", "آخر النهار، صلِّ على النبي ﷺ."],
  ];

  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const dayOfYear = (d) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const read = (k, dflt) => { try { const v = localStorage.getItem(k); return v === null ? dflt : JSON.parse(v); } catch (e) { return dflt; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function enabled() { return read(K_ON, true) !== false; }
  function log(now) {
    const l = read(K_DAY, null);
    const key = dayKey(now || new Date());
    if (!l || l.date !== key) return { date: key, slots: [], total: 0 };
    return l;
  }
  function save(l) { write(K_DAY, l); }

  /* أي تنبيه محلي في الموقع لازم يعدّي من هنا عشان السقف يتحسب مرة واحدة */
  function budgetLeft(now) { const l = log(now); return Math.max(0, CAP - (l.total || 0)); }
  function noteSent(now) { const l = log(now); l.total = (l.total || 0) + 1; save(l); }

  function dueSlots(now) {
    const l = log(now);
    const mins = now.getHours() * 60 + now.getMinutes();
    const out = [];
    for (const s of SLOTS) {
      if (mins >= s.at && mins <= s.at + CATCHUP && l.slots.indexOf(s.id) < 0) out.push(s.id);
    }
    return out;
  }

  function textFor(slot, now) {
    const v = dayOfYear(now) % 3;
    return {
      title: "الصلاة على النبي ﷺ",
      body: LINES[slot][v] + " " + FORMULAS[(slot + v) % FORMULAS.length],
    };
  }

  async function show(title, body) {
    const opts = { body, dir: "rtl", lang: "ar", tag: "salawat", renotify: false, icon: "./icon-192.png", badge: "./icon-192.png" };
    try {
      if (!("Notification" in window) || Notification.permission !== "granted") return false;
      const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
      new Notification(title, opts);
      return true;
    } catch (e) { return false; }
  }

  function tick(now, sender) {
    now = now || new Date();
    if (!enabled()) return [];
    const l = log(now);
    const left = budgetLeft(now);
    if (left <= 0) return [];
    const due = dueSlots(now).slice(0, left);
    const fired = [];
    for (const slot of due) {
      const t = textFor(slot, now);
      const send = sender || ((ti, bd) => { show(ti, bd); });
      send(t.title, t.body);
      l.slots.push(slot);
      l.total = (l.total || 0) + 1;
      save(l);
      fired.push(slot);
    }
    return fired;
  }

  /* الواجهة: صف في «إعدادات الموقع» */
  function noteText() {
    const perm = ("Notification" in window) ? Notification.permission : "unsupported";
    const on = enabled();
    const left = budgetLeft(new Date());
    if (perm === "denied") return "الإشعارات مرفوضة من المتصفح. اسمح بها من إعدادات الموقع في المتصفح عشان التنبيهات تشتغل.";
    if (!on) return "مقفولة. اضغط «مفعّلة» عشان ترجع.";
    if (perm === "default") return "محتاجة إذن الإشعارات من المتصفح. اضغط «تفعيل إشعارات مواقيت الصلاة» تحت واسمح، وبعدها هتشتغل.";
    return `شغالة. باقي ${left} من ${CAP} تنبيهات النهاردة. بتظهر والمتصفح مفتوح على الموقع، وهتوصل كمان والموقع مقفول أول ما التنبيهات تتشغّل بالكامل.`;
  }

  function paint() {
    const box = document.getElementById("salawat-opt");
    const note = document.getElementById("salawat-note");
    if (box) box.checked = enabled();
    if (note) note.textContent = noteText();
  }

  async function setEnabled(next) {
    write(K_ON, !!next);
    if (next && "Notification" in window && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch (e) {}
    }
    paint();
    if (next) setTimeout(() => { tick(); paint(); }, 600);
  }

  function start() {
    setTimeout(() => tick(), 3000);
    setInterval(() => tick(), 45000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { tick(); paint(); } });
  }

  window.SirajNotify = { CAP, SLOTS, dueSlots, textFor, tick, budgetLeft, noteSent, enabled, show, paint, noteText, setEnabled };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
