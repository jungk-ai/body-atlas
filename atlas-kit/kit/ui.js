/* ---------------------------------------------------------------------
   State
   --------------------------------------------------------------------- */
const state = Object.assign({
  mode: 'normal', disease: CONFIG.defaultDisease || Object.keys(DISEASES)[0], severity: 0.75, cut: 'none', labels: true, rotate: false,
  sel: null, tab: 'anatomy', layers: Object.fromEntries(LAYERS.map(l => [l[0], l[3]])),
}, CONFIG.state || {});
/* sev[d] eases toward the chosen severity of the active condition (0 for the rest) */
const sev = Object.fromEntries(Object.keys(DISEASES).map(k => [k, 0]));
const stageOf = (D, v) => D.stages[Math.min(D.stages.length - 1, Math.floor(v * D.stages.length * 0.9999))];

/* ---------------------------------------------------------------------
   Highlighting
   --------------------------------------------------------------------- */
const HL_COLOR = new THREE.Color('#0a84ff');
const flash = { key: null, color: new THREE.Color(), until: 0 };
let hlKey = null;
function matsOf(key) { return (partMeshes[key] || []).map(m => m.material).filter((m, i, a) => m && 'emissive' in m && a.indexOf(m) === i); }
const baseEmissive = new Map();
function restoreEmissive() { baseEmissive.forEach((v, m) => { m.emissive.copy(v.c); m.emissiveIntensity = v.i; }); baseEmissive.clear(); }
function updateHighlight(time) {
  restoreEmissive();
  const now = performance.now();
  const key = flash.until > now ? flash.key : hlKey;
  const col = flash.until > now ? flash.color : HL_COLOR;
  const amt = 0.22 + 0.28 * (0.5 + 0.5 * Math.sin(time * 4.2));
  organHighlight(key, col, amt);
  if (!key) return;
  for (const m of matsOf(key)) { baseEmissive.set(m, { c: m.emissive.clone(), i: m.emissiveIntensity }); m.emissive.copy(col); m.emissiveIntensity = amt; }
}

/* ---------------------------------------------------------------------
   Camera: fly-to, cutaway, layout offset
   --------------------------------------------------------------------- */
const fly = { active: false, t: 0, dur: 1, p0: new THREE.Vector3(), p1: new THREE.Vector3(), t0: new THREE.Vector3(), t1: new THREE.Vector3() };
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function flyTo(name, dur = 1.15) {
  const v = VIEWS[name]; if (!v) return;
  fly.p0.copy(camera.position); fly.t0.copy(controls.target);
  fly.t1.fromArray(v.t); fly.p1.fromArray(v.p).sub(fly.t1).multiplyScalar(isMobile() ? 0.98 : 1.14).add(fly.t1);
  fly.t = 0; fly.dur = reduceMotion ? 0.01 : dur; fly.active = true;
}
controls.addEventListener('start', () => { fly.active = false; if (state.rotate) setRotate(false); });
function setCut(c) { if (!c || !CUTS[c]) return; state.cut = c; setSeg($('#cutSeg'), c); }
const cutTarget = c => { const t = CUTS[c] || {}; return { x: t.x ?? 3, y: t.y ?? 3, z: t.z ?? 3 }; };
const cutActive = () => Math.min(clipCur.y, clipCur.z) < 1 || clipCur.x < 1;
const layout = { ox: 0, oy: 0, fov: 32 };
let sheetPx = 0;
function layoutTarget() {
  const W = innerWidth, H = innerHeight;
  let ox = 0, oy = 0, visW = W, visH = H - 70;
  if (isMobile()) { oy = (sheetPx - 58) / 2; visH = H - sheetPx - 120; }
  else if (!document.body.classList.contains('panel-hidden')) { const pw = $('#panel').offsetWidth + 16; ox = pw / 2; visW = W - pw; }
  const t1 = Math.tan(23 * DEG) * H / Math.max(visW, 220);
  const t2 = Math.tan(18.5 * DEG) * H / Math.max(visH, 180);
  const fov = 2 * Math.atan(Math.max(t1, t2, Math.tan(15 * DEG))) / DEG;
  return { ox, oy, fov: Math.min(fov, 95) };
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
  if (isMobile()) { if (!sheetPx) setSheet('h', false); else setSheet(sheetState, false); }
}
addEventListener('resize', resize);

/* ---------------------------------------------------------------------
   Labels. LABEL_DEFS: { k, p:[x,y,z], pCut?, layer?, inside?, whole?,
   minor?, mid?, left? } — pCut is used while a cutaway is active.
   --------------------------------------------------------------------- */
const LABELS = LABEL_DEFS.map(l => {
  const el = document.createElement('div');
  el.className = 'lbl' + (l.left ? ' left' : ''); el.innerHTML = `<i></i><b></b><span>${PARTS[l.k].name}</span>`;
  el.addEventListener('click', e => { e.stopPropagation(); if (quiz.active) return; openPart(l.k, { fly: false }); });
  $('#labels').appendChild(el);
  return { ...l, el, pos: V3(...l.p), posCut: l.pCut ? V3(...l.pCut) : null, vis: false };
});
const _v = new THREE.Vector3();
function updateLabels() {
  const W = innerWidth, H = innerHeight;
  const cut = cutActive();
  const show = state.labels && !quiz.active && !introRunning;
  const camDist = camera.position.distanceTo(controls.target) * Math.tan(layout.fov * DEG / 2) / Math.tan(16 * DEG);
  for (const l of LABELS) {
    let vis = show;
    const pos = cut && l.posCut ? l.posCut : l.pos;
    if (vis && l.layer && !state.layers[l.layer]) vis = false;
    if (vis && l.inside && !cut) vis = false;
    if (vis && l.whole && cut) vis = false;
    if (vis && (l.minor || (l.mid && isMobile())) && camDist > (CONFIG.minorDist || 4.4) && hlKey !== l.k) vis = false;
    if (vis && labelHidden(l, pos)) vis = false;
    if (vis) {
      _v.copy(pos).project(camera);
      if (_v.z > 1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) vis = false;
      const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
      l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${l.left ? ' translateX(-100%)' : ''}`;
    }
    if (vis !== l.vis) { l.vis = vis; l.el.classList.toggle('vis', vis); l.el.classList.toggle('off', !vis); }
    l.el.classList.toggle('sel', hlKey === l.k);
  }
}

/* ---------------------------------------------------------------------
   Picking
   --------------------------------------------------------------------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const GLASS = new Set(CONFIG.glass || []);
function isShown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function clippedAway(h) { const cl = h.object.material.clippingPlanes || []; return cl.some(pl => pl.distanceToPoint(h.point) < -1e-3) || (typeof hitHidden === 'function' && hitHidden(h)); }
function partOfHit(h) { const u = h.object.userData; return u.partAt ? u.partAt(h.object.worldToLocal(h.point.clone()), h) : u.part; }
/* pickHit: the raycast hit behind the last pick (organs may use it in organTap / organTipName) */
let pickHit = null;
function pick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  raycaster.params.Points = { threshold: 0.02 };
  const hits = raycaster.intersectObjects(pickables, false).filter(h => isShown(h.object) && !clippedAway(h));
  if (!hits.length) { pickHit = null; return null; }
  const hit = hits.find(h => !GLASS.has(partOfHit(h))) || hits[0];
  pickHit = hit;
  return partOfHit(hit);
}
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; closeLayers(); });
canvas.addEventListener('pointerup', e => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dtm = performance.now() - down.t; down = null;
  if (moved > 7 || dtm > 600) return;
  const k = pick(e.clientX, e.clientY);
  if (quiz.active) { if (k) quizAnswer(k); return; }
  if (typeof organTap === 'function' && organTap(pickHit, k)) return;   // optional organ hook: true = handled
  if (k) openPart(k, { fly: false });
});
let hoverQueued = null;
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hoverQueued = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerleave', () => { hoverQueued = null; $('#tip').classList.remove('show'); canvas.style.cursor = ''; });
function processHover() {
  if (!hoverQueued) return;
  const { x, y } = hoverQueued; hoverQueued = null;
  if (down && (Math.abs(down.x - x) > 3)) { $('#tip').classList.remove('show'); return; }
  const k = pick(x, y), tip = $('#tip');
  if (k && !quiz.active) { tip.textContent = (typeof organTipName === 'function' && organTipName(pickHit, k)) || PARTS[k].name; tip.style.transform = `translate(${x + 14}px,${y + 12}px)`; tip.classList.add('show'); canvas.style.cursor = 'pointer'; }
  else { tip.classList.remove('show'); canvas.style.cursor = k ? 'pointer' : state.move ? 'move' : 'grab'; }
}

/* ---------------------------------------------------------------------
   UI — segmented controls, lists, detail pages
   --------------------------------------------------------------------- */
function setSeg(el, v) {
  const btns = $$('button', el); const i = Math.max(0, btns.findIndex(b => b.dataset.v === v));
  el.style.setProperty('--n', btns.length); el.style.setProperty('--i', i);
  btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
}
function segInit(el, cb) { setSeg(el, $('button.on', el)?.dataset.v || $('button', el).dataset.v); $$('button', el).forEach(b => b.addEventListener('click', () => { setSeg(el, b.dataset.v); cb(b.dataset.v); })); }
segInit($('#modeSeg'), v => setMode(v));
segInit($('#tabSeg'), v => setTab(v));
segInit($('#cutSeg'), v => setCut(v));

function setTab(t) {
  state.tab = t; setSeg($('#tabSeg'), t);
  ['anatomy', 'conditions', 'quiz'].forEach(k => $('#tab-' + k).classList.toggle('hidden', k !== t));
  if (t === 'quiz' && !quiz.active) renderQuiz();
}
function setMode(m) {
  state.mode = m; setSeg($('#modeSeg'), m);
  $('#modeSeg').classList.toggle('disease', m === 'disease');
  if (m === 'disease' && !(state.sel && state.sel.type === 'disease')) openDisease(state.disease);
  updateHUD(); refreshDiseaseDetail();
}
function renderAnatomyList(q = '') {
  q = q.trim().toLowerCase(); let html = '';
  for (const [title, keys] of GROUPS) {
    const ks = keys.filter(k => !q || (PARTS[k].name + ' ' + PARTS[k].tag + ' ' + PARTS[k].group).toLowerCase().includes(q));
    if (!ks.length) continue;
    html += `<div class="group-title">${title}</div><div class="list">` + ks.map(k => `<button class="row" data-part="${k}"><span class="row-ico" style="--c:${PARTS[k].c}"></span><span class="row-text"><span class="row-title">${PARTS[k].name}</span><span class="row-sub">${esc(PARTS[k].tag)}</span></span>${ICONS.chev}</button>`).join('') + '</div>';
  }
  $('#anatomyList').innerHTML = html || '<div class="empty">No matching structures</div>';
  $$('#anatomyList .row').forEach(b => b.addEventListener('click', () => openPart(b.dataset.part)));
}
$('#search').addEventListener('input', e => renderAnatomyList(e.target.value));
function renderConditionList() {
  const card = k => { const d = DISEASES[k]; return `<button class="card" data-d="${k}" style="--c:${d.c}"><span class="card-ico">${ICONS.d[k] || ''}</span><span><h4>${d.name}</h4><p>${d.tag}</p><span class="tag">Affects: ${d.where}</span></span></button>`; };
  $('#conditionList').innerHTML = CONFIG.conditionGroups.map(([t, keys]) => `<div class="group-title">${t}</div>` + keys.map(card).join('')).join('');
  $$('#conditionList .card').forEach(b => b.addEventListener('click', () => openDisease(b.dataset.d)));
}
const pages = $('#pages');
function push() { pages.classList.add('pushed'); $('#detailBody').scrollTop = 0; $('#detailHead').classList.remove('scrolled'); if (isMobile() && sheetState === 'c') setSheet('h'); }
function pop() { pages.classList.remove('pushed'); state.sel = null; hlKey = null; markActive(); leaveDisease(); }
$('#backBtn').addEventListener('click', pop);
$('#detailBody').addEventListener('scroll', e => $('#detailHead').classList.toggle('scrolled', e.target.scrollTop > 60));
function markActive() {
  $$('#anatomyList .row').forEach(r => r.classList.toggle('active', state.sel?.type === 'part' && r.dataset.part === state.sel.key));
  $$('#conditionList .card').forEach(r => r.classList.toggle('active', state.sel?.type === 'disease' && r.dataset.d === state.sel.key));
}
function factsHTML(f) { return `<div class="facts">${f.map(([v, l]) => `<div class="fact"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`; }
let inDisease = false;
function leaveDisease() { if (inDisease) { inDisease = false; diseaseLeave(); } }

function openPart(key, { fly = true } = {}) {
  const P = PARTS[key]; if (!P) return;
  leaveDisease();
  state.sel = { type: 'part', key }; hlKey = key;
  (P.layers || []).forEach(l => setLayer(l, true));
  if (fly) { setCut(P.cut || 'none'); flyTo(P.view); }
  else if (P.cut && state.cut === 'none') setCut(P.cut);
  const rel = P.related ? DISEASES[P.related] : null;
  $('#headTitle').textContent = P.name;
  $('#detailBody').innerHTML = `
    <div style="--c:${P.c}">
      <div class="eyebrow">${P.group}</div>
      <h2 class="d-title">${P.name}</h2>
      <p class="lede">${P.tag}</p>
      <div class="sec"><p>${P.about}</p></div>
      <div class="sec">${factsHTML(P.facts)}</div>
      <div class="sec"><h3>Function</h3><div class="box"><p>${P.fn}</p></div></div>
      <div class="sec"><h3>Clinical relevance</h3><div class="box"><p>${P.clin}</p></div></div>
      <div class="sec compare-row"><button class="btn ghost" id="focusBtn">${ICONS.target} Focus view</button></div>
      ${rel ? `<div class="sec"><h3>Related condition</h3><button class="card" id="relBtn" style="--c:${rel.c};margin-top:0"><span class="card-ico">${ICONS.d[P.related] || ''}</span><span><h4>${rel.name}</h4><p>${rel.tag}</p><span class="tag">Explore in 3D →</span></span></button></div>` : ''}
    </div>`;
  $('#focusBtn').addEventListener('click', () => { setCut(P.cut || 'none'); flyTo(P.view); });
  if (rel) $('#relBtn').addEventListener('click', () => openDisease(P.related));
  push(); markActive();
}

function openDisease(key) {
  const D = DISEASES[key]; if (!D) return;
  leaveDisease();
  state.disease = key; state.sel = { type: 'disease', key }; hlKey = null;
  if (state.mode !== 'disease') { state.mode = 'disease'; setSeg($('#modeSeg'), 'disease'); $('#modeSeg').classList.add('disease'); }
  (D.layers || []).forEach(l => setLayer(l, true));
  setCut(D.cut); flyTo(D.view);
  $('#headTitle').textContent = D.name;
  const pct = Math.round(state.severity * 100);
  const extras = diseaseExtras(D, key);
  $('#detailBody').innerHTML = `
    <div style="--c:${D.c}">
      <div class="eyebrow">Condition · ${D.where}</div>
      <h2 class="d-title">${D.name}</h2>
      <p class="lede">${D.tag}</p>
      <div class="sec compare-row" id="nd">
        <button class="btn ${state.mode === 'normal' ? '' : 'ghost'}" data-m="normal" style="${state.mode === 'normal' ? 'background:#3a3a3c' : ''}">Normal</button>
        <button class="btn ${state.mode === 'disease' ? 'tinted' : 'ghost'}" data-m="disease">Diseased</button>
      </div>
      <div class="sec"><div class="box">
        <div class="sev-head"><span class="sev-stage" id="sevStage"></span><span class="sev-val" id="sevVal"></span></div>
        <input type="range" id="sevRange" min="0" max="100" value="${pct}" aria-label="Severity" style="--c2:${D.c}">
        <div class="sev-ticks">${D.stages.map(s => `<span>${s}</span>`).join('')}</div>
      </div></div>
      ${extras}
      <div class="sec"><p>${D.overview}</p></div>
      <div class="sec"><h3>What changes in the model</h3><div class="box"><ul class="checks">${D.model.map(m => `<li><i>${ICONS.check}</i><span>${m}</span></li>`).join('')}</ul></div></div>
      <div class="sec"><h3>Symptoms</h3><div class="chips">${D.symptoms.map(s => `<span class="chip">${s}</span>`).join('')}</div></div>
      <div class="sec"><h3>Risk factors</h3><div class="chips">${D.risks.map(s => `<span class="chip">${s}</span>`).join('')}</div></div>
      <div class="sec"><h3>Treatment</h3><div class="box"><p>${D.treatment}</p></div></div>
      <div class="sec">${factsHTML(D.facts)}</div>
      <div class="sec"><button class="btn tinted" id="partBtn">${ICONS.target} Learn about the ${PARTS[D.part].name.toLowerCase()}</button></div>
    </div>`;
  inDisease = true;
  const range = $('#sevRange');
  const sync = () => {
    const v = range.value / 100; state.severity = v;
    range.style.setProperty('--p', range.value + '%');
    $('#sevStage').textContent = stageOf(D, v);
    $('#sevVal').textContent = range.value + '%';
    updateHUD(); diseaseSync();
  };
  range.addEventListener('input', () => { if (state.mode !== 'disease') setMode('disease'); sync(); });
  $$('#nd .btn').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  $('#partBtn').addEventListener('click', () => openPart(D.part));
  diseaseMount(D, key);
  sync();
  push(); markActive(); updateHUD();
}
function refreshDiseaseDetail() {
  const nd = $('#nd'); if (!nd || !(state.sel && state.sel.type === 'disease')) return;
  const [bn, bd] = $$('.btn', nd);
  bn.className = 'btn ' + (state.mode === 'normal' ? '' : 'ghost'); bn.style.background = state.mode === 'normal' ? '#3a3a3c' : '';
  bd.className = 'btn ' + (state.mode === 'disease' ? 'tinted' : 'ghost');
  diseaseSync();
}

/* HUD */
function updateHUD() {
  const hud = $('#hud');
  if (quiz.active) {
    hud.style.setProperty('--c', '#bf5af2');
    hud.innerHTML = `<span class="dot"></span><span>Find the <b>${PARTS[quiz.order[quiz.q]]?.name || ''}</b></span><span class="sub">${Math.min(quiz.q + 1, quiz.order.length)}/${quiz.order.length}</span>`;
    hud.classList.add('show'); return;
  }
  if (state.mode !== 'disease') { hud.classList.remove('show'); return; }
  const D = DISEASES[state.disease];
  hud.style.setProperty('--c', D.c);
  hud.innerHTML = `<span class="dot"></span><span>${D.short || D.name}</span><span class="sub">${stageOf(D, state.severity)}</span>${hudMetric(D)}`;
  hud.classList.add('show');
}

/* Layers */
function setLayer(k, on) {
  state.layers[k] = on;
  (layerObjs[k] || []).forEach(o => o.visible = on);
  onLayer(k, on);
  const cb = $(`#layer-${k}`); if (cb) cb.checked = on;
}
$('#layerList').innerHTML = LAYERS.map(([k, n, c]) => `<div class="tog"><span class="sw-dot" style="--c:${c}"></span><label class="name" for="layer-${k}">${n}</label><span class="switch"><input type="checkbox" id="layer-${k}"><span></span></span></div>`).join('');
function closeLayers() { $('#layers').classList.remove('open'); $('#layersBtn').classList.remove('on'); $('#layersBtn').setAttribute('aria-expanded', 'false'); }
$('#layersBtn').addEventListener('click', e => { e.stopPropagation(); const o = !$('#layers').classList.contains('open'); $('#layers').classList.toggle('open', o); $('#layersBtn').classList.toggle('on', o); $('#layersBtn').setAttribute('aria-expanded', o); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#layers') && !e.target.closest('#layersBtn')) closeLayers(); });

/* Dock buttons */
function setLabels(on) { state.labels = on; $('#labelsBtn').classList.toggle('on', on); $('#labelsBtn').setAttribute('aria-pressed', on); }
function setRotate(on) { state.rotate = on; controls.autoRotate = on; $('#rotateBtn').classList.toggle('on', on); $('#rotateBtn').setAttribute('aria-pressed', on); }
/* Move mode: a left-drag (or one finger) slides the model instead of turning it */
function setMove(on) {
  state.move = on;
  controls.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
  controls.mouseButtons.RIGHT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
  controls.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  $('#moveBtn').classList.toggle('on', on); $('#moveBtn').setAttribute('aria-pressed', on);
  canvas.style.cursor = on ? 'move' : '';
}
$('#moveBtn').addEventListener('click', () => setMove(!state.move));
$('#labelsBtn').addEventListener('click', () => setLabels(!state.labels));
$('#rotateBtn').addEventListener('click', () => setRotate(!state.rotate));
$('#resetBtn').addEventListener('click', () => { setRotate(false); setCut(CONFIG.resetCut || 'none'); flyTo(CONFIG.heroView || 'hero'); });
$('#panelToggle').addEventListener('click', () => document.body.classList.toggle('panel-hidden'));

/* About modal */
const about = $('#about');
$('#aboutBtn').addEventListener('click', () => about.classList.add('open'));
$('#aboutClose').addEventListener('click', () => about.classList.remove('open'));
about.addEventListener('click', e => { if (e.target === about) about.classList.remove('open'); });
addEventListener('keydown', e => {
  if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest('input, textarea, select, [contenteditable]')) { setMove(!state.move); return; }
  if (e.key !== 'Escape') return;
  if (about.classList.contains('open')) about.classList.remove('open');
  else if ($('#layers').classList.contains('open')) closeLayers();
  else if (pages.classList.contains('pushed')) pop();
});

/* Toast */
let toastTimer;
function toast(html, kind) { const t = $('#toast'); t.innerHTML = html; t.className = 'show ' + kind; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = kind, 1500); }

/* ---------------------------------------------------------------------
   Quiz — "Structure Spotter"
   --------------------------------------------------------------------- */
const quiz = { active: false, q: 0, score: 0, order: [], locked: false, missed: [] };
const QUIZ_N = Math.min(8, CONFIG.quizPool.length);
function renderQuiz() {
  const el = $('#tab-quiz');
  if (!quiz.active && !quiz.order.length) {
    el.innerHTML = `<div class="quiz-hero"><div class="big">${$('.brand-mark').innerHTML.replace(/width="22" height="22"/, 'width="36" height="36"')}</div>
      <h3>Structure Spotter</h3><p>We'll name a structure — you tap it on the 3D model. Labels are hidden; rotate and zoom as much as you like.</p>
      <button class="btn" id="qStart">Start ${QUIZ_N}-question quiz</button></div>
      <p class="intro-note" style="text-align:center">Great for warm-ups, self-study, and checking understanding after a lesson.</p>`;
    $('#qStart').addEventListener('click', startQuiz); return;
  }
  if (quiz.active) {
    const k = quiz.order[quiz.q];
    el.innerHTML = `<div class="q-count">Question ${quiz.q + 1} of ${quiz.order.length} · Score ${quiz.score}</div>
      <div class="progress"><i style="width:${quiz.q / quiz.order.length * 100}%"></i></div>
      <div class="q-prompt">Find the <em>${PARTS[k].name}</em></div>
      <div class="q-sub">${PARTS[k].tag}. Tap it on the model.</div>
      <div class="q-actions"><button class="btn ghost" id="qHint">${ICONS.target} Hint</button><button class="btn ghost" id="qSkip">Skip</button></div>
      <div class="q-actions" style="margin-top:8px"><button class="btn ghost" id="qEnd" style="color:#ff6961">End quiz</button></div>`;
    $('#qHint').addEventListener('click', () => { flash.key = k; flash.color.set('#bf5af2'); flash.until = performance.now() + 1600; (PARTS[k].layers || []).forEach(l => setLayer(l, true)); setCut(PARTS[k].cut || CONFIG.quizCut || 'none'); flyTo(PARTS[k].view); });
    $('#qSkip').addEventListener('click', () => { quiz.missed.push(k); nextQ(); });
    $('#qEnd').addEventListener('click', () => endQuiz(true));
    return;
  }
  const pct = quiz.score / quiz.order.length, C = 2 * Math.PI * 52;
  const msg = pct === 1 ? 'Perfect score!' : pct >= 0.75 ? 'Excellent work' : pct >= 0.5 ? 'Good effort' : 'Keep exploring';
  el.innerHTML = `<div class="quiz-hero"><div class="score-ring"><svg width="120" height="120"><circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.1)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="url(#qg)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/><defs><linearGradient id="qg"><stop offset="0" stop-color="#5e5ce6"/><stop offset="1" stop-color="#bf5af2"/></linearGradient></defs></svg><b>${quiz.score}/${quiz.order.length}</b></div>
    <h3>${msg}</h3><p>${quiz.missed.length ? 'Review: ' + [...new Set(quiz.missed)].map(k => `<a href="#" data-p="${k}" style="color:#9d8cff">${PARTS[k].name}</a>`).join(', ') : 'You identified every structure.'}</p>
    <button class="btn" id="qAgain">Try again</button></div>`;
  $('#qAgain').addEventListener('click', startQuiz);
  $$('#tab-quiz a[data-p]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openPart(a.dataset.p); }));
}
function startQuiz() {
  const pool = [...CONFIG.quizPool]; for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  Object.assign(quiz, { active: true, q: 0, score: 0, order: pool.slice(0, QUIZ_N), locked: false, missed: [] });
  if (pages.classList.contains('pushed')) pop();
  if (state.mode === 'disease') setMode('normal');
  (CONFIG.quizLayers || []).forEach(k => setLayer(k, true));
  setCut(CONFIG.quizCut || 'none'); flyTo(CONFIG.heroView || 'hero');
  if (isMobile()) setSheet('c');
  renderQuiz(); updateHUD();
}
function quizAnswer(k) {
  if (quiz.locked) return;
  const target = quiz.order[quiz.q]; quiz.locked = true;
  if (k === target) { quiz.score++; toast(`${ICONS.check} Correct — ${PARTS[k].name}`, 'ok'); flash.key = k; flash.color.set('#30d158'); }
  else { quiz.missed.push(target); toast(`That's the ${PARTS[k].name}`, 'bad'); flash.key = target; flash.color.set('#ff9f0a'); }
  flash.until = performance.now() + 1100;
  setTimeout(nextQ, 1150);
}
function nextQ() { quiz.locked = false; quiz.q++; if (quiz.q >= quiz.order.length) endQuiz(); else { renderQuiz(); updateHUD(); } }
function endQuiz(aborted) { quiz.active = false; if (aborted) quiz.order = []; renderQuiz(); updateHUD(); if (isMobile()) setSheet('h'); }

/* ---------------------------------------------------------------------
   Mobile bottom sheet
   --------------------------------------------------------------------- */
let sheetState = 'h';
const SNAP = { c: () => 118, h: () => Math.round(innerHeight * 0.44), f: () => Math.round(innerHeight * 0.86) };
function setSheet(s) {
  sheetState = s;
  if (!isMobile()) { sheetPx = 0; return; }
  sheetPx = SNAP[s](); document.documentElement.style.setProperty('--sheet', sheetPx + 'px');
}
{
  const gb = $('#grabber'), panel = $('#panel');
  let drag = null;
  gb.addEventListener('pointerdown', e => { if (!isMobile()) return; drag = { y: e.clientY, h: sheetPx, t: performance.now(), moved: false }; gb.setPointerCapture(e.pointerId); panel.classList.add('dragging'); });
  gb.addEventListener('pointermove', e => {
    if (!drag) return; const dy = drag.y - e.clientY; if (Math.abs(dy) > 4) drag.moved = true;
    sheetPx = clamp(drag.h + dy, 90, innerHeight * 0.92); document.documentElement.style.setProperty('--sheet', sheetPx + 'px');
  });
  const end = e => {
    if (!drag) return; panel.classList.remove('dragging');
    if (!drag.moved) { setSheet(sheetState === 'f' ? 'h' : sheetState === 'h' ? 'f' : 'h'); drag = null; return; }
    const v = (drag.y - e.clientY) / Math.max(1, performance.now() - drag.t);
    let best = 'h', bd = 1e9; for (const k of ['c', 'h', 'f']) { const d = Math.abs(SNAP[k]() - sheetPx - v * 180); if (d < bd) { bd = d; best = k; } }
    setSheet(best); drag = null;
  };
  gb.addEventListener('pointerup', end); gb.addEventListener('pointercancel', end);
}

/* ---------------------------------------------------------------------
   Main loop
   --------------------------------------------------------------------- */
const clock = new THREE.Clock();
let introRunning = true, frame = 0;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  frame++;
  if (fly.active) {
    fly.t += dt / fly.dur; const e = easeIO(Math.min(1, fly.t));
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.t >= 1) fly.active = false;
  }
  controls.update();

  const ct = cutTarget(state.cut), kc = 1 - Math.exp(-dt * 5);
  for (const a of ['x', 'y', 'z']) clipCur[a] += (ct[a] - clipCur[a]) * kc;
  planeX.constant = clipCur.x; planeY.constant = clipCur.y; planeZ.constant = clipCur.z;

  const kd = 1 - Math.exp(-dt * 3.2);
  for (const d in sev) {
    const tgt = state.mode === 'disease' && state.disease === d ? state.severity : 0;
    sev[d] += (tgt - sev[d]) * kd; if (Math.abs(tgt - sev[d]) < 0.0015) sev[d] = tgt;
  }
  organFrame(dt, time);
  updateHighlight(time);

  const L = layoutTarget(), kl = 1 - Math.exp(-dt * 7);
  layout.ox += (L.ox - layout.ox) * kl; layout.oy += (L.oy - layout.oy) * kl; layout.fov += (L.fov - layout.fov) * kl;
  const W = innerWidth, H = innerHeight;
  camera.fov = layout.fov; camera.aspect = W / H;
  camera.setViewOffset(W, H, -layout.ox, layout.oy, W, H);
  camera.updateProjectionMatrix();

  if (frame % 2 === 0) processHover();
  updateLabels();

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

/* ---------------------------------------------------------------------
   Boot
   --------------------------------------------------------------------- */
LAYERS.forEach(([k]) => { $(`#layer-${k}`).addEventListener('change', e => setLayer(k, e.target.checked)); setLayer(k, state.layers[k]); });
organInit();
renderAnatomyList();
renderConditionList();
renderQuiz();
resize();
if (isMobile()) setSheet('h');
updateHUD();
requestAnimationFrame(tick);
window.__atlasReady = true;
setTimeout(() => {
  $('#loader').classList.add('done');
  flyTo(CONFIG.heroView || 'hero', 2.0);
  setTimeout(() => { setCut(CONFIG.introCut || 'none'); introRunning = false; }, 1500);
}, 250);
