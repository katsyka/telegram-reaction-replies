# Reply & React on Reactions — Telegram iOS Concept

Interactive **Telegram iOS 26 (Liquid Glass)** prototype exploring two missing everyday interactions:

1. **Reaction on Reaction (Liquid Glass Metaball):** long-press any reaction pill inside a message to react directly *to that reaction* — the new emoji organically buds out of the original pill via a spring-animated Liquid Glass droplet bridge.
2. **Reply on Reaction:** tap **Reply to Reaction** from the same Liquid Glass context menu to quote that specific reaction right inside the composer and send a native reaction-quote reply.

![Preview](screenshots/preview.png)

## Demo Video

- [`demo.mp4`](demo.mp4) — `1080×1080 @ 60fps` (`18s`, Light Mode, Apple-style emojis, recorded straight from the live prototype)

## Try It Locally

No build step required — serve this folder with any static HTTP server and open it in a browser:

```bash
npx serve .
```

- **Click/hold** Alex's clown reaction pill to open the blurred Reactions Capsule & Liquid Glass Context Menu.
- **Pick an emoji** to bud a Liquid Glass metaball sub-reaction right off the pill (tap the budded droplet to inspect who reacted).
- **Tap `Reply to Reaction`** to expand the composer quote bar, type anything, and press **Enter** or tap **Send**.
- **Click any other message** to add your own reaction and interact with it the same way.

## Structure

- `index.html`, `style.css`, `app.js` — standalone interactive prototype
- `choreography.js` — optional studio demo choreography (loaded only with `?studio=1`)
- `assets/` — bundled Telegram iOS 26 Light Mode CSS/JS, local `Inter` variable font, and Apple 64px emoji PNGs (zero external CDNs)
- `demo.mp4` — rendered 1080×1080 60fps showcase video
- `screenshots/preview.png` — high-resolution preview still
