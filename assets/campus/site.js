'use strict';
const one = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
const page = document.documentElement

const theme = one('#theme')
function syncTheme() {
  const dark = page.dataset.theme === 'night'
  theme.setAttribute('aria-checked', dark)
  theme.title = dark ? 'Switch to day' : 'Switch to night'
  one('.landscape').setAttribute('aria-label', dark ? 'A summer night on campus' : 'A summer day on campus')
  one('meta[name="theme-color"]').content = dark ? '#0e192b' : '#fffdf7'
}
theme.hidden = false
syncTheme()
theme.addEventListener('click', () => {
  page.dataset.theme = page.dataset.theme === 'night' ? 'day' : 'night'
  syncTheme()
  try { localStorage.setItem('campus-theme', page.dataset.theme) } catch {}
})

for (const toggle of all('[data-limit]')) {
  const list = document.getElementById(toggle.getAttribute('aria-controls'))
  const extra = [...list.children].slice(Number(toggle.dataset.limit))
  if (!extra.length) continue
  function expand(show) {
    extra.forEach(entry => { entry.hidden = !show })
    toggle.firstChild.textContent = show ? 'Show less ' : 'View all '
    toggle.setAttribute('aria-expanded', show)
  }
  expand(toggle.getAttribute('aria-expanded') === 'true')
  toggle.hidden = false
  toggle.addEventListener('click', () => expand(toggle.getAttribute('aria-expanded') === 'false'))
}
const bunny = one('#bunny')

// The full reading list stays in HTML for indexing and no-script readers.
const library = all('.paper')
const tabs = all('[data-filter]')
const search = one('.search input')
const allTab = one('[data-filter=all]')
const morePapers = one('.show-library')
const picks = library.filter(paper => paper.dataset.question)
let filter = 'featured'
one('.filters').hidden = false
one('span', allTab).textContent = library.length

function filterLibrary(next) {
  filter = next
  const terms = search.value.toLowerCase().trim().split(/\s+/)
  let count = 0
  for (const tab of tabs) tab.setAttribute('aria-pressed', tab.dataset.filter === filter)
  for (const paper of library) {
    const match = filter === 'all' || filter === paper.dataset.status ||
      (filter === 'featured' && paper.dataset.featured === 'true')
    const text = (paper.textContent + ' ' + paper.dataset.topic).toLowerCase()
    paper.hidden = !match || !terms.every(term => text.includes(term))
    if (!paper.hidden) count++
  }
  one('#no-results').hidden = count > 0
  one('#results').textContent = count + (count === 1 ? ' paper' : ' papers')
  morePapers.hidden = filter === 'all' || search.value !== ''
}
filterLibrary(filter)
for (const tab of tabs) tab.addEventListener('click', () => filterLibrary(tab.dataset.filter))
search.addEventListener('input', () => filterLibrary(search.value && filter === 'featured' ? 'all' : filter))
function revealLibrary() {
  search.value = ''
  filterLibrary('all')
  one('#publications').scrollIntoView()
  allTab.focus({preventScroll:true})
}
morePapers.addEventListener('click', revealLibrary)
one('#no-results button').addEventListener('click', revealLibrary)

// One question per paper. The rabbit never suggests the same paper twice in a row.
const bubble = one('#pick')
let lastPick
function pickPaper() {
  const choices = picks.length > 1 ? picks.filter(item => item !== lastPick) : picks
  const paper = choices[Math.floor(Math.random() * choices.length)]
  lastPick = paper
  one('p', bubble).textContent = paper.dataset.question
  one('a', bubble).textContent = 'Read ' + paper.dataset.name
  one('a', bubble).href = '#' + paper.id
  bubble.hidden = false
  bunny.setAttribute('aria-expanded', 'true')
  one('a', bubble).focus({preventScroll:true})
}
function hidePick() {
  bubble.hidden = true
  bunny.setAttribute('aria-expanded', 'false')
}
bunny.hidden = !picks.length
bunny.addEventListener('click', () => bubble.hidden ? pickPaper() : hidePick())
one('.again').addEventListener('click', pickPaper)
one('.dismiss', bubble).addEventListener('click', () => { hidePick(); bunny.focus() })
one('a', bubble).addEventListener('click', () => {
  search.value = ''
  filterLibrary('featured')
  hidePick()
  lastPick.setAttribute('tabindex', '-1')
  lastPick.focus({preventScroll:true})
})

// Menus, anchor links, and the bookmarks used by the previous site.
const menu = one('.menu')
const nav = one('nav')
const cv = one('.cv')
function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
  if (open) one('a', nav).focus({preventScroll:true})
}
menu.hidden = false
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!cv.contains(e.target) || e.target.closest('.drop a')) cv.open = false
  if (!menu.contains(e.target)) setMenu(false)
  if (!bubble.contains(e.target) && !bunny.contains(e.target)) hidePick()
})
document.addEventListener('focusin', e => {
  if (!cv.contains(e.target)) cv.open = false
  if (!menu.contains(e.target) && !nav.contains(e.target)) setMenu(false)
  if (!bunny.contains(e.target) && !bubble.contains(e.target)) hidePick()
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (cv.open) { cv.open = false; one('summary', cv).focus() }
  if (menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus() }
  if (!bubble.hidden) { hidePick(); bunny.focus() }
})
const legacy = {
  '-news':'news', '-publications':'publications', '-honors-and-awards':'honors',
  '-educations':'education', '-internships':'internships', '-invited-talks':'experience'
}
function followHash() {
  const key = location.hash.slice(1)
  const target = document.getElementById(legacy[key] || key)
  if (target?.matches('.paper') && target.hidden) {
    search.value = ''
    filterLibrary('all')
    target.scrollIntoView()
  }
  if (Object.hasOwn(legacy,key)) target.scrollIntoView()
}
followHash()
window.addEventListener('hashchange', followHash)
const links = all('a', nav)
const sections = links.map(a => document.getElementById(a.hash.slice(1)))
function highlight() {
  const limit = one('.mast').offsetHeight + Math.min(180, window.innerHeight * .25)
  let current = 0
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= limit) current = i
  })
  if (window.scrollY + innerHeight >= page.scrollHeight - 2) current = sections.length - 1
  if (links[current].hasAttribute('aria-current')) return
  for (const a of links) a.removeAttribute('aria-current')
  links[current].setAttribute('aria-current', 'location')
}
window.addEventListener('scroll', highlight, {passive:true})
window.addEventListener('resize', highlight)
highlight()

// Native dialogs handle focus, keyboard dismissal and screen readers.
for (const dialog of all('dialog')) {
  one('.dismiss', dialog).addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (dialog !== event.target) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
}
for (const link of all('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog)
  if (!dialog?.showModal) continue
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    dialog.showModal()
  })
}
const cite = one('#citation')
const bibtex = one('pre', cite)
for (const button of all('.cite')) {
  if (!cite.showModal) break
  button.hidden = false
  button.addEventListener('click', () => {
    bibtex.textContent = button.nextElementSibling.content.textContent
    one('a', cite).href = 'https://arxiv.org/abs/' + button.dataset.record
    one('#copy-cite', cite).lastChild.textContent = ' Copy BibTeX'
    cite.showModal()
    bibtex.scrollTop = 0
  })
}
let toastTimer
function toast(message) {
  const status = one('.toast')
  status.textContent = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { status.textContent = '' }, 2300)
}
async function copy(source, success, fallback) {
  try {
    await navigator.clipboard.writeText(source.textContent.trim())
    success()
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren(source)
    if (document.execCommand('copy')) success()
    else fallback()
  }
}
const copyCite = one('#copy-cite')
copyCite.addEventListener('click', () => copy(bibtex,
  () => { copyCite.lastChild.textContent = ' Copied!' },
  () => { copyCite.lastChild.textContent = ' Select & copy' }))
const copyMail = one('#copy-mail')
copyMail.hidden = false
copyMail.addEventListener('click', () => copy(copyMail.previousElementSibling,
  () => toast('Email address copied'), () => toast('Address selected. Copy to continue.')))

const clock = new Intl.DateTimeFormat('en-GB', {
  hour:'2-digit', minute:'2-digit', timeZone:'Asia/Shanghai'
})
function updateClock() {
  one('#beijing').textContent = clock.format(new Date())
}
updateClock()
setInterval(updateClock, 30000)
