// Keeps the decorative (muted, looping) videos running, including on iPhones
const still = window.matchMedia('(prefers-reduced-motion: reduce)')
const videos = () => document.querySelectorAll('video[loop]')

function play(video) {
  if (still.matches || document.hidden || !video.loop) return
  video.muted = video.defaultMuted = true // iOS needs the attribute, not just the property
  video.setAttribute('playsinline', '')
  video.disablePictureInPicture = true
  if (video.paused) video.play().catch(() => {}) // blocked (e.g. Low Power Mode): retried on first touch
}
const all = () => videos().forEach(play)
const one = (e) => e.target instanceof HTMLVideoElement && play(e.target)

for (const name of ['loadedmetadata', 'canplay', 'ended']) document.addEventListener(name, one, true)
document.addEventListener('pause', (e) => setTimeout(() => one(e), 100), true)
for (const name of ['touchstart', 'click', 'scroll', 'visibilitychange']) document.addEventListener(name, all, { passive: true })
window.addEventListener('pageshow', all)
