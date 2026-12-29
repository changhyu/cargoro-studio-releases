"""Check actual metadata in both document heads, including negative controls."""
from html.parser import HTMLParser
from pathlib import Path


class Policy(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.head = False
        self.policies: list[str | None] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "head":
            self.head = True
        if self.head and tag == "meta":
            fields = dict(attrs)
            if fields.get("name") == "referrer":
                if len(fields) != len(attrs):
                    raise ValueError("duplicate attribute")
                self.policies.append(fields.get("content"))

    def handle_endtag(self, tag: str) -> None:
        if tag == "head":
            self.head = False


def valid(html: str) -> bool:
    parser = Policy()
    parser.feed(html)
    parser.close()
    return parser.policies == ["no-referrer"]


for path in ("index.html", "en/index.html"):
    text = Path(path).read_text(encoding="utf-8")
    if not valid(text):
        raise AssertionError(path)
    meta = '<meta name="referrer" content="no-referrer">'
    for fake in (f"<!--{meta}-->", meta.replace("referrer\"", "description\"", 1),
                 meta.replace("no-referrer", "origin"), meta + meta):
        if valid(text.replace(meta, fake)):
            raise AssertionError("invalid policy accepted")
