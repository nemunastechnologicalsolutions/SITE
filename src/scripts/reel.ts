const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function startReel(reel: HTMLElement) {
  const buttons = document.querySelectorAll<HTMLButtonElement>(".reel-arrows button");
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

const reel = document.querySelector<HTMLElement>(".reel");
if (reel) startReel(reel);

export {};
