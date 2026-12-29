(() => {
  // A direct request exposes IP, User-Agent and Origin even with no referrer
  // or cookies. Require privacy review and verified ingestion before shipping
  // a source change. No runtime, URL or storage override.
  const deliveryEnabled = false;
  if (!deliveryEnabled) return;
  const root = "/cargoro-studio-releases/";
  if (location.origin !== "https://changhyu.github.io" ||
      ![root, root+"en/", root+"index.html", root+"en/index.html"].includes(location.pathname) ||
      navigator.webdriver || /bot|crawler|spider|headless|preview|lighthouse/i.test(navigator.userAgent) ||
      location.search.length > 1024 || "studioVisitBound" in document) return;

  const params = new URLSearchParams(location.search);
  if (params.getAll("utm_source").length > 1) return;
  for (const [key,value] of params) {
    if (/^(qa|test|internal|debug|preview|bot)$/i.test(key) ||
        /(^|[^a-z])(qa|tester|test|internal|preview|bot)([^a-z]|$)/i.test(value)) return;
  }
  const source = params.get("utm_source")?.trim().toLowerCase() || "direct";
  const channels = ["direct","github","google","naver","youtube","linkedin","x","instagram"];
  const utm_source = channels.includes(source) ? source : "other";
  Object.defineProperty(document, "studioVisitBound", {value:true});
  const sent = new Set();

  /** @param {"page_view" | "cta_click"} event */
  async function signal(event) {
    if (sent.has(event) || document.visibilityState !== "visible") return;
    sent.add(event);
    try {
      // sendBeacon always includes credentials. Keep navigation independent of delivery.
      const response = await fetch("https://mbcenter-206904644323.asia-northeast3.run.app/api/v1/public/funnel-beacon", {
        method:"POST", keepalive:true, credentials:"omit", redirect:"error",
        referrerPolicy:"no-referrer", cache:"no-store",
        headers:{"Content-Type":"text/plain;charset=UTF-8"},
        body:JSON.stringify({event,utm_source})
      });
      if (!response.ok) console.warn("Landing delivery failed: HTTP");
    } catch {
      // Never retry an ambiguous delivery or log the request.
      console.warn("Landing delivery failed: network");
    }
  }
  document.addEventListener("visibilitychange", () => void signal("page_view"));
  document.querySelector("a.action")?.addEventListener("click", event => {
    if (event.isTrusted) void signal("cta_click");
  });
  void signal("page_view");
})();
