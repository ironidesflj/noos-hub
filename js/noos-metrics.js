(() => {
  const host = location.hostname;
  const app = {
    "ctfl-app.vercel.app": "synapse",
    "ranvier-seven.vercel.app": "ranvier",
    "noos.study": "hub",
  }[host];
  if (!app || window.__noosMetrics) return;
  window.__noosMetrics = true;
  const key = "noos.metrics.v1",
    url = "https://cortex.noos.study/events";
  // Only public campaign codes cross origins, never an installation identifier.
  const params = new URLSearchParams(location.search);
  const source = params.get("utm_source");
  const content = params.get("utm_content") || "";
  const formats = new Map([
    ["linkedin", ["organic_social", "texto"]],
    ["instagram", ["organic_social", "carrossel", "quiz"]],
    ["reddit", ["organic_social", "texto"]],
    ["youtube", ["video", "video"]],
    ["tiktok", ["video", "video"]],
    ["telegram", ["messaging", "quiz", "texto"]],
    ["newsletter", ["email", "email"]],
    ["google", ["referral", "pagina"]],
  ]);
  const [medium, ...allowed] = formats.get(source) || [];
  const legacy = source === "linkedin";
  const match = legacy ? null : /^v2_([a-z]+)_(.+)$/.exec(content);
  const topic = legacy ? content : match && allowed.includes(match[1]) ? match[2] : "";
  const variant = legacy ? content : source + "_" + content;
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  const tagged = medium && params.get("utm_medium") === medium &&
    keys.every((k) => params.getAll(k).length === 1);
  const syn = params.get("utm_campaign") === "ctfl_fundamentos" &&
    /^(desafio|explicacao)_ctfl_(00001|00006|00010|00019)$/.test(topic);
  const ran = params.get("utm_campaign") === "az900_fundamentos" &&
    /^(desafio|explicacao)_(00001|00087|00101|00215)$/.test(topic);
  const product = syn ? "synapse" : "ranvier";
  const appOrigin = syn ? "https://ctfl-app.vercel.app" : "https://ranvier-seven.vercel.app";
  const prefix = syn ? "SYN-CTFL-" : "RAN-AZ900-";
  const valid = tagged && (syn || ran) && app === "hub" &&
    location.pathname.endsWith("/q/" + prefix + topic.slice(-5) + "/");
  if (valid) {
    for (const a of document.querySelectorAll('a[href^="' + appOrigin + '/"]')) {
      const destination = new URL(a.href);
      if (destination.origin !== appOrigin) continue;
      for (const k of keys) destination.searchParams.set(k, params.get(k));
      a.href = destination.href;
    }
  }
  const links = app === "hub" && /^\/links(?:\/index(?:\.html)?)?\/?$/.test(location.pathname);
  // Fail closed for this Hub tab, including navigation away from /links.
  // Store only a denial flag. The in-memory latch also works without storage.
  const pauseKey = key + ".paused";
  let paused = false;
  function suspend() {
    if (app !== "hub") return;
    paused = true;
    try { sessionStorage.setItem(pauseKey, "1"); } catch {}
    renderPreference(null);
  }
  function blocked() {
    if (app !== "hub") return false;
    if (!paused) {
      try { paused = typeof sessionStorage !== "undefined" && sessionStorage.getItem(pauseKey) === "1"; }
      catch { paused = true; }
    }
    return paused;
  }
  const read = () => {
    if (blocked()) return undefined;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      let state;
      try { state = JSON.parse(raw); } catch { return undefined; }
      if (links && (!state || typeof state.installation !== "string" ||
          !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(state.installation) ||
          !Array.isArray(state.events) || state.events.length > 50 ||
          !state.events.every(event => event && typeof event.id === "string" &&
            Number.isFinite(event.at) && typeof event.type === "string") ||
          (state.erase !== undefined && typeof state.erase !== "boolean"))) return undefined;
      return state;
    } catch {
      suspend();
      return undefined;
    }
  };
  const save = (x) => {
    if (blocked()) return false;
    try {
      if (x) localStorage.setItem(key, JSON.stringify(x));
      else localStorage.removeItem(key);
      return true;
    } catch {
      suspend();
      return false;
    }
  };
  const uuid = () => crypto.randomUUID();
  let busy = false,
    timer;
  async function flush() {
    const s = read();
    if (!s || busy || !navigator.onLine || (links && !s.erase)) return;
    const events = s.events.filter((e) => Date.now() - e.at < 86340000);
    if (!events.length && !s.erase) return;
    busy = true;
    try {
      const r = await fetch(url, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        signal: AbortSignal.timeout(12000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schema: 1,
          installation: s.installation,
          ...(s.erase ? { erase: true } : { events }),
        }),
      });
      const current = read();
      if (!r.ok || current?.installation !== s.installation) return;
      if (s.erase) {
        save(null);
        display();
      } else if (!current.erase) {
        current.events = current.events.filter(
          (e) => !events.some((x) => x.id === e.id) && Date.now() - e.at < 86340000
        );
        save(current);
      }
    } catch {
      /* A falha de coleta não interrompe o estudo. */
    } finally {
      busy = false;
      const next = read();
      if (next && (next.erase || (!links && next.events.length))) schedule(60000);
    }
  }
  function schedule(delay) {
    if (!timer)
      timer = setTimeout(() => {
        timer = null;
        void flush();
      }, delay);
  }
  function track(type, detail = {}) {
    try {
      const s = read();
      if (!s || s.erase) return;
      const e = { type, id: uuid(), at: Date.now() };
      if (valid && (type === "open" || detail.target === product)) e.campaign = variant;
      if (type === "answer") {
        if (!detail.q) return;
        e.q = detail.q;
        e.ok = detail.ok;
        s.first ??= e.at;
        e.first = s.first;
      }
      if (type === "click") e.target = detail.target;
      if (type === "start") {
        s.attempt = uuid();
        e.attempt = s.attempt;
      }
      if (type === "finish") {
        if (!s.attempt) return;
        e.attempt = s.attempt;
        delete s.attempt;
      }
      s.events = [...s.events.filter((x) => e.at - x.at < 86340000), e].slice(-50);
      if (save(s)) schedule(15000);
    } catch {
      /* Armazenamento opcional. */
    }
  }
  function display() {
    renderPreference(read());
  }
  function renderPreference(s) {
    for (const btn of document.querySelectorAll("[data-noos-metrics]")) {
      const pt = btn.lang === "pt";
      if (blocked()) {
        btn.disabled = true;
        btn.setAttribute("aria-pressed", "false");
        btn.textContent = pt ? "Métricas suspensas nesta aba" : "Metrics paused in this tab";
        const notice = links && document.getElementById("notice");
        if (notice) notice.textContent = pt
          ? "Falha no armazenamento. A preferência salva pode não ter mudado. Confira em outra aba."
          : "Storage failed. Your saved preference may be unchanged. Check in another tab.";
        continue;
      }
      btn.textContent = s?.erase
        ? pt
          ? "Exclusão pendente · tentar novamente"
          : "Deletion pending · retry"
        : s
          ? pt
            ? "Desativar e apagar dados"
            : "Turn off and erase data"
          : pt
            ? "Ativar métricas opcionais"
            : "Enable optional metrics";
      btn.setAttribute("aria-pressed", String(!!s && !s.erase));
    }
  }
  // The links page reuses Hub consent, never queues visits or identified clicks.
  if (links) {
    window.noosLinksConsent = () => {
      const state = read();
      return !!state && !state.erase;
    };
    const button = document.querySelector("[data-noos-metrics]");
    button.hidden = false;
    button.addEventListener("click", () => {
      const state = read();
      if (state === undefined || (state === null && button.getAttribute?.("aria-pressed") === "true")) return suspend();
      const ok = save(state ? {installation: state.installation, events: [], erase: true}
                            : {installation: uuid(), events: []});
      if (!ok) return;
      document.getElementById("notice").textContent = "";
      display();
      if (state) void flush(); // Explicit deletion only, via the existing Hub endpoint.
    });
    window.addEventListener("storage", display);
    window.addEventListener("pageshow", display);
    display();
    return;
  }
  window.addEventListener("noos:metrics", (e) => track(e.detail.type, e.detail));
  document.addEventListener("click", (event) => {
    const btn = event.target.closest?.("[data-noos-metrics]");
    if (btn) {
      const s = read();
      if (app === "hub" && s === undefined) return suspend();
      if (s) {
        save({ installation: s.installation, events: [], erase: true });
        void flush();
      } else if (save({ installation: uuid(), events: [] })) track("open");
      display();
      return;
    }
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    if (app === "hub") {
      const target = { "ctfl-app.vercel.app": "synapse", "ranvier-seven.vercel.app": "ranvier" }[
        link.hostname
      ];
      if (target) track("click", { target });
    } else if (link.hostname === "noos.study" && link.pathname.includes("/q/")) track("community");
    else if (
      ["learn.microsoft.com", "docs.databricks.com", "istqb.org", "www.istqb.org"].includes(
        link.hostname
      )
    )
      track("reference");
  });
  window.addEventListener("noos:settings", display);
  window.addEventListener("storage", display);
  window.addEventListener("online", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void flush();
  });
  display();
  if (read()?.erase) void flush();
  else track("open");
})();
