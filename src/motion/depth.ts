/** Kursor memberi kedalaman pada foto. Hanya elemen di bawah kursor yang bergerak, dan berhenti begitu sampai di tujuan. */
export function startDepth() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  for (const element of document.querySelectorAll<HTMLElement>('[data-depth]')) {
    const now = [0, 0, 0], goal = [0, 0, 0]
    let frame = 0
    const step = () => {
      frame = 0
      let moving = false
      now.forEach((value, index) => {
        now[index] = value + (goal[index] - value) * 0.12
        if (Math.abs(goal[index] - now[index]) > 0.002) moving = true
        else now[index] = goal[index]
      })
      element.style.setProperty('--px', now[0].toFixed(3))
      element.style.setProperty('--py', now[1].toFixed(3))
      element.style.setProperty('--on', now[2].toFixed(3))
      if (moving) ask()
    }
    const ask = () => { frame ||= requestAnimationFrame(step) }
    element.addEventListener('pointermove', (event) => {
      const box = element.getBoundingClientRect()
      goal[0] = ((event.clientX - box.left) / box.width) * 2 - 1
      goal[1] = ((event.clientY - box.top) / box.height) * 2 - 1
      goal[2] = 1
      ask()
    })
    element.addEventListener('pointerleave', () => { goal.fill(0); ask() })
  }
}
