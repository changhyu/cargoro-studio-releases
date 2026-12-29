(() => {
  const video = document.getElementById("demo");
  const play = document.getElementById("play");
  const copy = document.getElementById("copy");
  const commands = document.getElementById("commands");

  function showControls() {
    video.controls = true;
    if (document.activeElement === play) video.focus();
    play.hidden = true;
  }

  play.addEventListener("click", async () => {
    showControls();
    try {
      await video.play();
    } catch (error) {
      // Native controls stay available for a manual retry.
      console.warn("Demo playback unavailable", error.name);
    }
  });
  video.addEventListener("play", showControls, {once: true});
  video.controls = false;
  play.hidden = false;

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(commands.textContent);
      copy.textContent = copy.dataset.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(commands);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = copy.dataset.selected;
    }
  });
  copy.hidden = false;
})();
