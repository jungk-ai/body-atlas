# Atlas kit

Shared template for the organ atlas pages (ear, heart, …). Each organ is built into **one self-contained HTML file** in the project folder, ready to embed on a Google Sites page.

```
atlas-kit/
  build.py            python3 atlas-kit/build.py            # build every organ
                      python3 atlas-kit/build.py heart      # build one → ../heart-atlas.html
  kit/
    shell.html        page skeleton with {{PLACEHOLDERS}}
    base.css          the shared look (glass panels, sheet, dock, cards, quiz, HUD, charts…)
    core.js           Three.js scene, renderer, lights, cut planes, helpers (mat, vtube, curve, lumpy, addPart…)
    ui.js             everything interactive: lists, detail pages, conditions, severity, labels,
                      picking, camera fly-to, cutaways, layers, quiz, mobile sheet, render loop
  organs/<id>/
    organ.html        <!--@KEY--> text blocks (title, icon, cut buttons, about…)
    organ.css         organ-only styles (may be empty)
    organ.js          the organ: data, 3D model and hooks
    organ.data        optional: base64 data inlined as ORGAN_DATA (the skeleton's baked
                      BodyParts3D bone meshes — see organs/skeletal/tools/README.md)
```

Change the design once in `kit/` and rebuild: every organ picks it up.

## Adding an organ

1. Copy `organs/heart` to `organs/<id>`.
2. Fill in `organ.html` blocks: `ID, TITLE, NAME, CANVAS_LABEL, ICON, CONDITIONS_INTRO, CUT_BUTTONS, LAYERS_EXTRA, ABOUT`.
   Cut buttons are `<button data-v="<cut name>">`, matching keys in `CUTS`.
3. Write `organ.js`. `build.py` refuses to build until it defines:

| Name | What it is |
|---|---|
| `CONFIG` | `id, heroView, introCut, resetCut, quizCut, defaultDisease, glass[], quizPool[], quizLayers[], conditionGroups[[title,[keys]]], state{…}`, optional `minorDist` |
| `PARTS` | `{key: {name, group, c, tag, about, fn, clin, facts[[v,label]], view, cut, layers?, related?}}` |
| `DISEASES` | `{key: {name, short, c, part, where, tag, stages[], overview, model[], symptoms[], risks[], treatment, facts, view, cut, layers?}}` |
| `GROUPS` | anatomy list sections `[[title,[part keys]]]` |
| `VIEWS` | camera presets `{name: {p:[x,y,z], t:[x,y,z]}}` |
| `LAYERS` | `[[key, label, color, defaultOn]]` |
| `CUTS` | `{name: {x?, y?, z?}}` — clip planes keep coordinate ≤ value (missing = no cut) |
| `LABEL_DEFS` | `[{k, p, pCut?, layer?, inside?, whole?, minor?, mid?, left?}]` |

Hooks (functions):
`organInit()`, `organFrame(dt, time)`, `diseaseExtras(D, key) → html`, `diseaseMount(D, key)`, `diseaseSync()`, `diseaseLeave()`, `hudMetric(D) → html`, `labelHidden(label, pos) → bool`, `onLayer(key, on)`, `organHighlight(key, color, amount)`.
Optional: `hitHidden(hit) → bool` (clicks pass through), `organTap(hit, key) → bool` (handle a tap yourself; true skips opening the part), `organTipName(hit, key) → string` (hover tooltip text).

Rules:
- Register meshes with `addPart(key, mesh, layer)` (pickable, highlightable) or `addPickable(mesh, layer)` with `mesh.userData.partAt = localPoint => key` for one mesh holding many parts.
- Build into `model` (the heart aliases it as `heart`).
- All the files share one module scope. Top-level organ code must not read ui.js constants (`state`, `sev`, `quiz`, `hlKey`): use them only inside hooks.
- `ICONS.d[diseaseKey]` holds each condition's card icon.
4. `python3 atlas-kit/build.py <id>` → `<id>-atlas.html`.

## Google Sites

Insert → Embed → Embed code → paste the whole HTML file. One page per organ; link them from a home page of cards.
