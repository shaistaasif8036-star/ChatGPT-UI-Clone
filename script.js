/* ==========================================
   PROFESSIONAL CHATGPT CLONE
   SCRIPT.JS
   Frontend Demo Version
========================================== */

"use strict";

// ==========================================
// 1. ELEMENT SELECTORS
// ==========================================

const sidebar = document.getElementById("sidebar");
const chatArea = document.getElementById("chatArea");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");

const promptInput = document.getElementById("prompt");
const historyContainer = document.getElementById("history");

const micBtn = document.getElementById("micBtn");
const recordStatus = document.getElementById("recordStatus");
const fileInput = document.getElementById("fileInput");

// ==========================================
// 2. APPLICATION STATE
// ==========================================

let chats = [];
let currentChatId = null;

let recorder = null;
let currentStream = null;
let audioChunks = [];
let recording = false;

let recognition = null;
let recognizing = false;

// ==========================================
// 3. INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    loadChats();
    initializeTheme();
    initializeSpeechRecognition();

    if (chats.length > 0) {
        openChat(chats[0].id);
    } else {
        createNewChat();
    }

});

// ==========================================
// 4. CHAT ID GENERATOR
// ==========================================

function generateId() {

    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 9)
    );

}

// ==========================================
// 5. CREATE NEW CHAT
// ==========================================

function createNewChat() {

    stopRecording();

    currentChatId = generateId();

    const chat = {
        id: currentChatId,
        title: "New Chat",
        messages: [],
        createdAt: Date.now()
    };

    chats.unshift(chat);

    saveChats();

    renderMessages();
    renderHistory();

    promptInput.value = "";
    promptInput.focus();

    closeMobileSidebar();

}

// ==========================================
// 6. NEW CHAT BUTTON
// ==========================================

function newChat() {

    createNewChat();

}

// ==========================================
// 7. SAVE CHATS
// ==========================================

function saveChats() {

    try {

        localStorage.setItem(
            "chatgpt_clone_chats",
            JSON.stringify(chats)
        );

    } catch (error) {

        console.error("Unable to save chats:", error);

    }

}

// ==========================================
// 8. LOAD CHATS
// ==========================================

function loadChats() {

    try {

        const saved = localStorage.getItem(
            "chatgpt_clone_chats"
        );

        chats = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(chats)) {
            chats = [];
        }

    } catch (error) {

        chats = [];

    }

}

// ==========================================
// 9. GET CURRENT CHAT
// ==========================================

function getCurrentChat() {

    return chats.find(
        chat => chat.id === currentChatId
    );

}

// ==========================================
// 10. OPEN CHAT
// ==========================================

function openChat(id) {

    const chat = chats.find(
        item => item.id === id
    );

    if (!chat) return;

    currentChatId = id;

    renderMessages();
    renderHistory();

    closeMobileSidebar();

}

// ==========================================
// 11. RENDER CHAT MESSAGES
// ==========================================

function renderMessages() {

    const chat = getCurrentChat();

    messages.innerHTML = "";

    if (!chat || chat.messages.length === 0) {

        welcome.style.display = "flex";

        return;

    }

    welcome.style.display = "none";

    chat.messages.forEach(message => {

        addMessageToScreen(message);

    });

    scrollToBottom();

}

// ==========================================
// 12. ADD MESSAGE TO SCREEN
// ==========================================

function addMessageToScreen(message) {

    const wrapper = document.createElement("div");

    wrapper.className =
        "message " +
        (message.role === "user" ? "user" : "assistant");

    const content = document.createElement("div");

    content.className = "message-content";

    // Safe text rendering
    content.textContent = message.text || "";

    if (message.audioUrl) {

        const audio = document.createElement("audio");

        audio.controls = true;
        audio.src = message.audioUrl;
        audio.style.display = "block";
        audio.style.maxWidth = "100%";
        audio.style.marginTop = "10px";

        content.appendChild(audio);

    }

    if (message.fileName) {

        const fileLabel = document.createElement("p");

        fileLabel.textContent =
            "📎 " + message.fileName;

        content.appendChild(fileLabel);

    }

    if (message.role === "assistant") {

        const avatar = document.createElement("div");

        avatar.className = "message-avatar";
        avatar.textContent = "✳";

        wrapper.appendChild(avatar);

    }

    wrapper.appendChild(content);

    messages.appendChild(wrapper);

}

// ==========================================
// 13. ADD MESSAGE TO CHAT DATA
// ==========================================

function addMessage(text, role = "user", extra = {}) {

    const chat = getCurrentChat();

    if (!chat) return;

    const message = {

        id: generateId(),
        role: role,
        text: text,
        time: Date.now(),
        ...extra

    };

    chat.messages.push(message);

    if (
        role === "user" &&
        chat.title === "New Chat"
    ) {

        chat.title =
            text.slice(0, 35) +
            (text.length > 35 ? "..." : "");

    }

    saveChats();

    addMessageToScreen(message);

    renderHistory();

    scrollToBottom();

    return message;

}

// ==========================================
// 14. SEND MESSAGE
// ==========================================

function sendMessage() {

    const text = promptInput.value.trim();

    if (!text) return;

    if (!currentChatId || !getCurrentChat()) {
        createNewChat();
    }

    addMessage(text, "user");

    promptInput.value = "";

    resizeInput(promptInput);

    // Demo AI response
    generateDemoResponse(text);

}

// ==========================================
// 15. DEMO AI RESPONSE
// ==========================================

function generateDemoResponse(userText) {

    const chatId = currentChatId;

    showTyping();

    setTimeout(() => {

        removeTyping();

        if (currentChatId !== chatId) return;

        const response =
            "Hello! 👋\n\n" +
            "You said: " + userText + "\n\n" +
            "This is a frontend ChatGPT clone demo. " +
            "To receive real intelligent answers, " +
            "connect a secure AI backend and API.";

        addMessage(response, "assistant");

    }, 1000);

}

// ==========================================
// 16. TYPING INDICATOR
// ==========================================

function showTyping() {

    removeTyping();

    const typing = document.createElement("div");

    typing.id = "typingIndicator";
    typing.className = "message assistant";

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";
    avatar.textContent = "✳";

    const text = document.createElement("div");

    text.className = "message-content typing";
    text.textContent = "Thinking...";

    typing.appendChild(avatar);
    typing.appendChild(text);

    messages.appendChild(typing);

    scrollToBottom();

}

function removeTyping() {

    const typing =
        document.getElementById("typingIndicator");

    if (typing) typing.remove();

}

// ==========================================
// 17. ENTER TO SEND
// ==========================================

function handleEnter(event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        event.preventDefault();

        sendMessage();

    }

}

// ==========================================
// 18. TEXTAREA RESIZE
// ==========================================

function resizeInput(element) {

    element.style.height = "auto";

    element.style.height =
        Math.min(element.scrollHeight, 160) + "px";

}

// ==========================================
// 19. SCROLL TO BOTTOM
// ==========================================

function scrollToBottom() {

    requestAnimationFrame(() => {

        chatArea.scrollTop =
            chatArea.scrollHeight;

    });

}

// ==========================================
// 20. RENDER CHAT HISTORY
// ==========================================

function renderHistory() {

    historyContainer.innerHTML = "";

    chats.forEach(chat => {

        const item = document.createElement("div");

        item.className = "history-item";

        item.textContent = chat.title;

        item.title = chat.title;

        item.style.background =
            chat.id === currentChatId
                ? "var(--hover)"
                : "transparent";

        item.onclick = () => {

            openChat(chat.id);

        };

        historyContainer.appendChild(item);

    });

}

// ==========================================
// 21. SIDEBAR
// ==========================================

function toggleSidebar() {

    sidebar.classList.toggle("hidden");

}

function closeMobileSidebar() {

    if (window.innerWidth <= 700) {

        sidebar.classList.add("hidden");

    }

}

// ==========================================
// 22. THEME SYSTEM
// ==========================================

function initializeTheme() {

    const theme = localStorage.getItem(
        "chatgpt_clone_theme"
    );

    document.body.classList.toggle(
        "light",
        theme === "light"
    );

}

function toggleTheme() {

    document.body.classList.toggle("light");

    const theme =
        document.body.classList.contains("light")
            ? "light"
            : "dark";

    localStorage.setItem(
        "chatgpt_clone_theme",
        theme
    );

}

// ==========================================
// 23. FILE ATTACHMENT
// ==========================================

function showFile(input) {

    if (!input.files || !input.files.length) {
        return;
    }

    const file = input.files[0];

    if (!currentChatId || !getCurrentChat()) {
        createNewChat();
    }

    addMessage(
        "Attached file: " + file.name,
        "user",
        {
            fileName: file.name
        }
    );

    input.value = "";

}

// ==========================================
// 24. VOICE RECORDING
// ==========================================

async function toggleRecording() {

    if (recording) {

        stopRecording();

        return;

    }

    if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
    ) {

        recordStatus.textContent =
            "Microphone requires HTTPS or localhost.";

        return;

    }

    try {

        currentStream =
            await navigator.mediaDevices.getUserMedia({
                audio: true
            });

        audioChunks = [];

        recorder = new MediaRecorder(currentStream);

        recorder.ondataavailable = event => {

            if (event.data.size > 0) {

                audioChunks.push(event.data);

            }

        };

        recorder.onstop = saveRecording;

        recorder.start();

        recording = true;

        micBtn.classList.add("recording");

        recordStatus.textContent =
            "● Recording... Click microphone to stop.";

    } catch (error) {

        console.error(error);

        recordStatus.textContent =
            "Microphone permission denied.";

        stopRecording();

    }

}

// ==========================================
// 25. STOP RECORDING
// ==========================================

function stopRecording() {

    if (
        recorder &&
        recorder.state !== "inactive"
    ) {

        recorder.stop();

    } else {

        recording = false;

        micBtn.classList.remove("recording");

        if (currentStream) {

            currentStream.getTracks().forEach(
                track => track.stop()
            );

            currentStream = null;

        }

    }

}

// ==========================================
// 26. SAVE AUDIO RECORDING
// ==========================================

function saveRecording() {

    const mimeType =
        recorder.mimeType || "audio/webm";

    const audioBlob = new Blob(
        audioChunks,
        { type: mimeType }
    );

    if (audioBlob.size > 0) {

        const audioUrl =
            URL.createObjectURL(audioBlob);

        if (!currentChatId || !getCurrentChat()) {
            createNewChat();
        }

        const chat = getCurrentChat();

        // Save audio locally for current session.
        // Blob URLs do not survive a page reload.

        const message = {
            id: generateId(),
            role: "user",
            text: "🎙 Voice recording",
            audioUrl: audioUrl,
            time: Date.now()
        };

        chat.messages.push(message);

        saveChats();

        addMessageToScreen(message);

        renderHistory();

        scrollToBottom();

    }

    if (currentStream) {

        currentStream.getTracks().forEach(
            track => track.stop()
        );

        currentStream = null;

    }

    recording = false;

    micBtn.classList.remove("recording");

    recordStatus.textContent =
        "Recording finished.";

}

// ==========================================
// 27. VOICE TO TEXT
// ==========================================

function initializeSpeechRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        return;

    }

    recognition = new SpeechRecognition();

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = true;

    recognition.onresult = event => {

        let transcript = "";

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            transcript +=
                event.results[i][0].transcript;

        }

        promptInput.value = transcript;

        resizeInput(promptInput);

    };

    recognition.onend = () => {

        recognizing = false;

        recordStatus.textContent =
            "Voice input finished.";

    };

    recognition.onerror = event => {

        recognizing = false;

        recordStatus.textContent =
            "Voice recognition: " + event.error;

    };

}

// Start speech-to-text separately

function startVoiceTyping() {

    if (!recognition) {

        recordStatus.textContent =
            "Speech recognition is not supported.";

        return;

    }

    if (recognizing) {

        recognition.stop();

        return;

    }

    recognition.lang = "en-US";

    recognition.start();

    recognizing = true;

    recordStatus.textContent =
        "Listening to your voice...";

}

// ==========================================
// 28. CLEANUP
// ==========================================

window.addEventListener("beforeunload", () => {

    if (currentStream) {

        currentStream.getTracks().forEach(
            track => track.stop()
        );

    }

});

// ==========================================
// 29. GLOBAL FUNCTION EXPORTS
// ==========================================

window.newChat = newChat;
window.createNewChat = createNewChat;
window.sendMessage = sendMessage;
window.handleEnter = handleEnter;
window.resizeInput = resizeInput;
window.toggleSidebar = toggleSidebar;
window.toggleTheme = toggleTheme;
window.toggleRecording = toggleRecording;
window.showFile = showFile;
window.startVoiceTyping = startVoiceTyping;
window.openChat = openChat;