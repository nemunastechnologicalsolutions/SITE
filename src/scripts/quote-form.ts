import { campaignKeys, fieldLabels, planOptions } from "../quote.js";
import { attribution } from "./telemetry";

const form = document.querySelector<HTMLFormElement>("#quote-form");
if (form) {
  const service = form.querySelector<HTMLSelectElement>("#service")!;
  const plan = form.querySelector<HTMLSelectElement>("#plan")!;
  const groups = form.querySelectorAll<HTMLFieldSetElement>("[data-for-service]");
  const tasks = [...form.querySelectorAll<HTMLInputElement>('input[name="tasks"]')];
  const query = new URLSearchParams(location.search);
  const requested = query.get("service");
  const requestedPlan = query.get("plan");
  if (requested && [...service.options].some(option => option.value === requested)) service.value = requested;
  if (service.value === "website-development" && requestedPlan && planOptions.includes(requestedPlan)) plan.value = requestedPlan;

  function updateTasks() {
    tasks[0].setCustomValidity(
      service.value === "ai-receptionists" && !tasks.some(task => task.checked)
        ? "Select at least one receptionist task."
        : "",
    );
  }
  function updateService() {
    for (const group of groups) {
      group.hidden = group.dataset.forService !== service.value;
      group.disabled = group.hidden;
    }
    updateTasks();
  }
  service.addEventListener("change", updateService);
  tasks.forEach(task => task.addEventListener("change", updateTasks));
  updateService();
  const status = document.querySelector<HTMLElement>("#quote-status")!;
  const errors = document.querySelector<HTMLUListElement>("#quote-errors")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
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
        updateService();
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
