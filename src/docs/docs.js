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

// Marks the section being read.
const links = new Map([...document.querySelectorAll(".side a")].map((a) => [a.hash.slice(1), a]));
const sections = [...document.querySelectorAll("main section")];
let current;
function mark() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const now = atEnd ? sections.at(-1) : sections.findLast((s) => s.getBoundingClientRect().top <= 120) ?? sections[0];
  if (now === current) return;
  if (current) links.get(current.id).removeAttribute("aria-current");
  current = now;
  links.get(now.id).setAttribute("aria-current", "true");
}
addEventListener("scroll", mark, { passive: true });
addEventListener("resize", mark);
mark();

// On phones the contents start closed, and close again after a choice.
const side = document.querySelector(".side");
const phone = matchMedia("(max-width: 860px)");
const fit = () => { side.open = !phone.matches; };
phone.addEventListener("change", fit);
side.addEventListener("click", (e) => { if (e.target.closest("a")) fit(); });
fit();
