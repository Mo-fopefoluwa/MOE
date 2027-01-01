// Click or tap outside any open panel or pop-up to close it
let startedOutside = false
const outside = (e) => {
  if (!(e.target instanceof HTMLDialogElement)) return false
  const r = e.target.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}
document.addEventListener('pointerdown', (e) => { startedOutside = outside(e) })
document.addEventListener('click', (e) => { if (startedOutside && outside(e)) e.target.close() })
