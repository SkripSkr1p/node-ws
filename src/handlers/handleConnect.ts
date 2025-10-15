import { randomUUID } from 'node:crypto'
import { messages, userNames, socketOwners } from '../storage'
import type { Message, ConnectOptions } from '../types'


export default function handleConnect({ connections, connection }: ConnectOptions) {
    const newUserId = randomUUID()
    const displayName = generateTwoWordName()

    connections.set(newUserId, connection)
    userNames.set(newUserId, displayName)
    socketOwners.set(connection, newUserId)

    const joinPayload = { authorId: "system", content: `${displayName} присоединился`, createdAt: Date.now() }
    messages.push(joinPayload)
    const joinSystemMessage: Message = {
        type: "message",
        payload: joinPayload
    }

    // Send join message to all EXCEPT the new user (they'll get it in history)
    for (const userConnection of connections.values()) {
        if (userConnection !== connection) {
            userConnection.send(JSON.stringify(joinSystemMessage))
        }
    }

    const messagesObject: Message = {
        type: "messages",
        payload: messages.slice(-20)
    }

    const usersObject: Message = {
        type: "users",
        payload: [...connections.keys()].map((id) => userNames.get(id) ?? id)
    }

    // send history to newcomer
    connection.send(JSON.stringify(messagesObject))
    connection.send(JSON.stringify(usersObject))
    connection.send(JSON.stringify({ type: "me", payload: displayName } satisfies Message))

    // If this is the first participant, send a welcome message to them only
    if (connections.size === 1) {
        const welcomeMessage: Message = {
            type: "message",
            payload: { authorId: "system", content: "Вы один", createdAt: Date.now() }
        }
        connection.send(JSON.stringify(welcomeMessage))
    }

    // broadcast fresh users list to everyone
    for (const client of connections.values()) {
        client.send(JSON.stringify(usersObject))
    }

    return newUserId
}

function generateTwoWordName() {
    const adjectives = [
        "silly", "brave", "quiet", "noisy", "happy", "sad", "angry", "calm",
        "clever", "gentle", "wild", "swift", "lazy", "proud", "shy", "bold"
    ]
    const nouns = [
        "monkey", "tiger", "eagle", "panda", "otter", "bear", "fox", "wolf",
        "whale", "dolphin", "lion", "giraffe", "koala", "owl", "beaver", "yak"
    ]

    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)]
    const noun = nouns[Math.floor(Math.random() * nouns.length)]

    return `${adjective}-${noun}`
}