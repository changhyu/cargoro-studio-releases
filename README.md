# Cargoro Studio

Coding agents read code, but they often miss what happens when it runs. Cargoro Studio gives Claude Code, Codex and other MCP clients local tools to search your project, open the running page, and find the request that failed.

[Watch the 30-second demo](https://changhyu.github.io/cargoro-studio-releases/studio-demo-30s-en.mp4) · [한국어](https://changhyu.github.io/cargoro-studio-releases/)

## Installation

Download [Cargoro Studio for macOS](https://github.com/changhyu/cargoro-studio-releases/releases/download/v0.4.0/Cargoro-Studio-0.4.0-arm64.dmg) (Apple Silicon, macOS 13 or later), open the DMG and drag the app to Applications. The app is signed and notarized by Apple.

On Windows and Linux, install the CLI package from the [release page](https://github.com/changhyu/cargoro-studio-releases/releases/tag/v0.4.0). It needs Git and uv.

Want Pro or Team? [Get a free notification when they open](https://github.com/changhyu/cargoro-studio-releases/issues/new?template=pro-trial-en.yml&utm_source=github).

For the demo commands on macOS, run `export PATH="/Applications/Cargoro Studio.app/Contents/Resources/runtime/bin:$PATH"` in your terminal first.

## Connect over stdio after installation

On macOS, open Cargoro Studio and add your project. For clients with a JSON MCP configuration, merge this entry into your settings and restart the client.

```json
{
  "mcpServers": {
    "cargoro-studio-mcp": {
      "command": "/Applications/Cargoro Studio.app/Contents/Resources/runtime/python/bin/python3",
      "args": ["-P", "-c", "from cargoro_studio.mcp.server import main; main()"],
      "env": {
        "PYTHONPATH": "/Applications/Cargoro Studio.app/Contents/Resources/runtime/site-packages"
      }
    }
  }
}
```

## Free tools

The Free plan includes 55 of 84 tools. Start with `studio_rag_search` to find the code, `studio_webview_goto` to open the page, `studio_webview_snapshot` to see what it shows and `studio_webview_events` to inspect failed requests. Free also includes terminal sessions, worktree diffs, GitHub checks and MCP discovery.

The application and server source code are private.

<!-- Glama: insert the verified listing backlink or badge here after acceptance. -->
