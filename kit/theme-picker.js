(() => {
  const storageKey = 'theme'
  const root = document.documentElement
  const themes = ['auto', 'light', 'dark']
  const titles = { auto: 'Auto', light: 'Light', dark: 'Dark' }
  const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
  const shapes = {
    auto: '<circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" />',
    light: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />',
    dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />',
    close: '<path d="M6 6l12 12M18 6L6 18" />',
  }
  const icon = (name, attributes = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${attributes}>${shapes[name]}</svg>`

  const currentTheme = () => (root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : 'auto')

  function applyTheme(theme) {
    const explicit = theme === 'light' || theme === 'dark'
    if (explicit) root.dataset.theme = theme
    else delete root.dataset.theme
    try {
      if (explicit) localStorage.setItem(storageKey, theme)
      else localStorage.removeItem(storageKey)
    } catch {}
  }

  const pickers = []

  function mount(host, index) {
    const optionsId = index === 0 ? 'theme-options' : `theme-options-${index + 1}`
    host.removeAttribute('data-theme-picker')
    host.className = 'theme-picker'
    host.innerHTML = `
      <button class="theme-picker-trigger" type="button" aria-expanded="false" aria-controls="${optionsId}">
        <span class="theme-picker-icons">${[...themes, 'close'].map((name) => icon(name, ` data-icon="${name}"`)).join('')}</span>
      </button>
      <div class="theme-picker-options" id="${optionsId}" role="group" aria-label="Theme" inert>
        ${themes.map((value) => `<button class="theme-picker-option" type="button" value="${value}" title="${titles[value]}">${icon(value)}<span class="visually-hidden">${titles[value]}</span></button>`).join('')}
      </div>`
    const trigger = host.querySelector('.theme-picker-trigger')
    const panel = host.querySelector('.theme-picker-options')
    let open = false
    let closeTimer = 0

    function render() {
      const theme = currentTheme()
      trigger.setAttribute('aria-label', `Theme: ${titles[theme]}`)
      for (const option of panel.children) option.setAttribute('aria-pressed', String(option.value === theme))
    }

    function show(next, { returnFocus = false } = {}) {
      clearTimeout(closeTimer)
      open = next
      if (open) host.dataset.open = 'true'
      else delete host.dataset.open
      trigger.setAttribute('aria-expanded', String(open))
      panel.inert = !open
      if (open) {
        panel.querySelector('[aria-pressed="true"]')?.focus()
        document.addEventListener('pointerdown', closeOnPointerOutside)
      } else {
        document.removeEventListener('pointerdown', closeOnPointerOutside)
        if (returnFocus) trigger.focus()
      }
    }

    function closeOnPointerOutside(event) {
      if (!host.contains(event.target)) show(false)
    }

    trigger.addEventListener('click', () => show(!open))
    panel.addEventListener('click', (event) => {
      const option = event.target.closest('.theme-picker-option')
      if (!option) return
      applyTheme(option.value)
      pickers.forEach((picker) => picker.render())
      closeTimer = window.setTimeout(() => show(false, { returnFocus: true }), 200)
    })
    host.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) return show(false, { returnFocus: true })
      const step = steps[event.key]
      const options = [...panel.children]
      const index = options.indexOf(document.activeElement)
      if (step === undefined || index === -1) return
      event.preventDefault()
      options[(index + step + options.length) % options.length].focus()
    })
    host.addEventListener('focusout', (event) => {
      if (event.relatedTarget !== null && !host.contains(event.relatedTarget)) show(false)
    })

    render()
    pickers.push({ render })
  }

  document.querySelectorAll('[data-theme-picker]').forEach(mount)
})()
