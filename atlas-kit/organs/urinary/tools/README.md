# Urinary Atlas — anatomy data

`../organ.data` holds the real anatomy of the Urinary Atlas, gzipped and base64-encoded.
`build.py` inlines it into the page as `ORGAN_DATA`; `organ.js` unpacks it at start-up.

## Source and licence

**BodyParts3D**, © The Database Center for Life Science, licensed under
[CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
(<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/>).
Changes made here: meshes merged per part, coarse ones smoothed (Loop subdivision), all simplified
to about 150,000 triangles, and moved into the page's model space (6.6 units per metre, x → patient's
left, y → up, z → front, kidneys centred near y = 2.03).

Drawn as real meshes: both kidneys, adrenal glands, prostate, abdominal aorta, inferior vena cava,
common/external/internal iliac arteries, common/external iliac veins, vertebrae T9–L5, ribs 9–12,
sacrum and hip bones. Used for shape only: the bladder (its shape drives the filling/emptying sac).
Used as centre lines only (header `lm.lines`, `[x, y, z, radius]`): ureters, male urethra, renal
artery and vein trunks and the great vessels — the page draws animated tubes and particle paths
along them. Still procedural (in `organ.js`): the kidney interior (pyramids, calyces, pelvis,
interlobar vessels), the female urethra, sphincters, penis outline, disease structures and the
nephron close-up.

## Rebuilding organ.data (Node.js only, no packages)

1. Download into an empty folder `bp3d/`: `isa_element_parts.txt` and `isa_BP3D_4.0_obj_99.zip` from
   <https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/>; unzip the OBJ files to `bp3d/obj/`.
2. `node inspect.js bp3d files.json` — maps each entry of `parts.js` to its OBJ files.
3. `node bake.js bp3d files.json out.b64 150000` — writes `out.b64` (and `out.lm.json` to inspect).
4. Copy `out.b64` to `../organ.data` and run `python3 atlas-kit/build.py urinary`.

Layout after gunzip: uint32 header length, JSON header `{ meshes: [{id, part, layer, side, nv, ni, lo, hi}], lm }`,
then per mesh: uint16 positions quantised to the mesh box (planar, delta-coded), delta-coded uint16
indices and one uint8 per vertex (ambient occlusion; always 255 here).
