export {};
/* The opening film: plays silently, rests on the logo at the end, and starts over with sound when asked. */
const film = document.querySelector<HTMLVideoElement>("#boss-film");
if (film) {
  const hero = film.closest<HTMLElement>(".boss-hero")!;
  const sound = hero.querySelector<HTMLButtonElement>("#boss-sound")!;
  const pause = hero.querySelector<HTMLButtonElement>("#boss-pause")!;
  const turnsWhite = 28.3; // When the film cuts from the dark shop to the white logo.
  let stopped = false; // The visitor paused it, so scrolling back must not restart it.
  let resting = false; // Showing the still because the film has not been allowed to play.

  const show = () => {
    hero.classList.toggle("light", resting || film.currentTime > turnsWhite);
    sound.textContent = film.muted ? "Play with sound" : "Mute";
    pause.textContent = film.ended ? "Watch again" : film.paused ? "Play" : "Pause";
  };
  const rest = () => {
    resting = stopped = true;
    film.poster = film.dataset.still!;
    show();
  };
  const play = () => film.play().catch((error: DOMException) => {
    if (error.name === "NotAllowedError" && film.currentTime === 0) rest();
  });
  const follow = () => {
    show();
    if (!film.paused) requestAnimationFrame(follow);
  };
  film.addEventListener("playing", () => { resting = false; follow(); });
  for (const event of ["pause", "ended", "seeked", "volumechange"]) film.addEventListener(event, show);

  sound.addEventListener("click", () => {
    film.muted = !film.muted;
    if (film.muted) return;
    film.currentTime = 0;
    stopped = false;
    play();
  });
  pause.addEventListener("click", () => {
    stopped = !film.paused;
    if (stopped) film.pause();
    else play();
  });

  hero.querySelector<HTMLElement>(".boss-film-controls")!.hidden = false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) rest();
  show();
  // Only run while it is on screen, so it never talks over the demo.
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) film.pause();
    else if (!stopped && !film.ended) play();
  }, { threshold: 0.25 }).observe(film);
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
