# Muscular Atlas — model data

`../organ.data` holds the 3D model, gzipped and base64-encoded; `build.py` inlines it as `ORGAN_DATA`.
Coordinates are the Skeletal Atlas frame (metres, feet at y = 0, x → patient's left, z → front).

## Source and licence

**BodyParts3D**, © The Database Center for Life Science, licensed under
[CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
(<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/>).

From the data: about 290 muscle elements, one mesh per named muscle (its heads and parts joined), tagged with the muscle group
from `parts.js` and its side, and the bones (from the Skeletal Atlas bone list) as five lighter regional meshes.
Changes: merged, simplified to about 350,000 triangles, moved, ambient occlusion baked per vertex.

Made here (not in the data), on the real bones and muscles: **internal oblique** and **transversus abdominis** (sheets laid under the
real external oblique, following its inner surface), **rectus abdominis** (a segmented strap from
the pubis to the costal margin), **latissimus dorsi** (a thin sheet laid over the real back muscles and
ribs, with its tendon to the humerus), and **temporalis** and **masseter** (layers grown off the real
skull and mandible). Facial muscles are not shown.

## Rebuilding (Node.js only, no packages)

1. In a folder `bp3d/`: the unzipped `isa_BP3D_4.0_obj_99` OBJ files in `obj/`, `names.tsv`
   (one line per OBJ: `FJxxxx<TAB>English name`) and `files.json` from `../../skeletal/tools/inspect.js`.
2. `node bake.js bp3d out.b64 24` (24 AO rays; 0 skips AO for a quick look). Takes several minutes with AO.
3. Copy `out.b64` to `../organ.data` and run `python3 atlas-kit/build.py muscular`.
