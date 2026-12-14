# Sunlit Vale & Starlight Drift

Live day/night liquid glass theme for Antigravity. Injected at runtime via CDP (`DevToolsActivePort`) — doesn't touch `app.asar`.

![Launch Splash](docs/screenshots/splash.png)

## Screenshots

| Day | Sunset |
| :---: | :---: |
| ![Day](docs/screenshots/day.png) | ![Sunset](docs/screenshots/sunset.png) |

| Night | Dawn |
| :---: | :---: |
| ![Night](docs/screenshots/night.png) | ![Dawn](docs/screenshots/dawn.png) |

## What's inside

- 20-minute cycle that runs automatically (`10m` day → `1m30s` sunset → `7m` night → `1m30s` dawn), saved in `localStorage`.
- Moving sun & moon arcs behind layered hills, drifting clouds, wind gusts, petals, birds, windmill, cottage with glowing windows, tulips, stars, aurora, shooting stars, and fireflies.
- Antigravity logo color-fill splash screen on launch.
- Standalone 4-level Effort slider (`Low` → `Extra High` with lightning).
- Small Psyduck pet walking on top of the composer bar (click for 3 reactions: scream, panic, curious).
- Two buttons above `Settings` to switch time manually or freeze the cycle.

## Setup (Windows)

Requires **Node.js 20+** (no npm packages needed).

```bash
git clone https://github.com/ralms-vn/antigravity-sunlit-starlight-theme.git
cd antigravity-sunlit-starlight-theme
npm start
```

Other scripts:

```bash
npm run splash   # apply and replay the launch splash
npm run remove   # remove theme from the running window
```

To auto-apply whenever Antigravity opens:

```powershell
powershell -ExecutionPolicy Bypass -File .\install-autostart.ps1
```

## Uninstall

Run `npm run remove`, stop the background `node.exe` watcher, and delete:

```text
%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Antigravity-Sunlit-Starlight.vbs
```

## License

MIT — see [LICENSE](LICENSE).

Psyduck sprites belong to The Pokémon Company / Nintendo and are included for personal fan-art customization.
