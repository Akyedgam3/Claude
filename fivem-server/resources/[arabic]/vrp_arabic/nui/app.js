// إشعارات عربية لـ vRP: تحويل رموز ألوان GTA (~r~ ~g~ ...) إلى ألوان HTML

const COLORS = {
  r: "#ff5252", g: "#5ee27a", b: "#5cb3ff", y: "#ffe14d", o: "#ffa53d",
  p: "#c58bff", q: "#ff7ac6", c: "#b8b8b8", m: "#8e8e8e", u: "#000000",
  l: "#000000", s: "#ffffff", w: "#ffffff"
};

const MAX_VISIBLE = 6;

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

// يحوّل نص إشعار GTA إلى HTML آمن
function formatText(text) {
  let html = "";
  let open = 0;
  let bold = false;

  escapeHtml(String(text)).split(/(~[a-zA-Z]~)/).forEach((part) => {
    const match = /^~([a-zA-Z])~$/.exec(part);
    if (!match) { html += part; return; }

    const code = match[1].toLowerCase();
    if (code === "n") {
      html += "<br>";
    } else if (code === "h") {
      html += bold ? "</b>" : "<b>";
      bold = !bold;
    } else if (COLORS[code]) {
      html += `<span style="color:${COLORS[code]}">`;
      open++;
    }
  });

  if (bold) html += "</b>";
  return html + "</span>".repeat(open);
}

function notify(data) {
  const container = document.getElementById("notifications");
  const el = document.createElement("div");
  el.className = "notification";

  let html = "";
  if (data.title) html += `<div class="title">${formatText(data.title)}</div>`;
  if (data.subtitle) html += `<div class="subtitle">${formatText(data.subtitle)}</div>`;
  html += `<div class="text">${formatText(data.text || "")}</div>`;
  el.innerHTML = html;

  container.appendChild(el);
  while (container.children.length > MAX_VISIBLE) container.removeChild(container.firstChild);

  const length = String(data.text || "").length;
  const duration = data.duration || Math.min(12000, 4000 + length * 45);
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 450);
  }, duration);
}

window.addEventListener("message", (event) => {
  const msg = event.data || {};
  if (msg.act === "notify" && msg.data) notify(msg.data);
});
