/**
 * @param {{ authorId: string, content: string, createdAt: number }} message
 * @returns {undefined}
 */
let myName = null

function renderMessage(message) {
    const messageElement = document.createElement('section')
    const isSystem = message.authorId === 'system'
    const isMine = myName && message.authorId === myName
    
    if (isSystem) {
        messageElement.className = "chat chat-start system-message"
        messageElement.innerHTML = `
            <p class="chat-bubble">
                ${message.content}
            </p>
        `
    } else if (isMine) {
        messageElement.className = "chat chat-end"
        messageElement.innerHTML = `
            <p class="chat-bubble chat-bubble-primary">
                ${message.content}
            </p>
        `
    } else {
        messageElement.className = "chat chat-start"
        messageElement.innerHTML = `
            <div class="chat-header">${message.authorId}</div>
            <p class="chat-bubble">
                ${message.content}
            </p>
        `
    }

    const listElement = document.querySelector('.messages__list')
    listElement.append(messageElement)
    listElement.scrollTop = listElement.scrollHeight
}

function renderUsers(users) {
    const usersElement = document.querySelector('.users')

    // clear existing list
    usersElement.innerHTML = ''

    for (const user of users) {
        const userElement = document.createElement("button")
        userElement.className = "user list_row"
        userElement.innerText = user

        usersElement.append(userElement)
    }
}

function sendMessage(event) {
    event.preventDefault()
    const formElement = event.target
    const input = formElement.elements.newMessage
    const newMessage = String(input.value || '').trim()
    if (!newMessage) {
        const hint = formElement.querySelector('.validator-hint')
        if (hint) hint.classList.remove('hidden')
        return
    }
    const hint = formElement.querySelector('.validator-hint')
    if (hint) hint.classList.add('hidden')
    if (connection.readyState === WebSocket.OPEN) {
        connection.send(JSON.stringify(newMessage))
    }
    input.value = ''
    input.focus()
}

const formElement = document.querySelector('.messages__form')
formElement.addEventListener("submit", sendMessage)
const inputElement = formElement.elements.newMessage
inputElement.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        formElement.requestSubmit()
    }
})

const wsUrl = 'ws://localhost:9009'

const connection = new WebSocket(wsUrl)

connection.addEventListener('open', () => {
    console.log('Connected')
})

connection.addEventListener('message', (event) => {
    const data = JSON.parse(event.data)
    const { type, payload } = data

    if (type === "messages") {
        const messages = Array.isArray(payload) ? payload : [payload]

        for (const message of messages) {
            renderMessage(message)
        }
    } else if (type === "message") {
        renderMessage(payload)
    } else if (type === "users") {
        renderUsers(payload)
    } else if (type === "me") {
        myName = payload
    }


})

connection.addEventListener('error', (error) => {
    console.error(error)
})

connection.addEventListener('close', () => {
    console.log('Connected')
})