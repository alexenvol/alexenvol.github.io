const theme = document.querySelector('#theme')
function applyTheme(light) {
  document.body.classList.toggle('light', light)
  theme.setAttribute('aria-label', light ? 'Activer le mode sombre' : 'Activer le mode clair')
}
try { applyTheme(localStorage.theme === 'light') } catch {}
theme.onclick = () => {
  const light = !document.body.classList.contains('light')
  applyTheme(light)
  try { localStorage.theme = light ? 'light' : 'dark' } catch {}
}
for (const article of document.querySelectorAll('article')) {
  const dialog = article.querySelector('dialog')
  article.querySelector('button').onclick = () => dialog.showModal()
  dialog.onclick = event => { if (event.target === dialog) dialog.close() }
}
const links = [...document.querySelectorAll('.links a')]
const sky = document.querySelector('.sky')
const hero = document.querySelector('#accueil')
const copy = hero.firstElementChild
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const sections = links.map(link => document.querySelector(link.hash))
const reveals = [...document.querySelectorAll('section.wrap > .intro, h2, article > button, .step, dt, dd, #contact > :not(.intro)')]
const clamp = value => Math.max(0, Math.min(1, value))
const shifts = new WeakMap()
let frame
function draw() {
  frame = null
  const height = innerHeight
  const progress = clamp(scrollY / hero.offsetHeight)
  const tops = sections.map(el => el.getBoundingClientRect().top)
  const rows = reveals.map(el => el.getBoundingClientRect().top - (shifts.get(el) || 0))
  const range = document.documentElement.scrollHeight - height
  const bottom = scrollY >= range - 2
  document.querySelector("header").style.setProperty("--read", clamp(scrollY / Math.max(1,range)))
  const active = bottom ? links.length - 1 : Math.max(0,tops.findLastIndex(top => top <= height * .38))
  links.forEach((link,i) => {
    if (i === active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
  document.body.classList.toggle('scrolled', scrollY > 35)
  const fade = clamp((progress - .07) / .78)
  sky.style.opacity = 1 - fade
  sky.style.transform = motion.matches ? '' : 'scale(' + (1 + fade * .11) + ')'
  sky.style.filter = motion.matches || fade === 1 ? '' : 'blur(' + fade * 12 + 'px)'
  copy.style.transform = motion.matches ? '' : 'translateY(' + progress * 12 + 'vh)'
  copy.style.filter = motion.matches ? '' : 'blur(' + clamp((progress - .16) * 2) * 9 + 'px)'
  copy.style.opacity = motion.matches ? 1 : 1 - clamp((progress - .15) * 2)
  reveals.forEach((el,i) => {
    const hidden = motion.matches || bottom || el.matches(':focus-within') ? 0 : clamp((rows[i] / height - .73) / .25)
    if (shifts.get(el) === hidden * 24) return
    el.style.opacity = 1 - hidden
    shifts.set(el,hidden * 24)
    el.style.translate = hidden ? '0 ' + hidden * 24 + 'px' : ''
    el.style.filter = hidden ? 'blur(' + hidden * 7 + 'px)' : ''
  })
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}
for (const name of ['scroll','resize','focusin','pageshow']) addEventListener(name,schedule,{passive:true})
motion.addEventListener('change',schedule)
draw()