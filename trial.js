(() => {
  const channels = new Set([
    "audit_share", "geeknews", "hackernews", "reddit", "producthunt", "x", "github", "glama", "awesome-mcp-servers",
    "pulsemcp", "mcp-registry"
  ]);
  const sources = new URLSearchParams(location.search).getAll("utm_source");
  if (sources.length !== 1 || !channels.has(sources[0])) return;
  for (const link of document.querySelectorAll("#trial-link, header a[lang]")) {
    const url = new URL(link.href);
    url.searchParams.set("utm_source", sources[0]);
    link.href = url.href;
  }
})();
