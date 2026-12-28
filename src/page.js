const $ = (id) => document.getElementById(id);

for (const button of document.querySelectorAll(".copy")) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    const command = $(button.dataset.copies);
    try {
      await navigator.clipboard.writeText(command.textContent);
      button.textContent = $("said").textContent = "Copied";
      setTimeout(() => { button.textContent = "Copy"; $("said").textContent = ""; }, 2000);
    } catch {
      getSelection().selectAllChildren(command);
      $("said").textContent = "Press Ctrl or Cmd and C to copy";
    }
  });
}
