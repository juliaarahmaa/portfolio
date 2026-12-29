const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

// The paper body occupies 78% of the artwork. These dimensions define the simulation scale.
const bodyMeters = 0.18;
const tipHeight = 0.08;
export type CupMotion = { tipped: boolean; cancel: () => void; resize: () => void };

export function releaseCup(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  velocity: number,
  lift: number,
  onSpill: (() => void) | null,
  onLand: () => void,
): CupMotion {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const obj = el.querySelector<HTMLElement>(".object")!;
  const box = el.getBoundingClientRect();
  const h = box.height;
  const height = (lift * bodyMeters) / (0.78 * h);
  const tipped = height >= tipHeight;
  const duration = 1000 * Math.sqrt((2 * height) / 9.81);
  const cx = box.left + box.width / 2;
  const device = el
    .parentElement!.querySelector(innerWidth <= 700 ? ".phone-body" : ".base")
    ?.getBoundingClientRect();
  const overDevice =
    device &&
    cx >= device.left &&
    cx <= device.right &&
    box.bottom >= device.top &&
    box.bottom - h * 0.28 <= device.bottom;
  const inward = cx < innerWidth / 2 ? 1 : -1;
  const travel = Math.abs(velocity) > 0.22 ? Math.sign(velocity) : overDevice ? inward : 1;
  const direction =
    cx + travel * h * 1.03 > innerWidth ? -1 : cx + travel * h * 1.03 < 0 ? 1 : travel;
  const phone = innerWidth <= 700;
  const slide =
    direction * (overDevice ? -0.055 : 0.065 + Math.min(0.14, Math.abs(velocity) * 0.065));
  let clearSplash: () => void = () => {};
  let done = false;
  const animations: Animation[] = [];
  let timer = 0;
  el.setAttribute("data-falling", "");
  function cancel() {
    clearTimeout(timer);
    animations.forEach((a) => a.cancel());
    clearSplash();
    canvas.width = 0;
    obj.style.removeProperty("transform");
    el.removeAttribute("data-landed");
    el.removeAttribute("data-falling");
    el.style.removeProperty("--rest-x");
  }
  function pose(dx: number, dy: number, degrees: number) {
    return "translate(" + dx + "px," + dy + "px) rotate(" + degrees + "deg)";
  }
  // Pivot at the foot. As the rim reaches the table it takes over the load.
  function resting(b: DOMRect) {
    const x = b.left + b.width / 2;
    const left = direction > 0 ? b.width * 0.26 : b.height * 0.96;
    const right = innerWidth - (direction > 0 ? b.height * 0.96 : b.width * 0.26);
    const dx = clamp(x + b.height * slide, left, right) - x;
    const roll = overDevice
      ? Math.min(b.height * (phone ? 0.14 : 0.32), Math.max(0, device.bottom - b.bottom))
      : phone
        ? Math.min(b.height * 0.3, Math.max(0, innerHeight - b.bottom - 12))
        : 0;
    const dy = b.height * 0.06 - b.width * 0.44 + roll;
    return {
      dx,
      dy,
      rim: x + dx + direction * b.height * 0.68,
      floor: b.bottom + roll - b.width * 0.11,
      roll,
    };
  }
  function settle(repaint: boolean) {
    const b = el.getBoundingClientRect();
    const { dx, dy, rim, floor, roll } = resting(b);
    el.style.setProperty("--rest-y", roll + "px");
    obj.style.transform = pose(dx, dy, direction * 85);
    el.style.setProperty("--rest-x", dx + direction * b.height * 0.32 + "px");
    el.setAttribute("data-landed", "");
    el.removeAttribute("data-falling");
    animations.forEach((a) => a.cancel());
    if (repaint) {
      clearSplash();
      clearSplash = splashTea(canvas, rim, floor, b.width, direction, true);
    }
    if (!done) onLand();
    done = true;
  }
  function impact() {
    const { rim, floor } = resting(box);
    clearSplash = splashTea(canvas, rim, floor, box.width, direction, quiet);
    if (overDevice) onSpill?.();
  }
  function resize() {
    clearTimeout(timer);
    if (tipped) settle(true);
  }
  const result = { tipped, cancel, resize };
  if (quiet) {
    if (tipped) {
      impact();
      settle(false);
    } else cancel();
    return result;
  }
  // Sample the ballistic arc instead of approximating free fall with an ease-out.
  const flight = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const angle = tipped ? direction * t * t * clamp(14 + height * 65, 14, 42) : 0;
    return {
      offset: t,
      transform: pose(
        tipped ? t * slide * h * 0.3 : 0,
        -lift * (1 - t * t) - Math.abs(Math.sin((angle * Math.PI) / 180)) * box.width * 0.21,
        angle,
      ),
    };
  });
  const { dx, dy, roll } = resting(box);
  const toppleTime = clamp(305 - height * 450, 135, 280);
  const impactAt = duration + toppleTime;
  const end = tipped ? impactAt + 355 : duration + 130;
  const frames: Keyframe[] = flight.map((f) => ({ ...f, offset: (f.offset * duration) / end }));
  if (tipped) {
    frames.push(
      {
        offset: (duration + toppleTime * 0.55) / end,
        transform: pose(dx * 0.53, -box.width * 0.28 + roll * 0.42, direction * 51),
        easing: "ease-in",
      },
      {
        offset: impactAt / end,
        transform: pose(dx * 0.85, dy, direction * 86),
        easing: "ease-out",
      },
      {
        offset: (impactAt + 85) / end,
        transform: pose(dx * 0.93, dy - h * 0.04, direction * 78),
        easing: "ease-in",
      },
      { offset: (impactAt + 190) / end, transform: pose(dx * 0.98, dy, direction * 86) },
      { offset: (impactAt + 258) / end, transform: pose(dx, dy - h * 0.008, direction * 83) },
      { offset: 1, transform: pose(dx, dy, direction * 85) },
    );
    timer = window.setTimeout(impact, impactAt);
  } else {
    frames.push(
      { offset: (duration + 45) / end, transform: pose(0, -lift * 0.045, 0) },
      { offset: 1, transform: "none" },
    );
  }
  const animation = obj.animate(frames, { duration: end, fill: "both" });
  animations.push(animation);
  for (const pseudoElement of ["::before", "::after"]) {
    const rise = Math.min(1, lift / h);
    const final = tipped
      ? "translate(" + (dx + direction * h * 0.32) + "px," + roll + "px) scale(2.6,1.4)"
      : "none";
    const shadow = el.animate(
      [
        {
          opacity: 1 - rise * 0.73,
          transform: "scale(" + (1 + rise * 0.9) + "," + (1 + rise * 1.6) + ")",
        },
        { opacity: 1, offset: duration / end, transform: "none" },
        { opacity: 1, offset: tipped ? impactAt / end : 1, transform: final },
      ],
      { duration: end, pseudoElement, fill: "both" },
    );
    animations.push(shadow);
  }
  animation.onfinish = () => {
    if (tipped) settle(false);
    else cancel();
  };
  return result;
}
// A local canvas keeps redraws confined to the area around the rim.
function splashTea(
  canvas: HTMLCanvasElement,
  x: number,
  y: number,
  size: number,
  direction: number,
  quiet: boolean,
) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const scale = Math.min(devicePixelRatio, 1.5);
  const w = size * 4.4,
    h = size * 2.8;
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const anchor = canvas.parentElement!.getBoundingClientRect();
  Object.assign(canvas.style, {
    width: w + "px",
    height: h + "px",
    left: x - anchor.left - w / 2 + "px",
    top: y - anchor.top - h * 0.65 + "px",
  });
  ctx.scale(scale, scale);
  ctx.translate(w / 2, h * 0.65);
  // Keep the fan on the desk when the rim points towards its edge.
  const room = direction > 0 ? innerWidth - x : x;
  ctx.scale(direction * size * clamp(room / (size * 1.88), 0.52, 1), size);
  const tau = Math.PI * 2;
  const drops = Array.from({ length: 42 }, (_, i) => ({
    dx: Math.random() * 1.85 - 0.37,
    dy: (Math.random() - 0.5) * 0.78,
    height: 0.09 + Math.random() * 0.81,
    radius: 0.009 + Math.random() * 0.021,
    delay: i < 30 ? Math.random() * 65 : 130 + Math.random() * 270,
    duration: 290 + Math.random() * 340,
  }));
  const liquid = ctx.createLinearGradient(0, -0.26, 0, 0.36);
  liquid.addColorStop(0, "#be8a54");
  liquid.addColorStop(0.44, "#eac598");
  liquid.addColorStop(1, "#af733e");
  const end = 1400;

  function paint(ms: number) {
    ctx.clearRect(-2.2, -1.82, 4.4, 2.8);
    const spread = 1 - Math.exp(-ms / 275);
    const flow = clamp(1 - ms / 820, 0, 1);
    const pool = 0.11 + 0.97 * spread;
    ctx.fillStyle = liquid;
    ctx.shadowColor = "#6a351333";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    for (let j = 0; j < 60; j++) {
      const a = (j * tau) / 60;
      const r =
        pool * (1 + 0.12 * Math.cos(5 * a) + 0.063 * Math.sin(8 * a) + 0.04 * Math.cos(11 * a));
      ctx.lineTo(pool * 0.64 + r * Math.cos(a), 0.135 + 0.29 * r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#96572870";
    ctx.lineWidth = 0.009;
    ctx.stroke();
    ctx.strokeStyle = "#fff8e2c9";
    ctx.lineWidth = 0.016;
    ctx.beginPath();
    ctx.ellipse(pool * 0.71, 0.104, pool * 0.59, pool * 0.16, 0.04, 0.2, 2.26);
    ctx.stroke();
    if (flow > 0) {
      const reach = 0.48 * flow;
      ctx.beginPath();
      ctx.moveTo(0, -0.095 * flow);
      ctx.quadraticCurveTo(0.12 + reach, -0.05, reach + 0.14, 0.15);
      ctx.lineTo(reach - 0.03, 0.16);
      ctx.quadraticCurveTo(reach * 0.5, 0.07, 0.01, 0.04);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.03, -0.06 * flow);
      ctx.quadraticCurveTo(0.14 + reach, -0.025, reach + 0.09, 0.09);
      ctx.stroke();
    }
    for (const d of drops) {
      if (ms < d.delay) continue;
      const u = clamp((ms - d.delay) / d.duration, 0, 1);
      const px = d.dx * u,
        py = 0.08 + d.dy * u - 4 * d.height * u * (1 - u);
      const angle = Math.atan2(d.dy + 4 * d.height * (2 * u - 1), d.dx);
      const len = d.radius * (1 + Math.abs(1 - 2 * u) * (u === 1 ? 0.5 : 1.35));
      ctx.fillStyle = liquid;
      ctx.beginPath();
      ctx.ellipse(px, py, len, u === 1 ? d.radius * 0.54 : d.radius, u === 1 ? 0 : angle, 0, tau);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px - d.radius * 0.24, py - d.radius * 0.29, d.radius * 0.35, 0, tau);
      ctx.fillStyle = "#fffbeacc";
      ctx.fill();
    }
  }

  if (quiet) {
    paint(end);
    return () => {};
  }

  const start = performance.now();
  let raf = 0;
  function draw(now: number) {
    const ms = Math.min(end, Math.max(0, now - start));
    paint(ms);
    if (ms < end) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(raf);
    canvas.width = 0;
  };
}
