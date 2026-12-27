import { io } from 'socket.io-client'

let socket = null

export function getSocket() {
  if (!socket) {
    socket = io({
      autoConnect: true,
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}

export function emitAck(event, payload) {
  return new Promise((resolve, reject) => {
    getSocket().emit(event, payload, (reply) => {
      if (!reply?.ok) reject(new Error(reply?.error || 'Something went wrong.'))
      else resolve(reply)
    })
  })
}
