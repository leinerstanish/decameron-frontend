import i18n from '../i18n'

type NotificationKind = 'success' | 'error' | 'warning' | 'info'
type TranslationKey = `web.${string}`

interface NotificationOptions {
  titleKey?: TranslationKey
  messageKey?: TranslationKey
}

interface ConfirmationOptions extends NotificationOptions {
  confirmKey?: TranslationKey
  destructive?: boolean
}

const variants: Record<NotificationKind, { titleKey: TranslationKey; symbol: string }> = {
  success: { titleKey: 'web.notification.success.title', symbol: '✓' },
  error: { titleKey: 'web.notification.error.title', symbol: '×' },
  warning: { titleKey: 'web.notification.warning.title', symbol: '!' },
  info: { titleKey: 'web.notification.info.title', symbol: 'i' },
}

const toastDuration = 6000
let toastTray: HTMLDivElement | undefined
let activeDialog: HTMLDialogElement | undefined

function createButton(label: string, classes: string) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `ui-button ${classes}`
  button.textContent = label
  return button
}

function createContent(kind: NotificationKind, options: NotificationOptions) {
  const body = document.createElement('div')
  body.className = 'ui-notification__body'
  const icon = document.createElement('span')
  icon.className = 'ui-notification__icon'
  icon.setAttribute('aria-hidden', 'true')
  icon.textContent = variants[kind].symbol

  const text = document.createElement('div')
  text.className = 'ui-notification__content'
  const title = document.createElement('h2')
  title.className = 'ui-notification__title'
  const description = options.messageKey ? document.createElement('p') : undefined
  if (description) description.className = 'ui-notification__message'

  text.append(title)
  if (description) text.append(description)
  body.append(icon, text)

  return {
    body, text, title, description,
    describe() {
      title.textContent = i18n.t(options.titleKey ?? variants[kind].titleKey)
      if (description && options.messageKey) description.textContent = i18n.t(options.messageKey)
    },
  }
}

async function hide(element: HTMLElement) {
  element.classList.replace('ui-notification--enter', 'ui-notification--exit')
  await Promise.allSettled(element.getAnimations().map((animation) => animation.finished))
}

function toast(kind: NotificationKind, options: NotificationOptions = {}) {
  if (!toastTray?.isConnected) {
    toastTray = document.createElement('div')
    toastTray.className = 'ui-notification-tray'
    document.body.append(toastTray)
  }

  const popup = document.createElement('div')
  popup.className = `ui-notification ui-notification--${kind} ui-notification--enter ui-notification--toast`
  const content = createContent(kind, options)
  content.text.setAttribute('role', kind === 'error' ? 'alert' : 'status')
  content.text.setAttribute('aria-atomic', 'true')

  const close = createButton('×', 'ui-button--ghost ui-button--icon ui-notification__close')
  close.setAttribute('aria-label', i18n.t('web.common.button.close'))
  popup.append(content.body, close)
  toastTray.append(popup)
  requestAnimationFrame(() => content.describe())

  let timer: number | undefined
  let started = 0
  let remaining = toastDuration
  let closing = false

  function pause() {
    if (timer === undefined) return
    window.clearTimeout(timer)
    timer = undefined
    remaining = Math.max(0, remaining - (performance.now() - started))
  }

  async function dismiss() {
    if (closing) return
    closing = true
    pause()
    await hide(popup)
    const nextClose = popup.nextElementSibling?.querySelector<HTMLButtonElement>('button')
      ?? popup.previousElementSibling?.querySelector<HTMLButtonElement>('button')
    if (popup.contains(document.activeElement)) nextClose?.focus()
    popup.remove()
  }

  function resume() {
    if (closing || timer !== undefined || popup.matches(':hover') || popup.contains(document.activeElement)) return
    started = performance.now()
    timer = window.setTimeout(() => void dismiss(), remaining)
  }

  close.addEventListener('click', () => void dismiss())
  popup.addEventListener('mouseenter', pause)
  popup.addEventListener('mouseleave', resume)
  popup.addEventListener('focusin', pause)
  popup.addEventListener('focusout', () => queueMicrotask(resume))
  resume()
}

function confirm(options: ConfirmationOptions = {}): Promise<boolean> {
  if (activeDialog?.open) return Promise.resolve(false)

  const { destructive = false, confirmKey } = options
  const kind = destructive ? 'error' : 'warning'
  const dialog = document.createElement('dialog')
  dialog.className = `ui-notification ui-notification--${kind} ui-notification--enter ui-notification--dialog`
  const content = createContent(kind, {
    titleKey: destructive ? 'web.notification.delete.title' : 'web.notification.confirm.title',
    messageKey: destructive ? 'web.notification.delete.description' : undefined,
    ...options,
  })

  const titleId = 'ui-confirmation-title'
  content.title.id = titleId
  dialog.setAttribute('aria-labelledby', titleId)
  if (content.description) {
    content.description.id = 'ui-confirmation-description'
    dialog.setAttribute('aria-describedby', content.description.id)
  }
  content.describe()

  const cancel = createButton(i18n.t('web.common.button.cancel'), 'ui-button--outline')
  const accept = createButton(
    i18n.t(confirmKey ?? (destructive ? 'web.common.button.delete' : 'web.common.button.confirm')),
    destructive ? 'ui-button--danger' : 'ui-button--primary',
  )
  const actions = document.createElement('div')
  actions.className = 'ui-notification__actions'
  actions.append(cancel, accept)
  dialog.append(content.body, actions)

  const previousFocus = document.activeElement
  const initialFocus = destructive ? cancel : accept
  initialFocus.autofocus = true
  document.body.append(dialog)
  dialog.showModal()
  activeDialog = dialog

  return new Promise((resolve) => {
    let closing = false

    async function finish(confirmed: boolean) {
      if (closing) return
      closing = true
      await hide(dialog)
      dialog.close()
      dialog.remove()
      activeDialog = undefined
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true })
      resolve(confirmed)
    }

    cancel.addEventListener('click', () => void finish(false))
    accept.addEventListener('click', () => void finish(true))
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault()
      void finish(false)
    })
  })
}

export const notifications = {
  success: (options?: NotificationOptions) => toast('success', options),
  error: (options?: NotificationOptions) => toast('error', options),
  warning: (options?: NotificationOptions) => toast('warning', options),
  info: (options?: NotificationOptions) => toast('info', options),
  confirm,
}
