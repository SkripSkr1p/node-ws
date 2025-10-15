import type { Message, PayloadMessage, EventHandlerOptions } from "../types"
import { socketOwners, userNames } from "../storage"

export default function handleEvents({ message, messages, connections, senderConnection }: EventHandlerOptions) {
    const data = JSON.parse(message.toString())
    const senderId = socketOwners.get(senderConnection)
    const authorName = (senderId && userNames.get(senderId)) || "unknown"

    const newMessagePayload: PayloadMessage = {
        authorId: authorName,
        content: data,
        createdAt: Date.now()
    }

    const newMessage: Message = {
        type: 'message',
        payload: newMessagePayload
    }

    messages.push(newMessagePayload)

    for (const client of connections.values()) {
        client.send(JSON.stringify(newMessage))
    }
}