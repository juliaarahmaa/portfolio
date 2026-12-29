const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Measure in the hinge's untransformed coordinate system, independent of pointer tilt.
function cameraView(root: HTMLElement) {
  const table = root.querySelector<HTMLElement>(".table")!;
  const lid = table.querySelector<HTMLElement>(".lid")!;
  const lcd = lid.querySelector<HTMLElement>(".lcd")!;
  const width = root.clientWidth;
  const height = root.clientHeight;
  const screenWidth = lcd.offsetWidth;
  const screenHeight = lcd.offsetHeight;
  const centerX = table.offsetLeft + lcd.offsetLeft + screenWidth / 2;
  const centerY = table.offsetTop - lid.offsetHeight + lcd.offsetTop + screenHeight / 2;
  const limit = Math.max(width / screenWidth, height / screenHeight) * 1.012;

  return (scene: HTMLElement, workspace: HTMLElement, hint: HTMLElement, progress: number) => {
    const scale = limit ** progress;
    const x = mix(centerX, width / 2, progress);
    const y = mix(centerY, height / 2, progress);
    scene.style.transform =
      "translate3d(" +
      (x - centerX * scale) +
      "px," +
      (y - centerY * scale) +
      "px,0) scale(" +
      scale +
      ")";
    hint.style.opacity = String(clamp(1 - progress * 5));

    // A short time-based crossfade stays legible even when scrolling stops mid-zoom.
    if (progress > 0.38 && !root.hasAttribute("data-preview"))
      root.setAttribute("data-preview", "");
    else if (progress < 0.32) root.removeAttribute("data-preview");
    const halfW = (screenWidth * scale) / 2;
    const halfH = (screenHeight * scale) / 2;
    const left = Math.max(0, x - halfW);
    const top = Math.max(0, y - halfH);
    const w = Math.min(width, x + halfW) - left;
    const h = Math.min(height, y + halfH) - top;
    // Match the visible LCD without stretching the menu bar or cutting off the Dock.
    const fit = Math.min(w / width, h / height);
    workspace.style.width = Math.round(w / fit) + "px";
    workspace.style.height = Math.round(h / fit) + "px";
    workspace.style.transform = "translate3d(" + left + "px," + top + "px,0) scale(" + fit + ")";
    const radius = screenWidth * 0.02 * scale * clamp((0.99 - progress) * 6);
    workspace.style.borderRadius = radius / fit + "px";
  };
}

export function createDeskCamera(root: HTMLElement, prepare: () => void) {
  const scene = root.querySelector<HTMLElement>(".scene")!;
  const workspace = root.querySelector<HTMLElement>(".workspace")!;
  const hint = root.querySelector<HTMLElement>(".explore-hint")!;
  const table = root.querySelector<HTMLElement>(".table")!;
  const phone = matchMedia("(max-width: 700px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let render: ReturnType<typeof cameraView> | null = null;
  let target = 0,
    position = 0,
    speed = 0;
  let frame = 0,
    lastTime = 0,
    frequency = 17;
  function clear() {
    cancelAnimationFrame(frame);
    render = null;
    frame = lastTime = target = position = speed = 0;
    root.removeAttribute("data-approach");
    root.removeAttribute("data-preview");
    scene.style.removeProperty("transform");
    hint.style.removeProperty("opacity");
    for (const name of ["transform", "width", "height", "border-radius"])
      workspace.style.removeProperty(name);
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
    const settled = Math.abs(position - target) < 0.001 && Math.abs(speed) < 0.012;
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
      prepare();
      table.style.removeProperty("--px");
      table.style.removeProperty("--py");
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
      root.dataset.focus === "false" &&
      root.dataset.closed === "false" &&
      root.dataset.power === "on" &&
      !root.querySelector("dialog[open],.prop[data-held],.cup[data-falling],.pendant[data-pull]")
    );
  }
  function scroll(pixels: number) {
    const travel = Math.min(800, Math.max(500, root.clientHeight * 0.78));
    move(target + pixels / travel, 17);
  }
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.buttons ||
      Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
      !canScroll()
    )
      return;
    if (e.deltaY < 0 && !render) return;
    e.preventDefault();
    const pixels = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? root.clientHeight : 1);
    scroll(pixels);
  }
  function escape(event: KeyboardEvent) {
    // A wheel gesture may start while keyboard focus is still on the document.
    if (render && !event.defaultPrevented && event.key === "Escape") move(0, 14);
  }
  function resize() {
    if (!render) return;
    if (phone.matches || reduced.matches) {
      clear();
      return;
    }
    render = cameraView(root);
    render(scene, workspace, hint, position);
  }
  scene.addEventListener("wheel", wheel, { passive: false });
  hint.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", escape);
  reduced.addEventListener("change", resize);
  return {
    get active() {
      return !!render;
    },
    enter() {
      move(1, 10.8);
    },
    withdraw() {
      move(0, 14);
    },
    touch(dy: number) {
      if (canScroll()) scroll(dy * 2.4);
    },
    exit() {
      if (phone.matches || reduced.matches) return;
      position = 1;
      target = 1;
      move(0, 14);
    },
    clear,
    destroy() {
      clear();
      scene.removeEventListener("wheel", wheel);
      hint.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", escape);
      reduced.removeEventListener("change", resize);
    },
  };
}
