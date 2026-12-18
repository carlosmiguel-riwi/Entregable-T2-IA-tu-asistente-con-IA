const chatForm = document.querySelector("#chat-form");
const messageInput = document.querySelector("#message-input");
const chatHistory = document.querySelector("#chat-history");
const toneSelect = document.querySelector("#tone-select");
const themeSelect = document.querySelector("#theme-select");
const userForm = document.querySelector("#user-form");
const userNameInput = document.querySelector("#user-name");
const sessionLabel = document.querySelector("#session-label");
const transparencyDialog = document.querySelector("#transparency-dialog");

let currentUser = sessionStorage.getItem("brujula-user") || "Invitado";
let sessionId = sessionStorage.getItem("brujula-session");

if (!sessionId) {
  sessionId = `sesion-${Date.now()}`;
  sessionStorage.setItem("brujula-session", sessionId);
}

function updateSessionLabel() {
  sessionLabel.textContent = `Sesión local: ${currentUser} · ${sessionId}`;
}

function addMessage(text, sender, source = null) {
  const article = document.createElement("article");
  article.className = "flex items-start gap-3";

  const avatar = document.createElement("span");
  avatar.className = sender === "user"
    ? "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-200 font-bold text-slate-700"
    : "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-100 font-bold text-brand";
  avatar.textContent = sender === "user" ? currentUser.slice(0, 1).toUpperCase() : "B";
  avatar.setAttribute("aria-hidden", "true");

  const bubble = document.createElement("div");
  bubble.className = sender === "user"
    ? "bubble-user ml-auto max-w-2xl rounded-2xl rounded-tr-md bg-indigo-600 px-4 py-3 text-sm leading-6 text-white"
    : "bubble-assistant max-w-2xl rounded-2xl rounded-tl-md bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-700";

  const message = document.createElement("p");
  message.textContent = text;
  bubble.append(message);

  if (sender === "assistant") {
    const status = document.createElement("p");
    if (source) {
      status.textContent = `Fuente para revisar: ${source}`;
    } else {
      status.textContent = "Borrador · sin fuente · no tratar como hecho";
    }
    status.className = "mt-2 text-xs font-semibold text-slate-500";
    bubble.append(status);
  }

  if (sender === "user") {
    article.classList.add("justify-end");
    article.append(bubble, avatar);
  } else {
    article.append(avatar, bubble);
  }

  chatHistory.append(article);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

function makeDemoReply(message, tone) {
  let opening = "Gracias por compartirlo. ";

  if (tone === "formal") {
    opening = "Gracias por su mensaje. ";
  } else if (tone === "breve") {
    opening = "Recibido. ";
  }

  if (message.trim().length === 0) {
    return "Escribe una pregunta o idea para probar la interfaz.";
  }

  return `${opening}Esta es una respuesta de demostración: todavía no hay un modelo de IA conectado y no consulté fuentes. Si necesitas un dato, busca una fuente confiable y compártela para revisarla.`;
}

function showAssistantNotice(message) {
  const source = null;
  const reply = makeDemoReply(message, toneSelect.value);

  if (source) {
    addMessage(reply, "assistant", source);
  } else {
    addMessage(reply, "assistant");
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = messageInput.value.trim();

  if (message.length > 0) {
    addMessage(message, "user");
    showAssistantNotice(message);
    messageInput.value = "";
    messageInput.focus();
  }
});

userForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const requestedName = userNameInput.value.trim();

  if (requestedName.length > 0) {
    currentUser = requestedName.slice(0, 40);
    sessionStorage.setItem("brujula-user", currentUser);
    updateSessionLabel();
  } else {
    currentUser = "Invitado";
    sessionStorage.removeItem("brujula-user");
    updateSessionLabel();
  }
});

themeSelect.addEventListener("change", () => {
  if (themeSelect.value === "oscuro") {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }
});

document.querySelector("#transparency-open").addEventListener("click", () => {
  transparencyDialog.showModal();
});

document.querySelector("#transparency-close").addEventListener("click", () => {
  transparencyDialog.close();
});

document.querySelector("#transparency-done").addEventListener("click", () => {
  transparencyDialog.close();
});

updateSessionLabel();
