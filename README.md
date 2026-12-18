# Body Atlas

Interactive 3D organ models that run in any browser, on phones and computers. Each organ lets you explore its anatomy, see how common conditions change it, and test yourself with a quiz.

| Organ | Page |
|---|---|
| Eye | [eye-atlas.html](eye-atlas.html) |
| Ear | [ear-atlas.html](ear-atlas.html) |
| Heart | [heart-atlas.html](heart-atlas.html) |

`index.html` is the home page that links them.

## How it's built

Each organ page is one self-contained HTML file (Three.js is loaded from a CDN). The ear and heart are generated from the shared template in [`atlas-kit/`](atlas-kit/README.md):

```bash
python3 atlas-kit/build.py          # rebuild every organ page
python3 atlas-kit/build.py heart    # rebuild one
```

Edit the shared design in `atlas-kit/kit/`, or an organ in `atlas-kit/organs/<name>/`, then rebuild and commit the updated `*-atlas.html` files.

## Viewing locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

For learning only — not medical advice.
