import { campaignKeys } from "../quote.js";

const privacyControl = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
const storageKey = "nts-campaign";
export function attribution() {
  const campaign = new URLSearchParams();
  if (document.documentElement.dataset.analytics !== "true" || privacyControl || navigator.doNotTrack === "1") return campaign;
  const query = new URLSearchParams(location.search);
  for (const key of campaignKeys) {
    const value = query.get(key) || "";
    if (/^[a-z\d][a-z\d._-]{0,63}$/i.test(value)) campaign.set(key, value);
  }
  try {
    if (campaign.size) sessionStorage.setItem(storageKey, campaign.toString());
    else return new URLSearchParams(sessionStorage.getItem(storageKey) || "");
  } catch {
    // Storage may be disabled by the browser.
  }
  return campaign;
}

function send(event: string, service?: string) {
  const body = attribution();
  body.set("event", event);
  body.set("path", location.pathname.replace(/\/?$/, "/"));
  if (service) body.set("service", service);
  void fetch("/api/events", { method: "POST", body, keepalive: true }).catch(() => {});
}

function analyticsEnabled() {
  return document.documentElement.dataset.analytics === "true" && !privacyControl && navigator.doNotTrack !== "1";
}

export function recordQuoteAcceptance(service: string) {
  if (analyticsEnabled()) send("quote_accepted", service);
}

if (analyticsEnabled()) {
  send("page_view");
  document.querySelector('a[href^="/request-a-quote/?service="].button')?.addEventListener("click", () => send("service_cta"));
}
