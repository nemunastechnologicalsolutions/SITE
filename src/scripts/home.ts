const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Hero: a slow river of lines in the brand gradient, with light travelling downstream.
// It starts at full detail and steps down only when the computer can't keep up. The last step is a still.
const levels = [
  { lines: 64, steps: 5, ratio: 2, fps: 60, weight: 1, alpha: 1 },
  { lines: 40, steps: 3, ratio: 1, fps: 30, weight: 1.2, alpha: 1.2 },
  { lines: 26, steps: 3, ratio: 1, fps: 20, weight: 1.5, alpha: 1.35 },
  { lines: 64, steps: 5, ratio: 1, fps: 0, weight: 1, alpha: 1 },
];
// Gradient strokes are very slow without a graphics card, so the river is drawn in solid bands of nearly the same color.
const bands = 16;
function riverColor(x: number) {
  const stops: [number, number[]][] = [[0.05, [47, 116, 214]], [0.55, [79, 156, 203]], [1, [95, 180, 135]]];
  const next = Math.max(1, stops.findIndex(([at]) => x <= at));
  const [[from, a], [to, b]] = x > 1 ? stops.slice(-2) : stops.slice(next - 1, next + 1);
  const mix = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return `rgb(${a.map((value, index) => Math.round(value + (b[index] - value) * mix)).join(" ")})`;
}
const colors = Array.from({ length: bands }, (_, band) => riverColor((band + 0.5) / bands));
function startCurrent(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  let level = 0;
  const lights = Array.from({ length: 34 }, (_, index) => ({
    lane: (((index * 37) % 64) / 63) * 2 - 1,
    offset: (index * 0.6180339) % 1,
    speed: 0.022 + ((index * 7) % 10) * 0.0028,
  }));
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let last = 0;
  let gaps: number[] = [];
  let edges: number[] = [];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, levels[level].ratio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Bands meet on whole pixels so no seams show.
    edges = Array.from({ length: bands + 1 }, (_, band) => Math.round((canvas.width * band) / bands) / canvas.width);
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
    const { lines, steps, weight, alpha } = levels[level];
    context!.clearRect(0, 0, width, height);
    context!.lineWidth = weight;
    context!.lineCap = "butt";
    for (let index = 0; index < lines; index++) {
      const lane = (index / (lines - 1)) * 2 - 1;
      context!.globalAlpha = alpha * (0.12 + 0.34 * (1 - Math.abs(lane)) + (index % 9 === 0 ? 0.16 : 0));
      for (let band = 0; band < bands; band++) {
        context!.strokeStyle = colors[band];
        trace(lane, edges[band], edges[band + 1], steps, time);
      }
    }
    context!.lineCap = "round";
    for (const light of lights) {
      const head = ((light.offset + time * light.speed) % 1.2) - 0.1;
      context!.strokeStyle = colors[Math.min(bands - 1, Math.max(0, Math.floor(head * bands)))];
      for (let tail = 0; tail < 5; tail++) {
        context!.globalAlpha = 0.2 + tail * 0.19;
        context!.lineWidth = 1.2 + tail * 0.25;
        trace(light.lane, head - (5 - tail) * 0.011, head - (4 - tail) * 0.011, 3, time);
      }
    }
    context!.globalAlpha = 1;
  }
  // Checks every 24 frames and steps down when more than a fifth of them came late, so one-off hiccups are ignored.
  function keepingUp(gap: number, target: number) {
    gaps.push(gap);
    if (gaps.length < 24) return true;
    const slow = gaps.sort((a, b) => a - b)[19];
    gaps = [];
    return slow < target * 1.3;
  }
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const target = 1000 / levels[level].fps;
    const gap = now - last;
    // The 4 ms of slack keeps the pace even when the screen's timing drifts.
    if (gap < target - 4) return;
    last = now;
    draw(now / 1000);
    if (gap < 1000 && !keepingUp(gap, target)) {
      level++;
      resize();
      update();
    }
  }
  function update() {
    cancelAnimationFrame(frame);
    gaps = [];
    last = 0;
    if (reducedMotion.matches || !levels[level].fps) draw(reducedMotion.matches ? 12 : performance.now() / 1000);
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

const canvas = document.querySelector<HTMLCanvasElement>(".home-current");
const statement = document.querySelector<HTMLElement>(".home-statement-text");
if (canvas) startCurrent(canvas);
if (statement) startStatement(statement);

export {};
