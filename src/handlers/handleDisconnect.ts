import type { DisconnectOptions, Message } from "../types"
import { userNames, socketOwners, messages } from "../storage"

export default function handleDisconnect({ connections, newUserId }: DisconnectOptions) {
    const displayName = userNames.get(newUserId) ?? newUserId
    connections.delete(newUserId)
    userNames.delete(newUserId)
    for (const [sock, uid] of socketOwners.entries()) {
        if (uid === newUserId) socketOwners.delete(sock)
    }

    const usersMessage: Message = {
        type: "users",
        payload: [...connections.keys()].map((id) => userNames.get(id) ?? id)
    }

    const leavePayload = { authorId: "system", content: `${displayName} отключился`, createdAt: Date.now() }
    messages.push(leavePayload)
    const leaveSystemMessage: Message = {
        type: "message",
        payload: leavePayload
    }

    for (const client of connections.values()) {
        client.send(JSON.stringify(usersMessage))
        client.send(JSON.stringify(leaveSystemMessage))
    }
}