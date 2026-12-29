# Howrah Rush

[Play Howrah Rush](https://howrah-rush.velvetgoldfish256.chatgpt.site)

An endless runner set at Howrah Station. Switch between three tracks, dodge local trains and follow coin trails past bilingual platform signs and the Howrah Bridge skyline. The longer you run, the faster the game gets.

![Howrah Rush artwork showing the runner, Howrah Station and a suburban train](art/cover.png)

## Play

Collect 20 coins to charge a shield. It protects you from one collision. Your best distance and total coins are saved in your browser when local storage is available.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Switch lanes | Left and right arrows or A and D | Swipe left or right |
| Jump a low barrier | Up arrow, W or Space | Swipe up or tap |
| Slide under a raised barrier | Down arrow or S | Swipe down |
| Pause or resume | P | Use the pause or resume button |
| Toggle sound | M | Tap the speaker |

## Run locally

Open `index.html` in a modern browser. Keep the `art` folder beside it. There is no build step or package installation.

To run a local web server on Windows with Python installed, open PowerShell in the project folder and run

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). Press Ctrl+C in the terminal to stop the server.

## Code guide

| File | Responsibility |
| --- | --- |
| `index.html` | Menus, score display, controls and game canvas |
| `style.css` | Responsive layout, typography and menu animations |
| `game.js` | Input, movement, obstacle generation, collisions, scoring and Web Audio effects |
| `scene.js` | Perspective projection, platforms, trains, barriers and coins |
| `runner.js` | Joint animation for the runner's stride, jump and slide |
| `art/` | Cover art, skyline, icons, fonts and font license notices |
| `tests/gameplay.cjs` | Headless tests for controls, scoring and route clearance |

## Tests

With Node.js 18 or newer, run

```sh
node tests/gameplay.cjs
```

The test simulates inputs and collisions, verifies that a shield absorbs one hit and checks 25 runs of 2,500 metres each with the shield disabled. It uses a simulated browser environment. Check graphics, sound and touch feel in a browser.

## Hosting

The repository root is ready for static hosting. Keep all file paths and their capitalization intact. The live demo above is hosted separately. Pushing changes to a new GitHub repository will not update that demo.

## Artwork and fonts

The runner is based on a photo provided for this project. The game includes illustrated artwork. The original photograph is excluded. Font license notices are in `art/` for Barlow Condensed, Nunito and Noto Sans Bengali.
