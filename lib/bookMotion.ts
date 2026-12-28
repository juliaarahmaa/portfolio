// The cover and the photo are two faces of one leaf. Their angle and the
// position of the spine share a clock, including when a gesture is reversed.
export function animateBook(modal: HTMLDialogElement, book: HTMLElement) {
  const panel = modal.querySelector<HTMLElement>(".tentang")!;
  const cover = panel.querySelector<HTMLElement>(".binding")!;
  const photo = panel.querySelector<HTMLElement>(".photo-page")!;
  const paper = panel.querySelector<HTMLElement>(".leaf")!;
  const single = matchMedia("(max-width: 715px)").matches;
  const rect = book.getBoundingClientRect();
  const x = rect.left + rect.width / 2 - innerWidth / 2;
  const y = rect.top + rect.height / 2 - innerHeight / 2;
  const scale = Math.min(0.68, rect.width / cover.offsetWidth);
  const duration = 1490;
  const options: KeyframeAnimationOptions = { duration, fill: "both" };
  const closed = single ? 0 : -25;
  const pose = (dx: number, dy: number, size: number, pitch: number, roll: number, spine: number) =>
    "translate3d(" +
    dx +
    "px," +
    dy +
    "px,0) perspective(1750px) rotateX(" +
    pitch +
    "deg) rotateZ(" +
    roll +
    "deg) scale(" +
    size +
    ") translateX(" +
    spine +
    "%)";
  const ease = "cubic-bezier(.32,0,.21,1)";
  const fold = "cubic-bezier(.4,0,.38,1)";
  const angles = (start: number) => [
    { transform: "rotateY(" + start + "deg)", offset: 0 },
    { transform: "rotateY(" + start + "deg)", offset: 0.34, easing: fold },
    { transform: "rotateY(" + (start - 180) + "deg)", offset: 0.95 },
    { transform: "rotateY(" + (start - 180) + "deg)", offset: 1 },
  ];
  const animations = [
    panel.animate(
      [
        { opacity: 0, transform: pose(x, y, scale, 67, -6, closed), offset: 0, easing: ease },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: pose(0, 0, 0.94, 5, -2, closed), offset: 0.34, easing: fold },
        { opacity: 1, transform: pose(0, 0, 1, 0, 0, 0), offset: 0.95 },
        { opacity: 1, transform: pose(0, 0, 1, 0, 0, 0), offset: 1 },
      ],
      options,
    ),
    cover.animate(angles(0), options),
    paper.animate(
      [
        { filter: "brightness(.68)", offset: 0.34 },
        { filter: "brightness(1)", offset: 0.8 },
      ],
      options,
    ),
  ];
  if (!single) animations.push(photo.animate(angles(180), options));

  function play(rate: number) {
    const time = Math.min(duration, Math.max(0, Number(animations[0].currentTime ?? 0)));
    for (const a of animations) {
      a.currentTime = time;
      a.playbackRate = rate;
      if ((rate < 0 && time === 0) || (rate > 0 && time === duration)) a.pause();
      else a.play();
    }
    return Math.ceil(time / Math.abs(rate));
  }
  return {
    forward: () => play(1),
    reverse: () => play(-1.34),
    dispose: () => animations.forEach((a) => a.cancel()),
  };
}
