/* ================================================================= */
/* كروت أول زيارة — خطوتين: التثبيت، وبعده الإشعارات                  */
/*                                                                    */
/* ١) «ثبّت سِــراج على شاشتك» — بأزرار حقيقية على أندرويد/كروم عبر     */
/*    beforeinstallprompt، وعلى iOS خطوتين مكتوبتين بدل زرار ميّت.     */
/* ٢) «خلّي سِـــــراج ينبّهك» — طلب الإذن، وبيظهر بعد الأولى.          */
/*                                                                    */
/* القواعد: كل كارت ليه تذكير رفض مستقل، ومش بيتعرض تاني لو الشرط       */
/* اتحقّق، وبيستنّى شاشة البداية تخلص، وثابت فمش بيزحزح حاجة.           */
/* ================================================================= */

(function () {
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const INSTALL_KEY = 'siraj_install_prompt_dismissed_at';
  const PUSH_KEY = 'siraj_push_prompt_dismissed_at';
  const SPLASH_GRACE_MS = 900;
  const BETWEEN_STEPS_MS = 700;

  let installEvent = null;
  let installedFired = false;
  let started = false;

  /* ---------- أدوات ---------- */

  function readTime(key) {
    try {
      return Number(localStorage.getItem(key) || 0);
    } catch {
      return 0;
    }
  }

  function writeTime(key) {
    try {
      localStorage.setItem(key, String(Date.now()));
    } catch {
      /* التخزين مقفول: الكارت ممكن يرجع في زيارة جاية، مقبول */
    }
  }

  function dismissedRecently(key) {
    const at = readTime(key);
    return at > 0 && Date.now() - at < WEEK_MS;
  }

  function isStandalone() {
    try {
      if (window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
    } catch {
      /* متصفح قديم */
    }
    return window.navigator.standalone === true;
  }

  function isIOS() {
    const ua = navigator.userAgent || '';
    if (/iP(hone|ad|od)/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function el(html) {
    const wrap = document.createElement('div');
    wrap.innerHTML = html.trim();
    return wrap.firstElementChild;
  }

  function mount(card, id) {
    document.getElementById(id)?.remove();
    card.id = id;
    document.body.appendChild(card);
    requestAnimationFrame(() => card.classList.add('is-visible'));
  }

  function unmount(card, done) {
    card.classList.remove('is-visible');
    setTimeout(() => {
      card.remove();
      if (done) done();
    }, 260);
  }

  function whenSplashGone(callback) {
    const splash = document.getElementById('splash');
    if (!splash || splash.classList.contains('fade-out')) {
      setTimeout(callback, 400);
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      const done = splash.classList.contains('fade-out') || !splash.isConnected;
      if (done || Date.now() - started > 20000) {
        clearInterval(timer);
        setTimeout(callback, done ? SPLASH_GRACE_MS : 400);
      }
    }, 250);
  }

  /* ---------- الخطوة ١: التثبيت ---------- */

  function installCardIOS() {
    return el(`
      <div class="glass-card onboard-card" role="dialog" aria-labelledby="install-title" dir="rtl">
        <div class="onboard-card__head">
          <span class="onboard-card__icon" aria-hidden="true">📲</span>
          <strong id="install-title" class="onboard-card__title gold-text">ثبّت سِــراج على شاشتك</strong>
        </div>
        <p class="onboard-card__body muted-text">أسرع، وبيشتغل من غير نت، والإشعارات بتوصل أحسن.</p>
        <ol class="onboard-card__steps muted-text">
          <li>دوس على زر المشاركة في سفاري</li>
          <li>اختار «إضافة إلى الشاشة الرئيسية»</li>
        </ol>
        <div class="onboard-card__actions">
          <button type="button" class="btn-outline-gold onboard-card__no">تمام</button>
        </div>
      </div>`);
  }

  function installCardAndroid() {
    return el(`
      <div class="glass-card onboard-card" role="dialog" aria-labelledby="install-title" dir="rtl">
        <div class="onboard-card__head">
          <span class="onboard-card__icon" aria-hidden="true">📲</span>
          <strong id="install-title" class="onboard-card__title gold-text">ثبّت سِــراج على شاشتك</strong>
        </div>
        <p class="onboard-card__body muted-text">أسرع، وبيشتغل من غير نت، والإشعارات بتوصل أحسن.</p>
        <div class="onboard-card__actions">
          <button type="button" class="btn-gold onboard-card__yes">ثبّت التطبيق</button>
          <button type="button" class="btn-outline-gold onboard-card__no">ذكرني لاحقًا</button>
        </div>
      </div>`);
  }

  function stepInstall(next) {
    if (installedFired || isStandalone()) { next(); return; }
    if (dismissedRecently(INSTALL_KEY)) { next(); return; }

    const ios = isIOS();
    /* على أندرويد/كروم مفيش زرار تثبيت إلا لو المتصفح عرض beforeinstallprompt فعلاً */
    if (!ios && !installEvent) { next(); return; }

    const card = ios ? installCardIOS() : installCardAndroid();
    mount(card, 'siraj-install-card');

    const finish = () => {
      writeTime(INSTALL_KEY);
      unmount(card, next);
    };

    card.querySelector('.onboard-card__no').addEventListener('click', finish);

    const yes = card.querySelector('.onboard-card__yes');
    if (yes) {
      yes.addEventListener('click', async () => {
        if (!installEvent) { finish(); return; }
        yes.disabled = true;
        try {
          installEvent.prompt();
          const choice = await installEvent.userChoice;
          installEvent = null;
          if (choice && choice.outcome === 'accepted') {
            writeTime(INSTALL_KEY);
            unmount(card, next);
            return;
          }
        } catch {
          /* المتصفح رفض العرض: بنسيب الكارت ونسجّل الرفض */
        }
        finish();
      });
    }
  }

  /* ---------- الخطوة ٢: الإشعارات ---------- */

  async function pushEligible() {
    if (!window.SirajPush || !window.SirajPush.supported()) return false;
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission !== 'default') return false;
    if (dismissedRecently(PUSH_KEY)) return false;
    try {
      return !(await window.SirajPush.current());
    } catch {
      return false;
    }
  }

  function pushCard() {
    return el(`
      <div class="glass-card onboard-card" role="dialog" aria-labelledby="push-title" dir="rtl">
        <div class="onboard-card__head">
          <span class="onboard-card__icon" aria-hidden="true">🔔</span>
          <strong id="push-title" class="onboard-card__title gold-text">خلّي سِـــــراج ينبّهك</strong>
        </div>
        <p class="onboard-card__body muted-text">تنبيه مواقيت الصلاة، وتنبيه الإفطار والإمساك في رمضان، والصلاة على النبي ﷺ خمس مرات في اليوم.</p>
        <div class="onboard-card__actions">
          <button type="button" class="btn-gold onboard-card__yes">تفعيل الإشعارات</button>
          <button type="button" class="btn-outline-gold onboard-card__no">ذكرني لاحقًا</button>
        </div>
        <p class="onboard-card__note muted-text" hidden></p>
      </div>`);
  }

  async function stepPush() {
    if (!(await pushEligible())) return;

    const card = pushCard();
    mount(card, 'siraj-push-card');

    const yes = card.querySelector('.onboard-card__yes');
    const no = card.querySelector('.onboard-card__no');
    const note = card.querySelector('.onboard-card__note');

    no.addEventListener('click', () => {
      writeTime(PUSH_KEY);
      unmount(card);
    });

    yes.addEventListener('click', async () => {
      yes.disabled = true;
      yes.textContent = 'جارٍ التفعيل…';
      try {
        const result = await window.SirajPush.enable();
        if (result.state === 'on') { unmount(card); return; }
        if (result.state === 'denied') {
          writeTime(PUSH_KEY);
          note.textContent = 'الإشعارات مرفوضة من إعدادات المتصفح. تقدر تفعّلها من الإعدادات.';
        } else {
          note.textContent = 'ما قدرناش نفعّل الإشعارات دلوقتي. جرّب من كارت الإعدادات.';
        }
        note.hidden = false;
        yes.disabled = false;
        yes.textContent = 'تفعيل الإشعارات';
      } catch {
        note.textContent = 'ما قدرناش نفعّل الإشعارات دلوقتي. جرّب من كارت الإعدادات.';
        note.hidden = false;
        yes.disabled = false;
        yes.textContent = 'تفعيل الإشعارات';
      }
    });
  }

  /* ---------- الترتيب ---------- */

  function start() {
    if (started) return;
    started = true;
    whenSplashGone(() => {
      stepInstall(() => setTimeout(() => { stepPush(); }, BETWEEN_STEPS_MS));
    });
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installEvent = event;
    if (started) start();
  });

  window.addEventListener('appinstalled', () => {
    installedFired = true;
    document.getElementById('siraj-install-card')?.remove();
  });

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
