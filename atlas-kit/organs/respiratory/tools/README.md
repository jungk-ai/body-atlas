# Respiratory Atlas — model data

`../organ.data` holds the 3D model, gzipped and base64-encoded. `build.py` inlines it into the page
as `ORGAN_DATA`; `organ.js` unpacks it at start-up. Meshes are already in the page's model space
(carina at (0, 1.3, −0.02), 1 unit ≈ 18 cm).

## Source and licence

**BodyParts3D**, © The Database Center for Life Science, licensed under
[CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
(<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/>).

From the data: trachea and bronchial tree (to the segmental branches), thyroid, cricoid and arytenoid
cartilages, epiglottis, vocal ligaments (for the fold positions), pulmonary trunk, arteries and veins,
the heart walls (the shared ventricular wall is split between the two ventricle cavities), coronary
arteries and cardiac veins, aorta, venae cavae, diaphragm, ribs, costal cartilages, sternum and
thoracic vertebrae. Changes: merged into groups, simplified, moved to model space.

Made here: BodyParts3D has no lung surface, so the **lungs are grown** from the real segmental airways
on a 2.5 mm grid — inside the rib cage (a convex hull per 1 cm slab), outside the heart, great vessels,
trachea and oesophagus, and above the diaphragm, whose domes are lowered to meet the lung bases.
Each grid cell takes the lobe of the airway that reaches it first, so the lobes and fissures follow the
real segmental anatomy. The nasal cavity, pharynx, vocal folds and alveoli close-up are drawn in
`organ.js`.

## Rebuilding (Node.js only, no packages)

1. Download and unzip `isa_BP3D_4.0_obj_99.zip` from <https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/>
   into `bp3d/obj/`, and make `bp3d/names.tsv` — one line per OBJ file: `FJxxxx<TAB>English name`
   (the name is on the file's `# English name :` line).
2. `node bake.js bp3d out.b64` (about two minutes) → `out.b64` and `out.lm.json` (the landmarks).
   `DEBUG=1` prints, near the highest and lowest airway tips, why grid cells are blocked.
3. Copy `out.b64` to `../organ.data` and run `python3 atlas-kit/build.py respiratory`.
