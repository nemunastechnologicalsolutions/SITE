const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Hero: a slow river of lines in the brand gradient, with light travelling downstream.
function startCurrent(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const lines = 64;
  const steps = 90;
  const lights = Array.from({ length: 34 }, (_, index) => ({
    line: (index * 37) % lines,
    offset: (index * 0.6180339) % 1,
    speed: 0.022 + ((index * 7) % 10) * 0.0028,
  }));
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let brush: CanvasGradient;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    brush = context!.createLinearGradient(0, 0, width, 0);
    brush.addColorStop(0.05, "#2f74d6");
    brush.addColorStop(0.55, "#4f9ccb");
    brush.addColorStop(1, "#5fb487");
  }
  // x runs 0..1 downstream; lane runs -1..1 across the river.
  function flow(x: number, lane: number, time: number) {
    const bend = 0.36 + 0.13 * Math.sin(x * 4.1 + 0.5 + time * 0.07) + 0.05 * Math.sin(x * 9.3 - time * 0.11);
    const spread = 0.11 + 0.13 * (0.5 + 0.5 * Math.sin(x * 5.2 + 2.4 - time * 0.09));
    const ripple = 0.018 * Math.sin(x * 13 + lane * 4.5 + time * 0.32);
    const shoal = 0.045 * Math.sin(lane * 5 + x * 3.4) * Math.sin(x * Math.PI);
    return (bend + lane * spread + ripple + shoal) * height;
  }
  function trace(lane: number, from: number, to: number, count: number, time: number) {
    context!.beginPath();
    for (let step = 0; step <= count; step++) {
      const x = from + ((to - from) * step) / count;
      if (step) context!.lineTo(x * width, flow(x, lane, time));
      else context!.moveTo(x * width, flow(x, lane, time));
    }
    context!.stroke();
  }
  function draw(time: number) {
    context!.clearRect(0, 0, width, height);
    context!.strokeStyle = brush;
    context!.lineWidth = 1;
    for (let index = 0; index < lines; index++) {
      const lane = (index / (lines - 1)) * 2 - 1;
      context!.globalAlpha = 0.12 + 0.34 * (1 - Math.abs(lane)) + (index % 9 === 0 ? 0.16 : 0);
      trace(lane, -0.02, 1.02, steps, time);
    }
    context!.lineCap = "round";
    for (const light of lights) {
      const head = ((light.offset + time * light.speed) % 1.2) - 0.1;
      const lane = (light.line / (lines - 1)) * 2 - 1;
      for (let tail = 0; tail < 5; tail++) {
        context!.globalAlpha = 0.2 + tail * 0.19;
        context!.lineWidth = 1.2 + tail * 0.25;
        trace(lane, head - (5 - tail) * 0.011, head - (4 - tail) * 0.011, 3, time);
      }
    }
    context!.globalAlpha = 1;
  }
  function loop(now: number) {
    draw(now / 1000);
    frame = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) draw(12);
    else if (visible) frame = requestAnimationFrame(loop);
  }
  new ResizeObserver(() => { resize(); update(); }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  reducedMotion.addEventListener("change", update);
}

// Statement: words light up as the reader scrolls. Without JS they are simply visible.
function startStatement(text: HTMLElement) {
  const words = [...text.querySelectorAll<HTMLElement>(".word")];
  let queued = false;
  function update() {
    queued = false;
    const box = text.getBoundingClientRect();
    const start = window.innerHeight * 0.88;
    const end = window.innerHeight * 0.42;
    const progress = (start - box.top) / (start - end + box.height * 0.5);
    words.forEach((word, index) => {
      const lit = reducedMotion.matches || progress * words.length > index;
      word.style.opacity = lit ? "1" : "0.2";
    });
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  reducedMotion.addEventListener("change", queue);
  update();
}

function startReel(reel: HTMLElement) {
  const buttons = document.querySelectorAll<HTMLButtonElement>(".home-arrows button");
  function update() {
    const end = reel.scrollWidth - reel.clientWidth - 4;
    buttons.forEach((button) => {
      button.disabled = button.dataset.move === "1" ? reel.scrollLeft >= end : reel.scrollLeft <= 4;
    });
  }
  buttons.forEach((button) => button.addEventListener("click", () => {
    const card = reel.firstElementChild as HTMLElement;
    reel.scrollBy({
      left: Number(button.dataset.move) * (card.offsetWidth + 12),
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  }));
  reel.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(reel);
}

const canvas = document.querySelector<HTMLCanvasElement>(".home-current");
const statement = document.querySelector<HTMLElement>(".home-statement-text");
const reel = document.querySelector<HTMLElement>(".home-reel");
if (canvas) startCurrent(canvas);
if (statement) startStatement(statement);
if (reel) startReel(reel);
