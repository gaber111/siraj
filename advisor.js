/* واجهة الدردشة — بترسم ردود طبقة المحادثة اللي بقت على السيرفر (/api/ask).
   الصفحة مبقتش بتنزّل قاعدة البيانات: بتبعت السؤال وترسم الرد اللي راجع. */
(function () {
  const box = () => document.getElementById("chatbot-messages");
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  function bubble(who) {
    const wrap = el("div", "chat-msg " + who), b = el("div", "chat-bubble");
    wrap.appendChild(b); box().appendChild(wrap); return b;
  }
  const down = () => { box().scrollTop = box().scrollHeight; };
  const toLatest = (b) => { box().scrollTop += b.parentNode.getBoundingClientRect().top - box().getBoundingClientRect().top - 60; };

  /* حالة الجلسة بترجع من السيرفر مع كل رد — مفيش تخزين على السيرفر */
  let state = {};
  const ENDPOINT = "/api/ask";
  const session = {
    handle: async (q) => {
      const r = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q, s: state }),
      });
      let j = null;
      try { j = await r.json(); } catch (e) { /* مش JSON */ }
      if (j && j.state) state = j.state;
      if (r.status === 429) throw new Error("rate");
      if (r.status === 413) throw new Error("long");
      if (!r.ok || !j || !j.ok) throw new Error((j && j.error) || ("http:" + r.status));
      return j.rep;
    },
  };

  function chips(b, list) {
    if (!list || !list.length) return;
    const row = el("div", "adv-chips");
    list.forEach((c) => {
      const label = c.label || c.value;
      const btn = el("button", "wird-chip", label.length > 60 ? label.slice(0, 60) + "…" : label);
      btn.type = "button";
      btn.onclick = () => ask(c.value || label);
      row.appendChild(btn);
    });
    b.appendChild(row);
  }

  function render(b, rep) {
    (rep.parts || []).forEach((p) => {
      if (p.k === "open") b.appendChild(el("div", "adv-text adv-open", p.t));
      else if (p.k === "sum") b.appendChild(el("div", "adv-sum", "خلاصة: " + p.t));
      else if (p.k === "body") {
        let cut = p.t.length;
        if (cut > 650) cut = Math.max(p.t.lastIndexOf(" ", 600), 400);
        const body = el("div", "adv-text", p.t.slice(0, cut) + (cut < p.t.length ? "…" : ""));
        b.appendChild(body);
        if (cut < p.t.length) {
          const m = el("button", "adv-more", "عرض الإجابة كاملة"); m.type = "button";
          m.onclick = () => { body.textContent = p.t; m.remove(); };
          b.appendChild(m);
        }
      }
      else if (p.k === "src") {
        const src = el("div", "adv-src", "📚 المصدر: " + p.s);
        if (p.u) { const l = el("a", null, " — الرابط"); l.href = p.u; l.target = "_blank"; l.rel = "noopener"; src.appendChild(l); }
        b.appendChild(src);
      }
      else if (p.k === "note") b.appendChild(el("div", "adv-note", p.t));
      else if (p.k === "ask") b.appendChild(el("div", "adv-ask", p.t));
    });
    chips(b, rep.chips);
  }

  const THINKING = '<div class="adv-thinking" role="status" aria-label="جاري التفكير"><span class="adv-spark">✻</span><span>بيفكر</span><span class="adv-dots"><i></i><i></i><i></i></span></div>';
  const ANSWER_TIMEOUT = 20000;
  const FAIL = "مش عارف أوصل للسيرفر دلوقتي — اتأكد من النت واضغط «إرسال» تاني.";
  const RATE = "وصلت لحد الأسئلة في الدقيقة — استنى شوية صغيرة وجرّب تاني.";
  const LONG = "سؤالك طويل شوية — اختصره شوية وأنا أجاوبك.";
  const SLOW = "السؤال واخد وقت أطول من المعتاد — جرّب تضغط «إرسال» تاني.";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const failRep = (t) => ({ parts: [{ k: "open", t }], chips: [] });
  const isTimeout = (e) => String((e && e.message) || "") === "timeout";
  function withTimeout(p, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), ms);
      Promise.resolve(p).then(
        (v) => { clearTimeout(timer); resolve(v); },
        (e) => { clearTimeout(timer); reject(e); },
      );
    });
  }
  const answer = (question) => withTimeout(session.handle(question), ANSWER_TIMEOUT);
  let queue = Promise.resolve();
  function ask(question) {
    if (!box() || !String(question || "").trim()) return queue;
    bubble("user").textContent = question;
    down();
    /* كل سؤال معزول: أي خطأ بيطلع رسالة، والشات بيفضل شغال */
    queue = queue.then(async () => {
      const b = bubble("bot");
      b.innerHTML = THINKING;
      down();
      const t0 = Date.now();
      let rep;
      try { rep = await answer(question); }
      catch (err) {
        const m = String((err && err.message) || "");
        rep = failRep(m === "rate" ? RATE : m === "long" ? LONG : isTimeout(err) ? SLOW : FAIL);
      }
      if (!rep || !Array.isArray(rep.parts)) rep = failRep(FAIL);
      const wait = Math.max(0, 320 + Math.random() * 250 - (Date.now() - t0));
      await sleep(wait);
      b.textContent = "";
      try { render(b, rep); toLatest(b); }
      catch (e) { b.textContent = FAIL; }
    }).catch(() => {});
    return queue;
  }
  window.askIslamicBot = ask;
  window.handleChatSubmit = (e) => {
    e.preventDefault();
    const inp = document.getElementById("chatbot-input"), q = inp.value.trim();
    if (q) { inp.value = ""; ask(q); }
  };
})();
