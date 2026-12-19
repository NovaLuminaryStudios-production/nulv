const $ = (id) => document.getElementById(id);
const input = $("messageInput");
const messages = $("messages");
const welcome = $("welcome");
const historyEl = $("history");
let conversations = JSON.parse(localStorage.getItem("nulv_conversations") || "[]");
let activeId = null;
let mode = "chat";

function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1900);
}
function save() { localStorage.setItem("nulv_conversations", JSON.stringify(conversations)); renderHistory(); }
function current() {
  let c = conversations.find(x => x.id === activeId);
  if (!c) { c = {id: String(Date.now()), title: "New conversation", messages: []}; conversations.unshift(c); activeId = c.id; }
  return c;
}
function renderHistory() {
  historyEl.innerHTML = "";
  if (!conversations.length) { historyEl.innerHTML = '<div class="history-empty">Your conversations will appear here.</div>'; return; }
  conversations.slice(0,20).forEach(c => {
    const b = document.createElement("button"); b.className = "history-item"; b.textContent = c.title;
    b.onclick = () => loadConversation(c.id); historyEl.appendChild(b);
  });
}
function addMessage(role, text) {
  welcome.style.display = "none";
  const row = document.createElement("div"); row.className = `message ${role}`;
  if (role === "assistant") {
    const avatar = document.createElement("div"); avatar.className = "message-avatar"; avatar.textContent = "N"; row.appendChild(avatar);
  }
  const body = document.createElement("div"); body.className = "message-content"; body.textContent = text;
  row.appendChild(body); messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
  return row;
}
function loadConversation(id) {
  activeId = id; messages.innerHTML = ""; welcome.style.display = "none";
  const c = conversations.find(x => x.id === id);
  if (!c || !c.messages.length) { welcome.style.display = ""; return; }
  c.messages.forEach(m => addMessage(m.role, m.text));
  if (window.innerWidth <= 720) $("sidebar").classList.remove("open");
}
function setMode(next) {
  mode = next;
  const names = {chat:"Chat",build:"Build with NULV",code:"Code assistant"};
  $("modeName").textContent = names[mode];
  $("composerHint").textContent = mode === "build" ? "Describe what you want to build" : mode === "code" ? "Paste code or describe a coding task" : "Ask anything or start building";
  document.querySelectorAll(".side-link").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
}
function send() {
  const text = input.value.trim(); if (!text) return;
  const c = current();
  c.messages.push({role:"user",text});
  if (c.title === "New conversation") c.title = text.slice(0,36) + (text.length > 36 ? "…" : "");
  addMessage("user", text);
  input.value = ""; input.style.height = "auto";
  const reply = "I'm ready to work on that with you. My chat interface is set up, but my AI brain hasn't been connected yet. Once we connect the model securely, I'll be able to reason through your request and generate real answers and code.\n\nYour message is saved in this conversation.";
  c.messages.push({role:"assistant",text:reply});
  addMessage("assistant", reply);
  save();
}
$("sendButton").addEventListener("click", send);
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight,170) + "px"; });
$("newChat").onclick = () => { activeId = null; messages.innerHTML = ""; welcome.style.display = ""; input.focus(); if(innerWidth<=720)$("sidebar").classList.remove("open"); };
document.querySelectorAll(".side-link").forEach(b => b.onclick = () => setMode(b.dataset.mode));
document.querySelectorAll(".suggestion").forEach(b => b.onclick = () => { input.value = b.dataset.prompt; input.focus(); input.dispatchEvent(new Event("input")); });
$("openSidebar").onclick = () => $("sidebar").classList.add("open");
$("closeSidebar").onclick = () => $("sidebar").classList.remove("open");
$("attachButton").onclick = () => toast("File attachments are coming in a later build.");
$("settingsButton").onclick = () => toast("Settings are coming in a later build.");
renderHistory();
