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
function setCurrentSection() {
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  const active = atBottom ? links.at(-1) : links.findLast(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .35)
  links.forEach(link => link === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'))
}
addEventListener('scroll', setCurrentSection, {passive:true})
setCurrentSection()
