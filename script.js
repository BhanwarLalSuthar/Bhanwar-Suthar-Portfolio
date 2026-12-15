const theme = document.querySelector('#theme')
const root = document.documentElement
theme.hidden = false
theme.setAttribute('aria-pressed', root.dataset.theme === 'night')
theme.addEventListener('click', () => {
  const night = root.dataset.theme !== 'night'
  root.dataset.theme = night ? 'night' : 'day'
  theme.setAttribute('aria-pressed', night)
  try {
    localStorage.setItem('theme', root.dataset.theme)
  } catch {
    // The switch still works when storage is disabled.
  }
})

const localTime = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'
})
const clock = document.querySelector('#clock')
function showTime() {
  clock.textContent = localTime.format(new Date()) + ' IST'
}
showTime()
setInterval(showTime, 10000)

const menu = document.querySelector('#menu')
const navigation = document.querySelector('#navigation')
menu.hidden = false
function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
  if (open) navigation.querySelector('a').focus()
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})

const copy = document.querySelector('#copy')
if (navigator.clipboard?.writeText) {
  const status = document.querySelector('.email [role="status"]')
  let clearStatus
  copy.hidden = false
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('.email a').textContent)
      status.textContent = 'Email copied'
    } catch {
      status.textContent = 'Select the address to copy it'
    }
    clearTimeout(clearStatus)
    clearStatus = setTimeout(() => { status.textContent = '' }, 2500)
  })
}
