const portrait = document.querySelector('.portrait')
function useLocalPortrait() {
  portrait.src = 'assets/profile.jpg'
}
if (portrait.complete) {
  if (!portrait.naturalWidth) useLocalPortrait()
} else {
  portrait.addEventListener('error', useLocalPortrait, { once: true })
}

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

const printProfile = document.querySelector('#print')
printProfile.hidden = false
printProfile.addEventListener('click', () => window.print())
