import type { PayloadMessage, Connections } from './types'
import type { WebSocket } from 'ws'

export const connections: Connections = new Map()

export const userNames: Map<string, string> = new Map()

export const socketOwners: Map<WebSocket, string> = new Map()

export const messages: PayloadMessage[] = []
