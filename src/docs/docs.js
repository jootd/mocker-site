const said = document.getElementById("said");

// Copy buttons, except on blocks that only show output.
for (const pre of document.querySelectorAll("main pre:not(.out, .diff)")) {
  const box = document.createElement("div");
  box.className = "code";
  pre.replaceWith(box);
  const button = document.createElement("button");
  button.className = "copy";
  button.type = "button";
  button.textContent = "Copy";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      button.textContent = said.textContent = "Copied";
      setTimeout(() => { button.textContent = "Copy"; said.textContent = ""; }, 2000);
    } catch {
      getSelection().selectAllChildren(pre);
      said.textContent = "Press Ctrl or Cmd and C to copy";
    }
  });
  box.append(pre, button);
}

// The docs used to be one page. Links to its sections lead to the new pages.
const moved = { what: "", "use-cases": "use-cases", install: "install", "first-mock": "first-mock", projects: "projects", rules: "response-rules", answers: "status-delay-headers", placeholders: "placeholders", cors: "cors", websockets: "websockets", log: "request-log", errors: "troubleshooting", openapi: "openapi", export: "export", ci: "ci", agents: "ai-agents", server: "server", accounts: "accounts", security: "security", settings: "settings", limits: "limits" };
const old = location.hash.slice(1);
if (document.querySelector("main.index") && moved[old]) location.replace(moved[old] + ".html");

// Keeps the current page in view in a long list of contents.
const here = document.querySelector(".side [aria-current]");
const list = document.querySelector(".side");
if (here && here.offsetTop > list.clientHeight - 40) list.scrollTop = here.offsetTop - list.clientHeight / 2;

// Search. The list of texts is loaded when it's first opened.
const search = document.querySelector(".search");
const input = search.querySelector("input");
const results = search.querySelector("ul");
const note = search.querySelector("p");
const find = document.querySelector(".find");
const mac = /Mac|iPhone|iPad/.test(navigator.platform);
let texts, on = 0;
find.hidden = false;
find.querySelector("kbd").textContent = mac ? "⌘K" : "Ctrl K";
find.setAttribute("aria-keyshortcuts", mac ? "Meta+K" : "Control+K");

async function openSearch() {
  if (search.open) return;
  search.showModal();
  input.select();
  try {
    texts ??= await (await fetch("search.json")).json();
    show();
  } catch {
    note.textContent = "The search couldn’t be loaded. Reload the page to try again.";
  }
}
function show() {
  if (!texts) return;
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = !words.length ? [] : texts.map((t) => {
    const title = `${t.heading ?? ""} ${t.page}`.toLowerCase(), text = t.text.toLowerCase();
    let score = 0;
    for (const w of words) {
      const points = (title.includes(w) ? (t.heading ? 6 : 8) : 0) + (text.includes(w) ? 1 + Math.min(text.split(w).length - 1, 5) / 5 : 0);
      if (!points) return { score: 0 };
      score += points;
    }
    return { t, score, at: Math.max(0, text.indexOf(words[0]) - 30) };
  }).filter((r) => r.score).sort((a, b) => b.score - a.score).slice(0, 12);
  results.replaceChildren(...found.map(({ t, at }) => {
    const li = document.createElement("li"), a = document.createElement("a"), span = document.createElement("span");
    a.href = t.url;
    span.textContent = (at ? "…" : "") + t.text.slice(at, at + 110);
    a.append(t.heading ? `${t.page}: ${t.heading}` : t.page, span);
    li.append(a);
    return li;
  }));
  note.textContent = words.length && !found.length ? `Nothing found for “${input.value.trim()}”.` : "";
  mark(0);
}
function mark(n) {
  const all = results.querySelectorAll("a");
  on = Math.max(0, Math.min(n, all.length - 1));
  all.forEach((a, i) => a.classList.toggle("on", i === on));
  all[on]?.scrollIntoView({ block: "nearest" });
}
find.addEventListener("click", openSearch);
input.addEventListener("input", show);
search.addEventListener("click", (e) => { if (e.target === search || e.target.closest("a")) search.close(); });
search.addEventListener("keydown", (e) => {
  if (e.target !== input) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); mark(on + (e.key === "ArrowDown" ? 1 : -1)); }
  if (e.key === "Enter") results.querySelectorAll("a")[on]?.click();
});
addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
});

// On phones the contents start closed, and close again after a choice.
const side = document.querySelector(".side");
const phone = matchMedia("(max-width: 860px)");
const fit = () => { side.open = !phone.matches; };
phone.addEventListener("change", fit);
side.addEventListener("click", (e) => { if (e.target.closest("a")) fit(); });
fit();
