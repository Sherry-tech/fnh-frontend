class Chat {
  host: string
  fromEmail: string
  token: string | null
  authStore: Record<string, any>
  // Initialized to satisfy `strictPropertyInitialization`.
  // `init()` will replace this with an actual WebSocket instance.
  ws: WebSocket | null = null
  chatTimer: ReturnType<typeof setTimeout> | null
  autoReconnectInterval: number
  recipients: string[]
  isDestroyed: boolean
  messageHandler: ((event: MessageEvent) => void) | null
  openHandler: (() => void) | null

  constructor(host: string) {
    this.host = host
    this.authStore = {}
    this.fromEmail = ''
    this.token = null

    this.chatTimer = null
    this.autoReconnectInterval = 2000 // ms
    this.isDestroyed = false

    this.recipients = []
    this.messageHandler = null
    this.openHandler = null
    this.init()
  }

  // Register handlers that survive socket replacement (login, reconnect).
  setHandlers({
    onMessage,
    onOpen,
  }: {
    onMessage?: (event: MessageEvent) => void
    onOpen?: () => void
  }) {
    if (onMessage !== undefined) this.messageHandler = onMessage
    if (onOpen !== undefined) this.openHandler = onOpen
    if (this.ws) {
      this.ws.onmessage = this.messageHandler
      // If the socket is already open, fire onOpen immediately.
      if (this.openHandler && this.isOpen()) this.openHandler()
    }
  }

  setCredentials(creds: { fromEmail: string; token: string | null }) {
    this.fromEmail = creds.fromEmail || ''
    this.token = creds.token || null
    this.recipients = this.fromEmail ? [this.fromEmail] : []
  }

  // Fallback used at app boot only — pinia-persistedstate has already restored
  // localStorage by the time the websocket plugin runs.
  refreshCredentialsFromStorage() {
    const stored = localStorage.getItem('authStore')
    this.authStore = stored ? JSON.parse(stored) : {}
    this.setCredentials({
      fromEmail: this.authStore.userEmail || '',
      token: this.authStore.verification_token || null,
    })
  }

  init(creds?: { fromEmail: string; token: string | null }) {
    return new Promise<void>(resolve => {
      this.isDestroyed = false
      // Prefer credentials passed explicitly (e.g. on login) over localStorage,
      // because pinia-persistedstate writes are async and may lag behind the call.
      if (creds) {
        this.setCredentials(creds)
      } else {
        this.refreshCredentialsFromStorage()
      }

      // Close any existing socket so we don't leak handlers
      if (this.ws) {
        this.ws.onopen = this.ws.onclose = this.ws.onerror = this.ws.onmessage = null
        this.ws.close()
      }

      let wsProtocol = 'wss://'

      if (window.location.protocol === 'https:') {
        wsProtocol = 'wss://'
      }
      this.ws = new WebSocket(wsProtocol + this.host)
      this.ws.onopen = () => {
        this.join()
        if (this.openHandler) this.openHandler()
        resolve()
      }

      this.ws.onerror = e => {
        console.error('WebSocket error observed:', e)
      }

      this.ws.onclose = e => {
        if (e.code === 1006 && !this.isDestroyed) {
          // abnormally closed
          this.reconnectAbnormallyClosedConnection()
        }
      }

      // Re-attach the registered message handler so it survives socket replacement.
      if (this.messageHandler) this.ws.onmessage = this.messageHandler
    })
  }

  join(toEmail: string | null = null, roomMembers: string[] = []) {
    if (toEmail !== null) {
      this.recipients = [this.fromEmail]
      this.recipients.push(toEmail)
    }

    if (roomMembers.length > 0) {
      this.recipients = roomMembers.slice()
    }

    if (this.isOpen() && this.fromEmail && this.token) {
      this.ws?.send(
        JSON.stringify({
          fromEmail: this.fromEmail,
          token: this.token,
          msg: false,
          recipient: this.recipients,
        }),
      )
    }
  }

  receive({ fromEmail, recipient, isMsg }: { fromEmail: string; recipient: string[]; isMsg: boolean }) {
    if (this.isOpen()) {
      this.ws?.send(
        JSON.stringify({
          fromEmail: fromEmail,
          msgRecv: true,
          msg: isMsg,
          recipient: recipient,
        }),
      )
    }
  }

  destroy() {
    this.isDestroyed = true
    if (this.chatTimer) {
      clearTimeout(this.chatTimer)
      this.chatTimer = null
    }
    if (this.ws) {
      this.ws.onopen = this.ws.onclose = this.ws.onerror = this.ws.onmessage = null
      this.ws.close()
    }
    this.ws = null
  }

  reconnect() {
    return new Promise<void>(resolve => {
      this.ws = null
      this.init().then(() => {
        resolve()
      })
    })
  }

  reconnectAbnormallyClosedConnection() {
    clearTimeout(this.chatTimer!)
    this.chatTimer = setTimeout(() => {
      this.reconnect()
    }, this.autoReconnectInterval)
  }

  send({
    message,
    isMsg,
    datetime,
    subject = '',
    recipients = [],
    attachBool = false,
  }: {
    message: string
    isMsg: boolean
    datetime: Date
    subject?: string
    recipients?: string[]
    attachBool?: boolean
  }) {
    if (this.isOpen()) {
      this.ws?.send(
        JSON.stringify({
          fromEmail: this.fromEmail,
          msgSubject: subject,
          message: message,
          attachBool: attachBool,
          clientDate: datetime,
          msg: isMsg,
          recipient: recipients.length > 0 ? recipients : this.recipients,
        }),
      )
    }
  }

  isOpen() {
    return this.ws?.readyState === 1
  }
}

export default Chat
