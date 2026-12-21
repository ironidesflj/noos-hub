(() => {
  const lang = new URLSearchParams(location.search).get("lang");
  let saved;
  try { saved = localStorage.getItem("noos-lang"); } catch {}
  const preferred = [lang, saved].find(value => value === "pt" || value === "en");
  const en = preferred ? preferred === "en" : !/^pt\b/i.test(navigator.language);
  if (en) {
    document.documentElement.lang = "en";
    document.title = "Noos · Study links";
    for (const el of document.querySelectorAll("[data-en]")) el.textContent = el.dataset.en;
    for (const el of document.querySelectorAll("[data-path]")) el.href = el.dataset.path;
    document.querySelector("nav [lang=pt]").removeAttribute("aria-current");
    document.querySelector("nav [lang=en]").setAttribute("aria-current", "true");
    document.querySelector("[data-noos-metrics]").lang = "en";
  }

  // Only these literal destinations can receive Instagram attribution.
  const features = new Map([
    ["synapse", {
      exam: "CTFL",
      title: en ? "Error, defect or failure?" : "Erro, defeito ou falha?",
      url: "https://noos.study/pt/q/SYN-CTFL-00001/?utm_source=instagram&utm_medium=organic_social&utm_campaign=ctfl_fundamentos&utm_content=v2_carrossel_desafio_ctfl_00001"
    }],
    ["ranvier", {
      exam: "AZ-900",
      title: en ? "Azure region pairs" : "Regiões pares no Azure",
      url: "https://noos.study/pt/q/RAN-AZ900-00087/?utm_source=instagram&utm_medium=organic_social&utm_campaign=az900_fundamentos&utm_content=v2_carrossel_desafio_00087"
    }]
  ]);
  const slot = document.getElementById("featured");
  const fallback = slot.firstElementChild;
  const cortex = "https://cortex.noos.study/links/";
  const request = { credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", cache: "no-store" };

  let generation = 0;
  async function loadFeatured() {
    const version = ++generation;
    try {
      const response = await fetch(cortex + "featured", {...request, signal: AbortSignal.timeout(3500)});
      if (response.status !== 200 || !/^application\/json(?:;|$)/i.test(response.headers.get("content-type"))) return;
      const data = await response.json();
      if (version !== generation || !data || Object.keys(data).length !== 1 ||
          !Object.hasOwn(data, "id") || !features.has(data.id)) return;
      const {exam, title, url} = features.get(data.id);
      const a = document.createElement("a");
      a.className = "feature";
      a.href = url;
      a.dataset.key = "featured-" + data.id;
      const label = document.createElement("span");
      label.className = "eyebrow";
      label.textContent = (en ? "Featured" : "Em destaque") + " · " + exam;
      const question = document.createElement("strong");
      question.textContent = title;
      const action = document.createElement("span");
      action.className = "cta";
      action.textContent = en ? "Practice now" : "Praticar agora";
      a.append(label, question, action);
      slot.replaceChildren(a);
    } catch { /* Os cinco destinos permanentes já estão no HTML. */ }
  }

  const keys = new Set(["synapse", "ranvier", "ctfl", "az900", "home", "featured-synapse", "featured-ranvier"]);
  document.addEventListener("click", event => {
    const key = event.target.closest?.("a[data-key]")?.dataset.key;
    if (event.defaultPrevented || !keys.has(key) || window.noosLinksConsent?.() !== true) return;
    void fetch(cortex + "click", {
      ...request, method: "POST", keepalive: true,
      headers: {"Content-Type": "application/json"}, body: JSON.stringify({key})
    }).catch(() => {});
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      slot.replaceChildren(fallback);
      void loadFeatured();
    }
  });
  void loadFeatured();
})();
