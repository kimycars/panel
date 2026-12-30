# Panel

English · [Español](README.es.md)

Turn an iPad, a tablet or an old phone into a control panel for your PC. It shows your AI agents' sessions (Claude Code, Codex or another one) and which one is waiting for you, what is playing, the volume, CPU, GPU, RAM and ping, a row of shortcuts and a big card you choose: how long your agents have worked, a task list or a stopwatch. It comes with twelve designs in three styles (Cars, Calm and Tech): you pick a style when you start and swipe sideways to move between its designs.

Everything runs on your computer: a small Node server with no dependencies serves a page that the tablet opens over your home wifi. Your data stays at home: the page only downloads fonts and icons from the internet.

It is made to be changed. Open the folder with Claude Code (or any agent) and ask it for a new design, a shortcut or another stat. `CLAUDE.md` explains to the agent how it is built.

## What you need

- Windows 10 or 11, or Linux. On Linux the installer also installs what music, volume and keys need (`playerctl`, `pactl`, `xdotool`, `ydotool`) with your package manager; it asks for your password once. Mac: beta, untested; when it installs, it sends one anonymous report (Mac model, macOS version, which tools exist and which panel commands work, nothing personal) so the Mac version can be finished. See what it sends with `node diagnostico-mac.js`; skip it with `PANEL_SIN_INFORME=1`.
- GPU meter: any brand. NVIDIA gives the most detail; on AMD and Intel it shows use and video memory.
- Node.js 18 or newer.
- An NVIDIA graphics card for the GPU gauge (`nvidia-smi`). Without one, that gauge shows no data.
- The CPU temperature needs LibreHardwareMonitor running as administrator (`lhm-arranque.ps1` sets it up). It is optional.

## Getting started

1. Double-click `Instalar.cmd`. It copies the panel to `%LOCALAPPDATA%\Panel`, downloads Node.js if you don't have it, connects your agents, sets it to start with Windows and opens a page with a QR code. To remove it, run `Desinstalar.cmd` in that folder. Without installing: `node server.js` prints the address with the access code.
2. On the tablet, on the same wifi, scan the QR code or open the full address in the browser. On an iPad or iPhone, in Safari: Share, Add to Home Screen. On Android, press and hold a shortcut, tap Customize and choose Download the app, then Open in the app: it shows the panel full screen and keeps the screen on (the app is `public/panel.apk`, built from `android/` with `android/construir.sh`).
   On Linux: `curl -fsSL https://www.kimycars.com/panel/instalar.sh | sh`. It installs to `~/.local/share/panel`, downloads Node.js if needed and starts with your desktop session. To remove it: `sh ~/.local/share/panel/desinstalar.sh`.
3. The first time, Windows asks about the firewall: allow it on private networks.

The access code lives in `token.txt`. Don't share it: anyone who has it can press your shortcuts.

## Customize

The first time you open the panel it asks for a style, what goes in the big card and which agents you use. Also the language: English, Spanish or automatic (each screen uses its browser's language). To change it later, press and hold any shortcut and tap Customize. It is saved on the PC, so all your screens look the same.

## Agents

The installer connects Claude Code and, if you have it installed, Codex. Uninstalling undoes it. You can also connect or disconnect them from Customize.

- **Claude Code**: hooks in `~/.claude/settings.json` that call `hook.js` (`UserPromptSubmit` and `PostToolUse` with `working`, `Notification` with `waiting`, `Stop` with `done` and `SessionEnd` with `end`).
- **Codex**: the same in `~/.codex/hooks.json`, with `PermissionRequest` as waiting. Codex does not run a new hook until you approve it: open Codex and approve them in `/hooks`.
- **Another agent**: if your agent can run a command on each event, make it call `node hook.js <working|waiting|done|end> <name>` and pass a JSON on stdin with at least `session_id` (and, if you want, `cwd` and `prompt`). That is enough to show it on the panel and count its time.

The time adds up what each session works, in the terminal or in the desktop app. Sessions running in parallel each add their own.

## Shortcuts

Press and hold any shortcut to edit them: name, icon (any name from phosphoricons.com), what it opens (a website, a folder or a program) or which keys it presses. Commands with arguments can only be written by hand in `config.json`, so nobody can add them from the tablet.

`config.json` is yours and git does not track it. It is created from `config.ejemplo.json` the first time.

## Credits

- Track outlines: [julesr0y/f1-circuits-svg](https://github.com/julesr0y/f1-circuits-svg), CC BY 4.0, © Jules Roy, OpenStreetMap data.
- Icons: [Phosphor Icons](https://phosphoricons.com), MIT.
- The background and car images were generated with Gemini.

## License

MIT. See [LICENSE](LICENSE).
