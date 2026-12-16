(() => {
    const form = document.getElementById("chatSearchForm");
    const questionInput = document.getElementById("chatQuestion");
    const submitButton = document.getElementById("chatSearchButton");
    const chatPanel = document.getElementById("aiChatPanel");
    const messagesElement = document.getElementById("chatMessages");
    const statusElement = document.getElementById("chatStatus");
    const newChatButton = document.getElementById("newChatButton");

    if (!form || !questionInput || !chatPanel || !messagesElement) {
        return;
    }

    let conversation = [];

    function scrollToLatest() {
        messagesElement.scrollTop = messagesElement.scrollHeight;
    }

    function appendAnswerText(container, answer, citations) {
        const usableCitations = (citations || [])
            .filter((citation) => citation && Number.isInteger(citation.start)
                && Number.isInteger(citation.end) && citation.url)
            .sort((left, right) => left.start - right.start);

        let position = 0;
        usableCitations.forEach((citation) => {
            const start = Math.max(position, Math.min(answer.length, citation.start));
            const end = Math.max(start, Math.min(answer.length, citation.end));

            if (start > position) {
                container.appendChild(document.createTextNode(answer.slice(position, start)));
            }

            if (end > start) {
                const link = document.createElement("a");
                link.href = citation.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = answer.slice(start, end);
                link.title = citation.title || citation.url;
                container.appendChild(link);
                position = end;
            }
        });

        if (position < answer.length) {
            container.appendChild(document.createTextNode(answer.slice(position)));
        }
    }

    function addMessage(role, text, citations = []) {
        const message = document.createElement("article");
        message.className = `chat-message chat-message-${role}`;

        const content = document.createElement("p");
        if (role === "assistant") {
            appendAnswerText(content, text, citations);
        } else {
            content.textContent = text;
        }
        message.appendChild(content);

        if (role === "assistant" && citations.length > 0) {
            const uniqueSources = [...new Map(citations
                .filter((citation) => citation && citation.url)
                .map((citation) => [citation.url, citation])).values()];

            if (uniqueSources.length > 0) {
                const sources = document.createElement("div");
                sources.className = "chat-sources";

                const label = document.createElement("span");
                label.className = "chat-sources-label";
                label.textContent = "Sources";
                sources.appendChild(label);

                uniqueSources.forEach((source) => {
                    const link = document.createElement("a");
                    link.href = source.url;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = source.title || source.url;
                    sources.appendChild(link);
                });

                message.appendChild(sources);
            }
        }

        messagesElement.appendChild(message);
        scrollToLatest();
        return message;
    }

    function resetChat() {
        conversation = [];
        messagesElement.replaceChildren();
        statusElement.textContent = "";
        chatPanel.hidden = true;
        questionInput.value = "";
        questionInput.focus();
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const question = questionInput.value.trim();

        if (!question) {
            questionInput.focus();
            return;
        }

        chatPanel.hidden = false;
        addMessage("user", question);
        conversation.push({ role: "user", content: question });
        questionInput.value = "";
        questionInput.disabled = true;
        submitButton.disabled = true;
        newChatButton.disabled = true;
        statusElement.textContent = "Searching the web and writing an answer...";
        const loadingMessage = addMessage("assistant", "Thinking…");

        try {
            const response = await fetch("./api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: conversation.slice(-10) })
            });
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.error || "The assistant could not answer just now.");
            }

            loadingMessage.remove();
            addMessage("assistant", result.answer || "I couldn't find an answer.", result.citations || []);
            conversation.push({ role: "assistant", content: result.answer || "" });
            statusElement.textContent = "";
        } catch (error) {
            loadingMessage.remove();
            conversation.pop();
            addMessage("assistant", error.message || "Could not reach the assistant. Please try again.");
            statusElement.textContent = "";
        } finally {
            questionInput.disabled = false;
            submitButton.disabled = false;
            newChatButton.disabled = false;
            questionInput.focus();
            scrollToLatest();
        }
    });

    newChatButton.addEventListener("click", resetChat);
})();
