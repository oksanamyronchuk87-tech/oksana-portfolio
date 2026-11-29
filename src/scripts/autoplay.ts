// Silent preview loops (cards, category strips, "How it's made").
// A <video data-autoplay data-src="..."> only starts loading once it is on
// screen, plays while visible and pauses when scrolled away. Visitors who
// asked for reduced motion or data saving just see the cover image.

export const motionAllowed = (() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !reduce && !saveData;
})();

export function loadVideo(v: HTMLVideoElement) {
  if (!v.getAttribute('src') && v.dataset.src) {
    v.muted = true;
    v.src = v.dataset.src;
  }
}

export function playVideo(v: HTMLVideoElement) {
  if (!motionAllowed) return;
  loadVideo(v);
  v.muted = true;
  const p = v.play();
  if (p) p.catch(() => {});
}

function markPlaying(v: HTMLVideoElement) {
  v.addEventListener('playing', () => v.closest('.plate, .media-frame')?.classList.add('is-playing'));
}

export function initAutoplay(root: ParentNode = document) {
  const vids = root.querySelectorAll<HTMLVideoElement>('video[data-autoplay]');
  if (!vids.length || !motionAllowed) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) playVideo(v);
        else if (!v.paused) v.pause();
      }
    },
    { threshold: 0.2 }
  );

  vids.forEach((v) => {
    markPlaying(v);
    io.observe(v);
  });
}

export function initHoverVideos(root: ParentNode = document) {
  root.querySelectorAll<HTMLVideoElement>('video[data-hover]').forEach(markPlaying);
}
