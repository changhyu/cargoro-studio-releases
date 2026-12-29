(() => {
  const search = document.getElementById("search");
  const empty = document.getElementById("empty");
  const status = document.getElementById("results");
  if (!(search instanceof HTMLInputElement) || !empty || !status) return;

  const normalize = (/** @type {string} */ text) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
  const sections = document.querySelectorAll("#topics section");
  const entries = Array.from(document.querySelectorAll("details"), item => {
    item.open = false;
    return { item, text: normalize(item.textContent + " " + item.dataset.keywords) };
  });

  const filter = () => {
    const words = search.value.trim().split(/\s+/).map(normalize);
    let count = 0;
    for (const { item, text } of entries) {
      item.hidden = !words.every(word => text.includes(word));
      if (!item.hidden) count++;
    }
    for (const section of sections) {
      if (section instanceof HTMLElement) section.hidden = !section.querySelector("details:not([hidden])");
    }
    empty.hidden = count > 0;
    status.textContent = search.value.trim()
      ? (document.documentElement.lang === "en" ? `Results: ${count}` : `검색 결과 ${count}개`) : "";
  };

  const reveal = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!(target instanceof HTMLDetailsElement)) return;
    search.value = "";
    filter();
    target.open = true;
    target.scrollIntoView();
  };
  search.addEventListener("input", filter);
  window.addEventListener("hashchange", reveal);
  search.hidden = false;
  filter();
  reveal();
})();
