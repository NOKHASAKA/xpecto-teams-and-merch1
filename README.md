# XPECTO Task 8: Teams and Merch (sea, ship, islands)

A pirate-sea front end for the XPECTO fest. You sail a galleon across a 3D sea, capture **Crew Cove** (Teams) or **Loot Harbour** (Merch), and a cloud sweep opens that page. Moving between the two pages is a short voyage by ship.

## Run it

ES modules need a web server, so double-clicking `index.html` will not load the 3D sea.

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

Any static host works (Netlify, Vercel, GitHub Pages, the fest server). Upload the whole folder.

## Folder map

| Path | What it is | Edit it? |
|---|---|---|
| `index.html` | Page structure: sea HUD, intro, Teams, Merch | Yes, for text and layout |
| `css/site.css` | Every style, in page order | Yes |
| `data/crew.js` | The crew: names, roles, clans, photos, quotes | **Yes, this is the main one** |
| `data/merch.js` | Products, prices, colours, sizes, photos | **Yes** |
| `data/site.js` | Clans and the animation slots | **Yes** |
| `js/app.js` | Pages, transitions, ship picker, ocean effects, clouds | When adding features |
| `js/sea.js` | The 3D sea, ship, islands and battle (three.js) | When changing the game |
| `assets/crew`, `assets/merch`, `assets/fx` | Your images, videos and animations | Drop files here |
| `vendor/` | three.js r160 and its add-ons | No |

## Add your team

1. Put each photo in `assets/crew/`, about 480 × 600 px (4:5), WebP or JPG.
2. In `data/crew.js`, set `photo: "assets/crew/name.webp"` on that person.
3. Optional: `photos: ["assets/crew/name-2.webp", "assets/crew/name-3.webp", "assets/crew/name-4.webp"]` fills the candid, laughing and in-action frames.
4. Change `nick`, `desc`, `motto`, `dream`, `likes` and `dislikes` to their real answers.

`photo` also accepts animated files: `.gif`, `.mp4`/`.webm` (they play muted on a loop) or a Lottie `.json`.

## Add products

Edit `data/merch.js`. Set `image: "assets/merch/tee.webp"` to show a real photo instead of the drawn one. A cut-out PNG or WebP on a transparent background sits best on the crate shelf.

## Add animations from other sources

Use the animation slots in `data/site.js`:

```js
teams: [
  { src: 'assets/fx/parrot.json', where: 'surface', x: '82%', y: '38%', w: 180 },
  { src: 'assets/fx/turtle.webm', where: 'deep', x: '12%', y: '420px', w: 220, speed: 9 },
],
```

- `where`: `surface` (sky and sea at the top), `deep` (underwater) or `screen` (fixed on screen).
- Supported files: Lottie JSON (from LottieFiles and similar), GIF, WebM or MP4 (with transparency if you want it to float), PNG or WebP.
- Each one bobs gently unless you set `float: false`.
- Only use animations you have the rights to: free-licence ones, ones you bought, or ones you made.

## Ships

The Ships button on the sea opens 8 liveries. They are defined in `LIVERIES` at the top of the ship section of `js/app.js`. Each has sail, hull, trim, flag and pennant colours, plus an emblem: `xp`, `fleur`, `skull`, `wheel`, `sun`, `anchor`, `serpent` or `star`. To add one, copy an entry and change its colours.

## Where the moving parts live

| Effect | Code |
|---|---|
| Painted clouds, skull cloud, sparkles (intro and transitions) | `paintCumulus`, `paintBank`, `paintSkull` in `js/app.js` |
| Page skies: sun, lens flare, glitter path, ship, gulls, kraken, bottle | `SkyScene` in `js/app.js` |
| Underwater: light rays, caustics, bubbles, fish, jellyfish, anchor, tap ripples | `OceanFX` in `js/app.js` |
| Floating cards, waves, seaweed | `css/site.css` (`.float`, `.wv`, `.weed`) |
| 3D sea, ship, islands, battle, voyages | `js/sea.js` |

Everything respects the visitor's reduced-motion setting.

## Put it online

A link to your own host shows XPECTO's title, description and `preview.jpg` when shared on WhatsApp, Instagram or Discord. After uploading, open `index.html` and change `content="preview.jpg"` in the `og:image` line to the full address, such as `https://your-site.netlify.app/preview.jpg`, because WhatsApp needs the full address to show the picture. To use a different picture, replace `preview.jpg` (1200 × 630 px).


The folder is a plain static website: no server code, no build step, no outside services. Upload the whole folder (keep `index.html` at the top) to any static host:

- **Netlify:** drag the folder onto app.netlify.com/drop.
- **GitHub Pages:** push the folder to a repo, then Settings → Pages → deploy from the main branch.
- **Vercel or Cloudflare Pages:** create a project from the folder or repo; no build command needed.
- **College server:** copy the folder into the web root.

To place it inside the main XPECTO site, copy the folder in as a sub-folder (for example `/crew-and-merch/`) and link to it. `index.html#teams` and `index.html#merch` open those pages directly, skipping the battle.
