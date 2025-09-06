const serverURL = "http://localhost:8787";
const socket = io(serverURL, { transports: ["websocket"] });

let conversationId = localStorage.getItem("conversationId") || null;
const chatEl = document.getElementById("chat");
const composer = document.getElementById("composer");
const input = document.getElementById("msg");
const statusEl = document.getElementById("status");
const btnNew = document.getElementById("new-conv");
const btnTakeover = document.getElementById("takeover");

// Join (or create) a conversation
socket.emit("join", conversationId);

socket.on("joined", ({ conversationId: id, messages }) => {
  conversationId = id;
  localStorage.setItem("conversationId", id);
  chatEl.innerHTML = "";
  for (const m of messages) addBubble(m.role, m.content);
  scrollBottom();
});

composer.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addBubble("user", text);
  scrollBottom();
  socket.emit("user_message", { conversationId, text });
  input.value = "";
});

socket.on("assistant_message_start", () => {
  statusEl.textContent = "Assistant is typing…";
  addBubble("assistant", ""); // placeholder
});

socket.on("assistant_message_delta", (delta) => {
  const last = chatEl.lastElementChild;
  if (last && last.classList.contains("assistant")) {
    last.textContent += delta;
    scrollBottom();
  }
});

socket.on("assistant_message_end", () => {
  statusEl.textContent = "";
});

// Utility UI
function addBubble(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  div.textContent = text;
  chatEl.appendChild(div);
}
function scrollBottom() { chatEl.scrollTop = chatEl.scrollHeight; }

// New conversation
btnNew.onclick = () => {
  localStorage.removeItem("conversationId");
  conversationId = null;
  socket.emit("join", undefined);
};

// Toggle human takeover
btnTakeover.onclick = async () => {
  const active = confirm("Turn ON human takeover for this chat? Click Cancel to turn OFF.");
  const res = await fetch(`${serverURL}/agent/takeover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, active })
  });
  if (!res.ok) alert("Failed to toggle.");
  else alert("Updated.");
};
