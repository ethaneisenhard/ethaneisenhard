(() => {
  if (location.origin !== "https://ethaneisenhard.com" || location.pathname !== "/" ||
      location.search || location.hash || navigator.globalPrivacyControl ||
      navigator.doNotTrack === "1" || !window.crypto?.randomUUID) return;
  const events = {"/portfolio/":"portfolio_open","/resume":"resume_open","/resume.html":"resume_open"};
  function count(event) {
    if (location.pathname !== "/" || location.search || location.hash) return;
    const properties = { distinct_id: crypto.randomUUID(), $host: location.hostname,
      $pathname: "/", $process_person_profile: false, $geoip_disable: true };
    fetch("https://us.i.posthog.com/i/v0/e/", {
      method: "POST", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer",
      keepalive: true, body: JSON.stringify({api_key: "phc_p38Surn8hQvroHshoSVYDGY3EKeyn4yX5Bq5s5mkYLPE", event, properties})
    }).catch(() => {});
  }
  count("$pageview");
  document.addEventListener("click", event => {
    if (!event.isTrusted) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.origin !== location.origin || link.search || link.hash) return;
    if (Object.hasOwn(events, link.pathname)) count(events[link.pathname]);
  }, {capture:true, passive:true});
})();
