export {};
/* The opening: a silent scene loops behind the title, and the corner button opens the full ad with sound. */
const scene = document.querySelector<HTMLVideoElement>("#boss-scene");
const dialog = document.querySelector<HTMLDialogElement>("#boss-ad");
if (scene && dialog) {
  const pause = document.querySelector<HTMLButtonElement>("#boss-pause")!;
  const ad = dialog.querySelector("video")!;
  const icon = pause.querySelector("path")!;
  const bars = icon.getAttribute("d")!;
  let stopped = false; // The visitor paused it, so scrolling back must not restart it.
  let visible = false;

  const rest = () => { stopped = true; scene.poster = scene.dataset.still!; };
  const run = () => {
    if (stopped || !visible || dialog.open) scene.pause();
    else scene.play().catch((error: DOMException) => { if (error.name === "NotAllowedError") rest(); });
  };
  const show = () => {
    icon.setAttribute("d", stopped ? "M8 5v14l11-7z" : bars);
    pause.setAttribute("aria-label", stopped ? "Play the background video" : "Pause the background video");
  };
  scene.addEventListener("pause", show);
  scene.addEventListener("play", show);
  pause.addEventListener("click", () => { stopped = !stopped; run(); show(); });

  document.querySelector("#boss-watch")!.addEventListener("click", () => {
    dialog.showModal();
    document.querySelector<HTMLIFrameElement>("#demo")?.contentWindow?.postMessage("boss-quiet", "*");
    run();
    ad.currentTime = 0;
    ad.play().catch(() => {}); // The ad has its own play button if this is refused.
  });
  dialog.querySelector("button")!.addEventListener("click", () => dialog.close());
  ad.addEventListener("ended", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    dialog.close();
  });
  dialog.addEventListener("close", () => { ad.pause(); run(); });

  document.querySelector<HTMLElement>(".boss-corner")!.hidden = false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) rest();
  show();
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { threshold: 0.1 }).observe(scene);
}

const form = document.querySelector<HTMLFormElement>("#early-access-form");
if (form) {
  const status = form.querySelector<HTMLElement>("#early-access-status")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = button.textContent;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new URLSearchParams();
    new FormData(form).forEach((value, key) => { if (typeof value === "string") data.append(key, value); });
    for (const field of form.querySelectorAll("[aria-invalid]")) field.removeAttribute("aria-invalid");
    button.disabled = true;
    button.textContent = "Sending…";
    status.textContent = "";
    let joined = false;
    try {
      const response = await fetch(form.action, {
        method: "POST", headers: { Accept: "application/json" }, body: data,
        redirect: "error", signal: AbortSignal.timeout(25000),
      });
      const result = await response.json();
      if (response.ok && typeof result?.id === "string") {
        joined = true;
        form.reset();
        status.textContent = "You’re on the list. We’ll email you when there’s something to try.";
      } else {
        status.textContent = typeof result?.message === "string" ? result.message : "That didn’t go through. Please try again.";
        const failed = Array.isArray(result?.errors) ? result.errors.map((error: { field?: string }) => error?.field) : [];
        const fields = [...form.elements].filter((field): field is HTMLInputElement => field instanceof HTMLElement && failed.includes((field as HTMLInputElement).name));
        for (const field of fields) field.setAttribute("aria-invalid", "true");
        fields[0]?.focus();
      }
    } catch {
      status.textContent = "We couldn’t confirm that went through. Please try again, or email us.";
    } finally {
      button.disabled = joined;
      button.textContent = joined ? "You’re on the list" : label;
      if (!joined) (window as Window & { turnstile?: { reset(): void } }).turnstile?.reset();
    }
  });
}
