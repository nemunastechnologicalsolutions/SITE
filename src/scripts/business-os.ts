export {};
/* The BusinessOS wordmark: extra letters fall away, the rest slide together into BOSS. */
const stage = document.querySelector<HTMLElement>("#boss-mark");
const size = 220;
const clamp = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const easeInOut = (p: number) => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2);
const easeOut = (p: number) => 1 - (1 - p) ** 4;
const sine = (p: number) => 0.5 - Math.cos(p * Math.PI) / 2;

async function startMark(root: HTMLElement) {
  await document.fonts.load(`700 ${size}px "BOSS Inter"`, "BusinessOS");
  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) return;
  measure.font = `700 ${size}px "BOSS Inter"`;
  const starts = (word: string) => {
    const spacing = size * -0.03;
    const at = (n: number) => measure.measureText(word.slice(0, n)).width + n * spacing;
    const width = at(word.length) - spacing;
    return [...word].map((_, index) => at(index) - width / 2);
  };
  const long = starts("BusinessOS");
  const short = starts("BOSS");
  const box = measure.measureText("B");
  const ascent = box.fontBoundingBoxAscent;
  const baseline = (size - ascent - box.fontBoundingBoxDescent) / 2 + ascent;

  const group = document.createElement("div");
  const letter = (character: string, blue = false) => {
    const element = document.createElement("i");
    element.textContent = character;
    element.classList.toggle("blue", blue);
    element.style.transformOrigin = `0 ${baseline}px`;
    group.append(element);
    return element;
  };
  const letters = [...'BusinessOS'].map((character, index) => letter(character, index > 7));
  const capital = letter("S");
  const put = (element: HTMLElement, x: number, y: number, scale: number, opacity: number, blur = 0) => {
    element.style.transform = `translate(${x}px, ${y - baseline + size * 0.3636}px) scale(${scale})`;
    element.style.opacity = String(opacity);
    element.style.filter = blur > 0.05 ? `blur(${blur}px)` : "none";
  };
  const falling = [0, 0, 3, 1, 4, 2, 5];
  let now = 0;

  function draw(t: number) {
    now = t;
    // The long word fills the stage first, then the short one grows into the same space.
    const fit = root.clientWidth / 1400;
    const together = easeInOut(clamp(t, 1.75, 2.75));
    const zoom = mix(1, 1.5, easeInOut(clamp(t, 1.85, 2.95))) * mix(0.97, 1, easeOut(clamp(t, 0.1, 1)));
    group.style.transform = `scale(${fit * zoom})`;
    const shown = easeOut(clamp(t, 0.1, 0.8));
    letters.forEach((element, index) => {
      if (index === 0 || index > 7) {
        put(element, mix(long[index], short[index === 0 ? 0 : index - 7], together), 0, 1, shown);
      } else if (index === 7) {
        // BusinessOS has one S after the O, so the last "s" hops over and becomes the second.
        const hop = sine(clamp(t, 1.55, 2.75));
        const x = mix(long[7], short[3], sine(clamp(t, 1.55, 2.5))) + size * 0.05 * Math.sin(Math.PI * hop);
        const y = -Math.sin(Math.PI * hop) * size;
        const swap = clamp(hop, 0.44, 0.58);
        put(element, x, y, mix(1, 1.33, hop), shown * (1 - clamp(swap, 0.5, 1)));
        put(capital, x, y, mix(0.75, 1, hop), shown * clamp(swap, 0, 0.5));
      } else {
        const start = 1.35 + falling[index] * 0.07;
        const fall = clamp(t, start, start + 0.35);
        put(element, mix(long[index], long[index] * 0.8, together), fall * fall * size * 0.22, 1, shown * (1 - fall), fall * fall * 9);
      }
    });
  }

  root.replaceChildren(group);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) draw(3);
  else {
    // Start with the whole word showing, so a page opened in the background is never blank.
    const from = 0.8;
    let start = 0;
    draw(from);
    const step = (time: number) => {
      start ||= time;
      draw(Math.min(3, from + (time - start) / 1000));
      if (now < 3) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  new ResizeObserver(() => draw(now)).observe(root);
}
if (stage) startMark(stage);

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
