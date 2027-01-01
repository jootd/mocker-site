// Makes the documentation pages in dist/docs from docs-src. No dependencies.
// {{example NAME}} in a page shows src/docs/examples/NAME.json with a download link.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://jootd.github.io/mocker-site/";
const nav = [
  ["Start", [
    ["index", "What Mocker is", "What Mocker does, and the four words to know."],
    ["use-cases", "What to use it for", "When a mock API server helps, and when it’s the wrong tool."],
    ["install", "Install", "Install Mocker on macOS, Linux, Windows or with Docker."],
    ["first-mock", "Your first mock", "Create a mock API endpoint and call it, in five steps."],
  ]],
  ["Learn by doing", [
    ["tutorial", "Tutorial: a whole app", "Build the backend of a food delivery app out of mocks: login, orders, a declined card and live tracking."],
    ["examples", "Ready-made examples", "Mocks to copy: login, declined card, validation errors, pages, rate limits, live prices, chat and a lost connection."],
  ]],
  ["Build mocks", [
    ["projects", "Projects and endpoints", "How addresses, paths with changing parts and methods work."],
    ["response-rules", "Response rules", "Answer differently depending on the query, headers, path or body."],
    ["status-delay-headers", "Status, delay and headers", "Mock errors, slow networks and rate limits."],
    ["placeholders", "Placeholders", "Use values from the request, random ids and the time in a mock’s answer."],
    ["cors", "Browser apps and CORS", "Let a web app on another address call your mocks."],
  ]],
  ["Live connections", [
    ["websockets", "WebSockets", "Mock a WebSocket server: rules, delays, sending by hand and a log of both sides."],
    ["import-websockets", "Start from a real service", "Turn a browser recording or an AsyncAPI file into WebSocket mocks."],
  ]],
  ["See what happens", [
    ["request-log", "Request log", "See every call, which rules were checked and why they failed."],
    ["troubleshooting", "When a call fails", "What Mocker’s errors mean, and other common problems."],
  ]],
  ["Work with files and tools", [
    ["openapi", "OpenAPI import", "Get a working mock of every operation in an OpenAPI or Swagger file."],
    ["export", "Export and git", "Keep mocks next to your code, and load them back."],
    ["ci", "Automated tests and CI", "Run tests against mocks, without the real service."],
    ["ai-agents", "AI agents", "Let Claude Code and other MCP clients create mocks and read the log."],
  ]],
  ["Run it for a team", [
    ["server", "On a server", "Run Mocker with Docker and HTTPS, or behind nginx."],
    ["accounts", "Accounts and tokens", "Invite people, and give scripts access."],
    ["security", "Security", "What is public, what is logged, and what to watch out for."],
  ]],
  ["Look things up", [
    ["settings", "Settings", "All flags and variables, and where the data is."],
    ["limits", "Limits", "Sizes, counts and times."],
  ]],
];
const pages = nav.flatMap(([, list]) => list);
const file = (slug) => (slug === "index" ? "./" : `${slug}.html`);
const url = (slug) => SITE + "docs/" + (slug === "index" ? "" : `${slug}.html`);
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const index = [];

pages.forEach(([slug, title, about], i) => {
  const ids = new Set();
  const body = readFileSync(`docs-src/${slug}.html`, "utf8")
    .replace(/\{\{example ([a-z-]+)\}\}/g, (_, name) => {
      const text = readFileSync(`src/docs/examples/${name}.json`, "utf8").trim();
      return `<p><a href="examples/${name}.json" download>Download ${name}.json</a></p>\n<details class="file"><summary>Show the file</summary>\n<pre>${escape(text)}</pre>\n</details>`;
    })
    .replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
      let id = plain(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      while (ids.has(id)) id += "-2";
      ids.add(id);
      return `<h2 id="${id}">${text}</h2>`;
    });
  // For the search: the text before the first heading, then one entry per heading.
  const [intro, ...parts] = body.replace(/<h1>.*?<\/h1>/, "").split(/<h2 id="/);
  index.push({ page: title, url: file(slug), text: plain(intro) });
  for (const part of parts) {
    const [, id, heading, text] = part.match(/^([^"]+)">(.*?)<\/h2>([\s\S]*)$/);
    index.push({ page: title, heading: plain(heading), url: `${slug === "index" ? "./" : file(slug)}#${id}`, text: plain(text) });
  }
  const side = nav.map(([group, list]) => `    <p>${group}</p>\n` + list.map(([s, t]) => `    <a href="${file(s)}"${s === slug ? ' aria-current="page"' : ""}>${t}</a>`).join("\n")).join("\n");
  const link = (p, rel, text) => (p ? `<a rel="${rel}" href="${file(p[0])}"><span>${text}</span>${p[1]}</a>` : "<span></span>");
  const name = slug === "index" ? "Mocker documentation" : `${title} · Mocker docs`;
  writeFileSync(`dist/docs/${slug}.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${about}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#161513">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${about}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url(slug)}">
<meta property="og:image" content="${SITE}og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url(slug)}">
<link rel="icon" type="image/svg+xml" href="../icon.svg">
<link rel="stylesheet" href="docs.css">
<script src="docs.js" defer></script>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="top">
  <a class="brand" href="./"><img src="../icon.svg" width="26" height="26" alt="">Mocker <span>docs</span></a>
  <button class="find" type="button" hidden>Search <kbd></kbd></button>
  <a href="../">Website</a>
  <a href="https://github.com/jootd/mocker">GitHub</a>
</header>

<div class="layout">
<details class="side" open>
  <summary>Contents</summary>
  <nav aria-label="Contents">
${side}
  </nav>
</details>

<main id="content" class="${slug}">
${body.trim()}
<nav class="turn" aria-label="Next and previous page">${link(pages[i - 1], "prev", "Previous")}${link(pages[i + 1], "next", "Next")}</nav>
<p class="report">Something missing or wrong here? <a href="https://github.com/jootd/mocker/issues">Report it on GitHub</a>.</p>
</main>
</div>

<dialog class="search" aria-label="Search the docs">
  <input type="text" enterkeyhint="search" placeholder="Search the docs" aria-label="Search the docs" autocomplete="off" spellcheck="false">
  <ul></ul>
  <p role="status"></p>
</dialog>
<div id="said" role="status" class="hidden"></div>
</body>
</html>
`);
});
writeFileSync("dist/docs/search.json", JSON.stringify(index));
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE, ...pages.map(([s]) => url(s))].map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`${pages.length} pages, ${index.length} search entries`);
