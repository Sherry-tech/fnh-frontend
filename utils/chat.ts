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

  constructor(host: string) {
    this.host = host
    this.authStore = localStorage.getItem('authStore') ? JSON.parse(localStorage.getItem('authStore')!) : {}
    this.fromEmail = this.authStore.userEmail || ''
    this.token = this.authStore.verification_token || null

    this.chatTimer = null
    this.autoReconnectInterval = 2000 // ms

    this.recipients = [this.fromEmail]
    this.init()
  }

  init() {
    return new Promise<void>(resolve => {
      let wsProtocol = 'wss://'

      if (window.location.protocol === 'https:') {
        wsProtocol = 'wss://'
      }
      this.ws = new WebSocket(wsProtocol + this.host)
      this.ws.onopen = () => {
        this.join()
        resolve()
      }

      this.ws.onerror = e => {
        console.error('WebSocket error observed:', e)
      }

      this.ws.onclose = e => {
        if (e.code === 1006) {
          // abnormally closed
          this.reconnectAbnormallyClosedConnection()
        }
      }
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
    this.ws?.close()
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
