// ==============================
// DOM READY
// ==============================

document.addEventListener("DOMContentLoaded", () => {

    // ==============================
    // GLOBAL STATE
    // ==============================

    let mode = "career";

    const chatbox = document.getElementById("chatbox");
    const inputField = document.getElementById("userInput");
    const loadingIndicator = document.getElementById("loading");
    const modeButtons = document.querySelectorAll(".mode-buttons button");

    // ==============================
    // INITIAL LOAD
    // ==============================

    document.body.classList.add("theme-career");
    modeButtons[0]?.classList.add("active-mode");

    loadChatFromStorage();
    updateRoadmap(mode);

    // ==============================
    // MODE SWITCH
    // ==============================

    window.setMode = function (selectedMode, element) {

        mode = selectedMode;

        modeButtons.forEach(btn => {
            btn.classList.remove("active-mode");
        });

        element.classList.add("active-mode");

        document.body.classList.remove(
            "theme-career",
            "theme-resume",
            "theme-interview"
        );

        document.body.classList.add("theme-" + selectedMode);

        updateRoadmap(mode);
    };

    // ==============================
    // SEND MESSAGE
    // ==============================

    window.sendMessage = async function () {

        const message = inputField.value.trim();
        if (!message) return;

        addMessage(message, "user");
        inputField.value = "";

        showTyping();

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: message, mode: mode })
            });

            const data = await response.json();

            hideTyping();

           if (data.reply && !data.reply.includes("Error code")) {
                addMessage(data.reply, "ai");
            } else {
                addMessage("⚠️ AI service temporarily unavailable. Please try again later.", "ai");
            }

        } catch (error) {
            hideTyping();
            addMessage("⚠️ Server error. Please try again.", "ai");
        }
    };

    // ==============================
    // ENTER KEY
    // ==============================

    inputField.addEventListener("keypress", function (event) {
        if (event.key === "Enter") {
            sendMessage();
        }
    });

    // ==============================
    // MESSAGE SYSTEM
    // ==============================

    function addMessage(content, sender) {

        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", sender);

        messageDiv.innerHTML = `
            ${content}
            <div style="font-size:10px;opacity:0.6;text-align:right;margin-top:5px;">
                ${getTime()}
            </div>
        `;

        chatbox.appendChild(messageDiv);
        scrollToBottom();
        saveChatToStorage();
    }

    function getTime() {
        const now = new Date();
        return now.getHours().toString().padStart(2, "0") + ":" +
               now.getMinutes().toString().padStart(2, "0");
    }

    // ==============================
    // TYPING
    // ==============================

    function showTyping() {
        loadingIndicator.style.display = "block";
    }

    function hideTyping() {
        loadingIndicator.style.display = "none";
    }

    // ==============================
    // SCROLL
    // ==============================

    function scrollToBottom() {
        chatbox.scrollTop = chatbox.scrollHeight;
    }

    // ==============================
    // STORAGE
    // ==============================

    function saveChatToStorage() {
        localStorage.setItem("chatHistory", chatbox.innerHTML);
    }

    function loadChatFromStorage() {
        const saved = localStorage.getItem("chatHistory");
        if (saved) {
            chatbox.innerHTML = saved;
            scrollToBottom();
        }
    }

    // ==============================
    // CLEAR CHAT
    // ==============================

    window.clearChat = function () {
        chatbox.innerHTML = "";
        localStorage.removeItem("chatHistory");
    };

    // ==============================
    // ROADMAP
    // ==============================

    function updateRoadmap(currentMode) {

    const roadmapData = {
        career: [
            "Understand career goals",
            "Research industry trends",
            "Build foundational skills",
            "Create portfolio",
            "Apply for internships"
        ],
        resume: [
            "Highlight achievements",
            "Use action verbs",
            "Quantify impact",
            "Optimize for ATS",
            "Tailor for job role"
        ],
        interview: [
            "Practice behavioral questions",
            "Prepare technical answers",
            "Study company background",
            "Mock interviews",
            "Review weak areas"
        ]
    };

    const list = document.getElementById("roadmapList");
    list.innerHTML = "";

    roadmapData[currentMode].forEach(step => {
        const li = document.createElement("li");
        li.textContent = step;
        list.appendChild(li);
    });

    // 🔥 MOVE SCORE LOGIC INSIDE FUNCTION
    const scores = {
        career: 75,
        resume: 65,
        interview: 80
    };

    const scoreValue = scores[currentMode];

    document.getElementById("scoreFill").style.width = scoreValue + "%";
    document.getElementById("scoreText").innerText = scoreValue + "%";
    const insights = {
    career: "Focus on building real-world projects and networking. Start preparing for internships immediately.",
    resume: "Your resume should show measurable impact. Use numbers and strong action verbs.",
    interview: "Practice storytelling using STAR method. Communication matters as much as technical skills."
};

document.getElementById("insightBox").innerText = insights[currentMode];
}
    // ==============================
    // SUGGESTIONS
    // ==============================

    window.useSuggestion = function (text) {
        inputField.value = text;
        sendMessage();
    };

});
