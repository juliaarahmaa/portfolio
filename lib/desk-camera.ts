const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// An accelerating dolly for the first half of the journey. Match the slope
// at the midpoint, then brake smoothly as the glass reaches the viewport.
function approach(t: number) {
  if (t <= 0.5) return 1.5 * t * t;
  const x = 2 * t - 1;
  return 0.375 + x * (0.75 + x * (0.375 - 0.5 * x));
}

function cameraView(root: HTMLElement) {
  const table = root.querySelector<HTMLElement>(".table")!;
  const lid = table.querySelector<HTMLElement>(".lid")!;
  const lcd = lid.querySelector<HTMLElement>(".lcd")!;
  const width = root.clientWidth,
    height = root.clientHeight;
  const screenWidth = lcd.offsetWidth,
    screenHeight = lcd.offsetHeight;
  const centerX = table.offsetLeft + lcd.offsetLeft + screenWidth / 2;
  const centerY = table.offsetTop - lid.offsetHeight + lcd.offsetTop + screenHeight / 2;
  const limit = Math.max(width / screenWidth, height / screenHeight) * 1.006;
  const ratio = screenWidth / screenHeight / (width / height);
  const wideMismatch = ratio < 0.84 || ratio > 1.18;

  return (scene: HTMLElement, workspace: HTMLElement, hint: HTMLElement, progress: number) => {
    const travel = approach(progress);
    const scale = mix(1, limit, travel);
    const pan = 1 - (1 - travel) ** 2;
    const x = mix(centerX, width / 2, pan);
    const y = mix(centerY, height / 2, pan);
    scene.style.transform =
      progress === 0
        ? ""
        : "translate3d(" +
          (x - centerX * scale) +
          "px," +
          (y - centerY * scale) +
          "px,0) scale(" +
          scale +
          ")";
    if (!hint.hasAttribute("data-expired")) hint.style.opacity = String(clamp(1 - progress * 5));

    // Only the usable desktop follows the viewport edges. The wallpaper lives
    // on the LCD itself so resizing the desktop cannot move the collage.
    const halfW = (screenWidth * scale) / 2,
      halfH = (screenHeight * scale) / 2;
    const left = Math.max(0, x - halfW),
      top = Math.max(0, y - halfH);
    const w = Math.min(width, x + halfW) - left,
      h = Math.min(height, y + halfH) - top;
    let sx = w / width,
      sy = h / height;
    // Typical laptop screens keep their native layout throughout. For a portrait
    // tablet, extend the virtual desktop so Julia and the icons stay proportional.
    if (wideMismatch) {
      const fit = Math.min(sx, sy);
      const boxWidth = Math.round(w / fit) + "px",
        boxHeight = Math.round(h / fit) + "px";
      if (workspace.style.width !== boxWidth) workspace.style.width = boxWidth;
      if (workspace.style.height !== boxHeight) workspace.style.height = boxHeight;
      sx = sy = fit;
    }
    workspace.style.transform =
      "translate3d(" + left + "px," + top + "px,0) scale(" + sx + "," + sy + ")";
    const radius = screenWidth * 0.02 * scale * clamp((1 - travel) * 7);
    workspace.style.borderRadius = radius / sx + "px";
  };
}

export function createDeskCamera(root: HTMLElement, leave: () => void) {
  const scene = root.querySelector<HTMLElement>(".scene")!;
  const workspace = root.querySelector<HTMLElement>(".workspace")!;
  const hint = root.querySelector<HTMLElement>(".explore-hint")!;
  const hideHint = window.setTimeout(() => {
    hint.setAttribute("data-expired", "");
    hint.style.removeProperty("opacity");
  }, 10000);
  const phone = matchMedia("(max-width: 700px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let render: ReturnType<typeof cameraView> | null = null;
  let target = 0,
    position = 0,
    speed = 0;
  let frame = 0,
    lastTime = 0,
    frequency = 12;
  let snap = 0;
  function reset() {
    clearTimeout(snap);
    cancelAnimationFrame(frame);
    render = null;
    frame = lastTime = target = position = speed = 0;
    root.removeAttribute("data-approach");

    scene.style.removeProperty("transform");
    hint.style.removeProperty("opacity");
    for (const name of ["transform", "width", "height", "border-radius"])
      workspace.style.removeProperty(name);
  }
  // Keep the real desktop mounted at both ends of the journey, including
  // minimized apps, scroll positions, and open windows with unsaved drafts.
  function clear() {
    reset();
    if (phone.matches) return;
    const focused = root.dataset.focus === "true";
    cameraView(root)(scene, workspace, hint, focused ? 1 : 0);
    if (focused) workspace.style.removeProperty("transform");
    root.setAttribute("data-projected", "");
  }
  function complete() {
    if (root.dataset.focus !== "true") location.hash = "desktop";
  }
  function draw(now: number) {
    frame = 0;
    if (!render) return;
    // Critically damped, time-based motion keeps the same velocity across wheel events.
    const seconds = Math.min(0.055, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    const decay = Math.exp(-frequency * seconds);
    const distance = position - target;
    const rate = speed + distance * frequency;
    position = clamp(target + (distance + rate * seconds) * decay);
    speed = (speed - rate * seconds * frequency) * decay;
    const atEdge = target === 1 || target === 0;
    const settled =
      Math.abs(position - target) < (atEdge ? 0.009 : 0.0007) &&
      Math.abs(speed) < (atEdge ? 0.09 : 0.009);
    if (settled) {
      speed = 0;
      position = target;
    }
    render(scene, workspace, hint, position);
    if (!settled) frame = requestAnimationFrame(draw);
    else if (target === 1) complete();
    else if (target === 0) clear();
  }
  function move(next: number, rate: number) {
    clearTimeout(snap);
    if (phone.matches) return;
    next = clamp(next);
    if (reduced.matches) {
      clear();
      if (next > 0) complete();
      return;
    }
    if (target === next && render) return;
    if (!render) {
      if (next === 0 && position === 0) return;
      root.setAttribute("data-approach", "");
      render = cameraView(root);
      render(scene, workspace, hint, position);
    }
    target = next;
    frequency = rate;
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  function canScroll() {
    return (
      !phone.matches &&
      root.dataset.closed === "false" &&
      !root.hasAttribute("data-opening") &&
      root.dataset.power === "on" &&
      !root.querySelector("dialog[open],.prop[data-held],.cup[data-falling],.pendant[data-pull]")
    );
  }
  function scroll(pixels: number) {
    const travel = Math.max(840, root.clientHeight * 1.5);
    move(target + pixels / travel, 12);
    // Let small reversals stay under the user's control before finishing a gesture.
    if (pixels > 0 && target >= 0.82 && target < 1)
      snap = window.setTimeout(() => move(1, 12), 145);
    else if (pixels < 0 && target > 0 && target < 0.085)
      snap = window.setTimeout(() => move(0, 12), 145);
  }
  function wheel(e: WheelEvent) {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.buttons ||
      Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
      !canScroll()
    )
      return;
    if (root.dataset.focus === "true") {
      if (e.deltaY >= 0) return;
      // Let the app consume the gesture until the reader is back at its top.
      for (let el = e.target as Element | null; el && el !== root; el = el.parentElement) {
        if (el.scrollTop > 0 && /^(auto|scroll)$/.test(getComputedStyle(el).overflowY)) return;
      }
      e.preventDefault();
      if (!render) {
        target = position = 1;
        speed = 0;
        leave();
        if (reduced.matches) return;
      }
    } else if (e.deltaY < 0 && !render) return;
    e.preventDefault();
    const pixels = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? root.clientHeight : 1);
    scroll(pixels);
  }
  function escape(event: KeyboardEvent) {
    // A wheel gesture may start while keyboard focus is still on the document.
    if (render && !event.defaultPrevented && event.key === "Escape") move(0, 11);
  }
  function resize() {
    if (!render || phone.matches || reduced.matches) {
      clear();
      return;
    }
    render = cameraView(root);
    render(scene, workspace, hint, position);
  }
  clear();
  root.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", escape);
  reduced.addEventListener("change", resize);
  return {
    get active() {
      return !!render;
    },
    enter() {
      move(1, 9);
    },
    withdraw() {
      move(0, 14);
    },
    touch(dy: number) {
      if (canScroll()) scroll(dy * 3.6);
    },
    exit() {
      if (render) return;
      if (phone.matches || reduced.matches) return clear();
      position = 1;
      target = 1;
      move(0, 14);
    },
    clear,
    destroy() {
      reset();
      root.removeAttribute("data-projected");
      clearTimeout(hideHint);
      root.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", escape);
      reduced.removeEventListener("change", resize);
    },
  };
}
