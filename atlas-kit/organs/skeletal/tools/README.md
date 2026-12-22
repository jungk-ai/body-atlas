# Skeletal Atlas — bone data

`../organ.data` holds every bone mesh of the Skeletal Atlas, gzipped and base64-encoded.
`build.py` inlines it into the page as `ORGAN_DATA`; `organ.js` unpacks it at start-up.

## Source and licence

The bones are **BodyParts3D**, © The Database Center for Life Science, licensed under
[CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
(<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/>).
Changes made here: meshes merged per bone group, coarse meshes smoothed (Loop subdivision),
all meshes simplified to about 330,000 triangles in total, moved to the atlas' coordinates
(metres, feet at y = 0, x → patient's left, z → front), and ambient occlusion baked per vertex.
The coccyx, costal cartilages 8–10, knee cartilage, menisci and pubic symphysis are not in
the data and are made in `organ.js`.

## Rebuilding organ.data (Node.js only, no packages)

1. Download into an empty folder `bp3d/`:
   `isa_element_parts.txt` and `isa_BP3D_4.0_obj_99.zip` from
   <https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/>, then unzip the OBJ files to `bp3d/obj/`.
2. `node inspect.js bp3d` — maps each mesh in `parts.js` to its OBJ files (`bp3d/files.json`).
3. `node bake.js bp3d out.b64 330000` — welds, smooths, simplifies (`qem.js`), measures landmarks
   (`out.lm.json`), bakes ambient occlusion (a few minutes) and writes `out.b64`.
4. Copy `out.b64` to `../organ.data` and run `python3 atlas-kit/build.py skeletal`.

File layout (after gunzip): uint32 header length, JSON header `{ meshes: [{id, part, layer, side, nv, ni, lo, hi}], lm: {…landmarks} }`,
then per mesh: positions as uint16 quantised to the mesh box (planar x, y, z, delta-coded), indices as delta-coded uint16, AO as uint8.
