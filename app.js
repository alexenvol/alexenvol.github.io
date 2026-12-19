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
const links = [...document.querySelectorAll('nav .logo, nav .links a')]
const sky = document.querySelector('.sky')
const opening = document.querySelector('.opening')
const bridge = document.querySelector('.bridge')
const intro = bridge.querySelector('.wrap')
const header = document.querySelector('header')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
for (const gallery of document.querySelectorAll('.project-gallery')) {
  const track = gallery.querySelector('.gallery-track')
  const controls = gallery.querySelector('.gallery-controls')
  const position = gallery.querySelector('.gallery-position')
  const previous = gallery.querySelector('.gallery-prev')
  const next = gallery.querySelector('.gallery-next')
  const last = track.childElementCount - 1
  const current = () => Math.min(last, Math.max(0,
    Math.round(track.scrollLeft / (track.clientWidth || 1))))

  function updateGallery() {
    const index = current()
    const label = `Image ${index + 1} sur ${last + 1}`
    if (position.textContent !== label) position.textContent = label
    previous.setAttribute('aria-disabled', String(index === 0))
    next.setAttribute('aria-disabled', String(index === last))
  }

  function moveGallery(direction) {
    const target = Math.min(last, Math.max(0, current() + direction))
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: motion.matches ? 'instant' : 'smooth',
    })
  }

  previous.addEventListener('click', () => moveGallery(-1))
  next.addEventListener('click', () => moveGallery(1))
  track.addEventListener('scroll', updateGallery, {passive:true})
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1)
  })
  controls.hidden = false
  updateGallery()
}
const sections = links.map(link => document.querySelector(link.hash))
const rows = [...document.querySelectorAll('article, #vol > *, .chapter, .step, dl > div, #contact > *')]
const clamp = x => Math.min(1, Math.max(0, x))
function smooth(x) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
function focusScene(el, amount, offset, blur) {
  if (amount === 0) {
    el.style.opacity = el.style.transform = el.style.filter = ''
    return
  }
  el.style.opacity = 1 - amount
  el.style.transform = 'translateY(' + offset * amount + 'px)'
  el.style.filter = amount < 1 ? 'blur(' + blur * amount + 'px)' : ''
}
let frame
function draw() {
  frame = null
  const height = innerHeight
  const range = document.documentElement.scrollHeight - height
  const bottom = scrollY >= range - 2
  const active = bottom ? links.length - 1 : Math.max(0,
    sections.findLastIndex(section => section.getBoundingClientRect().top <= height * .42))
  const reduced = motion.matches
  const bounds = bridge.getBoundingClientRect()
  const progress = 1 - bounds.top / height
  const positions = rows.map(row => row.getBoundingClientRect())
  header.style.setProperty('--read', clamp(scrollY / Math.max(1,range)))
  links.forEach((link,i) => {
    if (i === active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
  document.body.classList.toggle('scrolled', scrollY > 35)
  const exit = smooth((progress - 1.02) / .86)
  const zoom = smooth(progress / 1.6)
  sky.style.opacity = reduced ? '' : 1 - exit
  sky.style.transform = reduced ? '' : 'scale(' + (1 + zoom * .32) + ')'
  sky.style.filter = reduced || progress <= 0 || exit === 1 ? '' :
    'blur(' + (smooth(progress / .85) * 13) + 'px) brightness(' + (1 - smooth(progress / .9) * .58) + ')'
  const leave = reduced || opening.querySelector(':focus-visible') ? 0 : smooth((progress - .04) / .48)
  focusScene(opening, leave, -65, 16)
  opening.style.pointerEvents = leave > .8 ? 'none' : ''
  // Rapprocher le titre de la première scène sans déplacer son point d’ancrage.
  const enter = reduced ? 0 : 1 - smooth((progress - .27) / .4)
  focusScene(intro, enter, 0, 10)
  intro.style.translate = reduced ? '' : '0 ' + (-height * .27 * (1 - smooth((progress - .35) / .65))) + 'px'
  rows.forEach((row,i) => {
    const rect = positions[i]
    const hidden = reduced || bottom || row.matches(':focus-within') ? 0 :
      smooth((rect.top / height - .65) / .34)
    const target = row.matches('article') ? row.querySelector('button') : row
    if (row.matches('article')) {
      const travel = clamp((height - rect.top) / (height + rect.height))
      const caption = reduced || bottom || row.matches(':focus-within') ? 0 :
        1 - smooth((height - rect.top - rect.height * .64) / (rect.height * .32))
      target.style.setProperty('--caption', caption)
      target.querySelector('img').style.transform = reduced ? '' :
        'scale(1.14) translateY(' + (travel - .5) * 11 + '%)'
    }
    focusScene(target, hidden, 0, 10)
  })
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}
for (const name of ['scroll','resize','focusin','focusout','pageshow']) addEventListener(name,schedule,{passive:true})
motion.addEventListener('change',schedule)
document.body.classList.add('story')
draw()
