/* ================================================================= */
/* إشعارات الويب لسِـــــراج — Web Push مباشرة من غير أي وسيط          */
/*                                                                    */
/* المفتاح العام والعنوان بيتغيّروا من هنا فقط.                        */
/* التسجيل بيتم على /sw.js، والاشتراك بيتبعت للعامل على /api/subscribe */
/* ================================================================= */

(function () {
  const PUSH = {
    apiBase: 'https://siraj-push.gaber-group.workers.dev',
    vapidPublicKey: 'BGpiIxP87cmodHP_Mj70nyK4G_hvUoZdj23pR59PnyzKv34gHrocYI2OwGyy4xQMVY_ir0eMYyd0qk1kheQVPtg',
  };

  function bytes(text) {
    const pad = text.length % 4 === 0 ? '' : '='.repeat(4 - (text.length % 4));
    const raw = atob((text + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
  }

  function supported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!PUSH.vapidPublicKey;
  }

  async function registration() {
    if (!('serviceWorker' in navigator)) return null;
    try {
      return (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.register('/sw.js'));
    } catch {
      return null;
    }
  }

  async function current() {
    const reg = await registration();
    if (!reg) return null;
    try {
      return await reg.pushManager.getSubscription();
    } catch {
      return null;
    }
  }

  async function state() {
    if (!supported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    const sub = await current();
    return sub ? 'on' : 'off';
  }

  async function enable() {
    if (!supported()) return { ok: false, state: 'unsupported' };
    let permission = Notification.permission;
    if (permission === 'default') permission = await Notification.requestPermission();
    if (permission !== 'granted') return { ok: false, state: permission === 'denied' ? 'denied' : 'off' };

    const reg = await registration();
    if (!reg) return { ok: false, state: 'failed' };

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(PUSH.vapidPublicKey) });
    }

    const res = await fetch(`${PUSH.apiBase}/api/subscribe`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ endpoint: sub.endpoint, keys: sub.toJSON().keys, tz: 'Africa/Cairo' }),
    });
    if (!res.ok) return { ok: false, state: 'failed', status: res.status };
    return { ok: true, state: 'on' };
  }

  async function disable() {
    const sub = await current();
    if (!sub) return { ok: true, state: 'off' };
    try {
      await fetch(`${PUSH.apiBase}/api/unsubscribe`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
    } catch {
      /* لو الشبكة وقعت، بنكمل ونلغي الاشتراك من المتصفح على أي حال */
    }
    await sub.unsubscribe();
    return { ok: true, state: 'off' };
  }

  window.SirajPush = { enable, disable, current, state, supported, config: PUSH };
})();
