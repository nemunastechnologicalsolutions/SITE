import { campaignKeys, fieldLabels, planOptions } from "../quote.js";
import { attribution } from "./telemetry";

const form = document.querySelector<HTMLFormElement>("#quote-form");
if (form) {
  const service = form.querySelector<HTMLSelectElement>("#service")!;
  const plan = form.querySelector<HTMLInputElement>('[name="plan"]')!;
  const query = new URLSearchParams(location.search);
  const requested = query.get("service");
  const requestedPlan = query.get("plan");
  if ([...service.options].some(option => option.value === requested)) service.value = requested!;
  if (service.value === "website-development" && requestedPlan && planOptions.includes(requestedPlan)) {
    plan.value = requestedPlan;
    const label = document.createElement("p");
    label.textContent = `Website package of interest: ${requestedPlan[0].toUpperCase()}${requestedPlan.slice(1)}`;
    service.parentElement?.after(label);
    service.addEventListener("change", () => {
      label.hidden = service.value !== "website-development";
      plan.value = label.hidden ? "" : requestedPlan;
    });
  }
  const status = document.querySelector<HTMLElement>("#quote-status")!;
  const errors = document.querySelector<HTMLUListElement>("#quote-errors")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new URLSearchParams();
    new FormData(form).forEach((value, key) => data.append(key, String(value)));
    const campaign = attribution();
    for (const key of campaignKeys) {
      const value = campaign.get(key);
      if (value) data.set(key, value);
    }
    for (const element of form.querySelectorAll("[aria-invalid]")) {
      element.removeAttribute("aria-invalid");
      element.removeAttribute("aria-describedby");
    }
    errors.replaceChildren();
    errors.hidden = true;
    button.disabled = true;
    status.textContent = "Sending your request…";
    try {
      const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: data });
      const result = await response.json();
      status.textContent = result.message;
      if (response.ok) {
        form.reset();
        service.dispatchEvent(new Event("change"));
      } else if (Array.isArray(result.errors)) {
        for (const key of result.errors) {
          const field = document.getElementById(key);
          if (!Object.hasOwn(fieldLabels, key)) continue;
          if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) continue;
          const item = document.createElement("li");
          item.id = `error-${key}`;
          const link = document.createElement("a");
          link.href = `#${key}`;
          link.textContent = `Review ${fieldLabels[key as keyof typeof fieldLabels]}.`;
          item.append(link);
          errors.append(item);
          field.setAttribute("aria-invalid", "true");
          field.setAttribute("aria-describedby", item.id);
        }
        errors.hidden = errors.childElementCount === 0;
      }
    } catch {
      status.textContent = "We couldn’t confirm submission. Please contact us by email or try again.";
    } finally {
      button.disabled = false;
      const turnstile = (window as Window & { turnstile?: { reset(): void } }).turnstile;
      turnstile?.reset();
      status.focus();
    }
  });
}
