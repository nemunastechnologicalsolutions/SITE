import { fieldLabels, planOptions } from "../quote.js";
import { requestedService } from "../inquiry.js";

const form = document.querySelector<HTMLFormElement>("#quote-form");
if (form) {
  const service = form.querySelector<HTMLSelectElement>("#service")!;
  const plan = form.querySelector<HTMLSelectElement>("#plan")!;
  const groups = form.querySelectorAll<HTMLFieldSetElement>("[data-for-service]");
  const method = form.querySelector<HTMLSelectElement>("#method")!;
  const phone = form.querySelector<HTMLInputElement>("#phone")!;
  const query = new URLSearchParams(location.search);
  const requested = requestedService(query.get("service"));
  const requestedPlan = query.get("plan");
  if (requested && [...service.options].some(option => option.value === requested)) service.value = requested;
  if (service.value === "website-development" && requestedPlan && planOptions.includes(requestedPlan)) plan.value = requestedPlan;

  function updateFields() {
    for (const group of groups) {
      group.hidden = !group.dataset.forService?.split(" ").includes(service.value);
      group.disabled = group.hidden;
    }
    phone.required = method.value === "Phone";
  }
  service.addEventListener("change", updateFields);
  method.addEventListener("change", updateFields);
  updateFields();
  const status = document.querySelector<HTMLElement>("#quote-status")!;
  const errors = document.querySelector<HTMLUListElement>("#quote-errors")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  let accepted = false;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new URLSearchParams();
    new FormData(form).forEach((value, key) => { if (typeof value === "string") data.append(key, value); });
    for (const element of form.querySelectorAll("[aria-invalid]")) {
      element.removeAttribute("aria-invalid");
      element.removeAttribute("aria-describedby");
    }
    errors.replaceChildren();
    errors.hidden = true;
    if (data.get("_gotcha")) {
      status.textContent = "Please leave the spam-check field blank or contact us by email.";
      status.focus();
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
    status.textContent = "Sending your request…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
        redirect: "error",
        signal: AbortSignal.timeout(25000),
      });
      if (response.status === 429) {
        status.textContent = "Too many requests were sent. Please wait a minute and try again.";
        return;
      }
      const result = await response.json();
      if (response.ok && typeof result?.id === "string") {
        accepted = true;
        form.reset();
        updateFields();
        status.textContent = `Thank you for contacting Nemunas Technological Solutions. Your request has been received. Our team will review your requirements and contact you shortly. Reference: ${result.id}.`;
        return;
      }
      if (Array.isArray(result?.errors)) {
        for (const failure of result.errors) {
          const key = failure?.field;
          if (typeof key !== "string" || !Object.hasOwn(fieldLabels, key) || errors.querySelector(`#error-${key}`)) continue;
          const field = form.querySelector(`#${key}`);
          if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) continue;
          if (field.matches(":disabled")) continue;
          const item = document.createElement("li");
          item.id = `error-${key}`;
          const link = document.createElement("a");
          link.href = `#${key}`;
          link.textContent = `Review ${fieldLabels[key as keyof typeof fieldLabels].toLowerCase()}.`;
          item.append(link);
          errors.append(item);
          field.setAttribute("aria-invalid", "true");
          field.setAttribute("aria-describedby", item.id);
        }
      }
      errors.hidden = errors.childElementCount === 0;
      status.textContent = errors.hidden
        ? (typeof result?.message === "string" ? result.message : "We couldn’t submit your request. Please try again or contact us by email or phone.")
        : "Please review the highlighted fields and try again.";
    } catch {
      status.textContent = "We couldn’t confirm that your request was received. You can try again or contact us by email or phone.";
    } finally {
      button.disabled = accepted;
      button.textContent = accepted ? "Request sent" : "Try again";
      const turnstile = (window as Window & { turnstile?: { reset(): void } }).turnstile;
      if (!accepted) turnstile?.reset();
      status.focus();
    }
  });
}
