(() => {
  const $ = (id) => document.getElementById(id);
  let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const views = { home: $('view-home'), people: $('view-people'), globe: $('view-globe'), support: $('view-support') };
  const tabs = [...document.querySelectorAll('.tab')];

  function readScore() {
    try {
      const value = JSON.parse(localStorage.getItem('wellbeing') || 'null');
      if (value && Number.isFinite(value.score)) return { score: Math.max(0, Math.min(100, value.score)), fromSurvey: true };
    } catch (_) { /* Ignore malformed local-only score data. */ }
    return { score: 50, fromSurvey: false };
  }
  function readSeed() {
    try {
      let seed = parseInt(localStorage.getItem('treeSeed'), 10);
      if (!Number.isFinite(seed)) { seed = Math.floor(Math.random() * 2 ** 31); localStorage.setItem('treeSeed', String(seed)); }
      return seed;
    } catch (_) { return Math.floor(Math.random() * 2 ** 31); }
  }

  const canvas = $('tree'), ctx = canvas.getContext('2d'), treeApi = window.WellbeingTree;
  const seed = readSeed();
  let { score } = readScore(), tree = treeApi.buildTree(score, seed), start = performance.now(), width = 0, height = 0;
  function resizeTree() {
    const rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function renderTree(now) {
    if (!views.home.hidden && width > 0) treeApi.drawTree(ctx, tree, width, height, now / 1000, calm ? 1 : Math.min(1, (now - start) / 1800), calm);
    requestAnimationFrame(renderTree);
  }
  function setScore(next, animate = true) {
    score = next; tree = treeApi.buildTree(score, seed); start = performance.now() - (animate ? 0 : 1800);
    $('treeStage').textContent = treeApi.stageFor(score);
    canvas.setAttribute('aria-label', `Your wellbeing tree: ${treeApi.stageFor(score)}. This is an illustration, not a diagnosis.`);
  }
  const currentScore = score;
  setScore(currentScore, false);
  const previewRange = $('treePreviewRange');
  previewRange.value = String(currentScore);
  previewRange.addEventListener('input', () => setScore(Number(previewRange.value)));
  $('resetTreePreview').addEventListener('click', () => { previewRange.value = String(currentScore); setScore(currentScore); });

  function showTab(name) {
    if (!views[name]) name = 'home';
    Object.entries(views).forEach(([key, view]) => { view.hidden = key !== name; });
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === (name === 'support' ? 'home' : name);
      tab.classList.toggle('active', active);
      if (active) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    });
    if (name === 'home') resizeTree();
    if (name === 'globe') openGlobe();
    history.replaceState(null, '', `#${name}`);
  }
  tabs.forEach((tab) => tab.addEventListener('click', () => showTab(tab.dataset.tab)));
  document.querySelectorAll('[data-open-tab]').forEach((button) => button.addEventListener('click', () => showTab(button.dataset.openTab)));

  const profileButton = $('profileBtn'), profileMenu = $('profileMenu');
  let displayName = 'Guest';
  try { displayName = localStorage.getItem('displayName') || 'Guest'; } catch (_) { /* Profile stays a guest when storage is unavailable. */ }
  $('pmName').textContent = displayName;
  $('avatar').textContent = $('avatarLg').textContent = displayName.trim().charAt(0).toUpperCase() || 'G';
  profileButton.addEventListener('click', (event) => { event.stopPropagation(); profileMenu.hidden = !profileMenu.hidden; profileButton.setAttribute('aria-expanded', String(!profileMenu.hidden)); });
  document.addEventListener('click', (event) => { if (!profileMenu.hidden && !profileMenu.contains(event.target)) { profileMenu.hidden = true; profileButton.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !profileMenu.hidden) { profileMenu.hidden = true; profileButton.setAttribute('aria-expanded', 'false'); profileButton.focus(); } });

  let globe = null, globeLoading = false;
  function loadScript(src) {
    return new Promise((resolve, reject) => { const script = document.createElement('script'); script.src = src; script.onload = resolve; script.onerror = reject; document.head.appendChild(script); });
  }
  async function openGlobe() {
    const element = $('globe');
    if (globe) { globe.width(element.clientWidth).height(element.clientHeight); return; }
    if (globeLoading) return;
    globeLoading = true;
    try {
      const [response, world] = await Promise.all([
        fetch('/api/globe').then((result) => { if (!result.ok) throw new Error('Map data unavailable'); return result.json(); }),
        fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then((result) => { if (!result.ok) throw new Error('Map shape unavailable'); return result.json(); }),
        loadScript('https://unpkg.com/globe.gl@2'), loadScript('https://cdn.jsdelivr.net/npm/topojson-client@3'),
      ]);
      $('userCount').textContent = Number(response.total || 0).toLocaleString();
      $('sampleBadge').hidden = !response.sample;
      $('globeMsg').remove();
      const countries = window.topojson.feature(world, world.objects.countries).features;
      globe = new window.Globe(element).width(element.clientWidth).height(element.clientHeight).backgroundColor('rgba(0,0,0,0)').showAtmosphere(true).atmosphereColor('#fff0b5').atmosphereAltitude(0.16).polygonsData(countries).polygonCapColor(() => '#f4d36f').polygonSideColor(() => '#84ad72').polygonStrokeColor(() => '#598251').polygonAltitude(0.008).htmlElementsData(response.points || []).htmlLat('lat').htmlLng('lng').htmlAltitude(0.018).htmlElement(() => { const pin = document.createElement('span'); pin.className = 'geo-pin'; pin.setAttribute('role', 'img'); pin.setAttribute('aria-label', response.sample ? 'Sample location pin' : 'Approximate community location'); pin.innerHTML = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 28S3 18.4 3 11.5a9 9 0 1 1 18 0C21 18.4 12 28 12 28Z"/><circle cx="12" cy="11.5" r="3.2"/></svg>'; return pin; });
      const globeMaterial = globe.globeMaterial();
      globeMaterial.color.set('#63c8bc');
      if (globeMaterial.emissive) { globeMaterial.emissive.set('#327f75'); globeMaterial.emissiveIntensity = 0.2; }
      if ('shininess' in globeMaterial) globeMaterial.shininess = 0;
      globe.pointOfView({ lat: 47, lng: 104, altitude: 1.8 });
      const controls = globe.controls(); controls.autoRotate = !calm; controls.autoRotateSpeed = 0.35; controls.enableZoom = true;
    } catch (error) {
      console.error(error);
      if ($('globeMsg')) $('globeMsg').textContent = 'The community map could not load. Check your connection and try again.';
    } finally { globeLoading = false; }
  }

  const dialog = $('checkinDialog');
  const openCheckin = () => { $('checkinResponse').textContent = 'This is a reflection, not a diagnosis.'; dialog.showModal(); };
  $('checkinBtn').addEventListener('click', openCheckin);
  $('supportCheckin').addEventListener('click', openCheckin);
  document.querySelectorAll('.mood-option').forEach((button) => button.addEventListener('click', () => { $('checkinResponse').textContent = 'Thanks for checking in. Your answer is not scored or saved.'; }));
  const toast = (message) => { document.querySelector('.toast')?.remove(); const item = document.createElement('div'); item.className = 'toast'; item.setAttribute('role', 'status'); item.textContent = message; document.body.append(item); setTimeout(() => item.remove(), 2600); };
  $('shareThought').addEventListener('click', () => toast('This preview shows sample posts; publishing will need a real, moderated community.'));
  const infoDialog = $('infoDialog');
  const showInfo = (title, copy) => { $('infoTitle').textContent = title; $('infoCopy').textContent = copy; profileMenu.hidden = true; profileButton.setAttribute('aria-expanded', 'false'); infoDialog.showModal(); };
  $('privacyInfo').addEventListener('click', () => showInfo('Privacy & location', 'Location sharing is off. This map currently shows sample pins only. If real location features are added, sharing must be optional and show only an approximate area.'));
  $('communityRules').addEventListener('click', () => showInfo('Community guidelines', 'Be kind, respect different experiences, and do not share someone else’s private information. The sample community feed is not connected to real members yet.'));
  const motionToggle = $('reduceMotion');
  try { motionToggle.checked = localStorage.getItem('reduceMotion') === 'true'; } catch (_) { /* Keep the system motion preference. */ }
  calm = calm || motionToggle.checked;
  document.documentElement.classList.toggle('reduce-motion', motionToggle.checked);
  motionToggle.addEventListener('change', () => { calm = matchMedia('(prefers-reduced-motion: reduce)').matches || motionToggle.checked; document.documentElement.classList.toggle('reduce-motion', motionToggle.checked); try { localStorage.setItem('reduceMotion', String(motionToggle.checked)); } catch (_) { /* Setting remains active for this session. */ } if (globe) globe.controls().autoRotate = !calm; });
  document.querySelectorAll('[data-kindness]').forEach((button) => button.addEventListener('click', () => { const sent = button.classList.toggle('liked'); button.innerHTML = `${sent ? '♥' : '♡'} <span>${sent ? 'Kindness sent' : 'Send kindness'}</span>`; }));
  document.querySelectorAll('[data-resource]').forEach((button) => button.addEventListener('click', () => toast('This resource section is a design preview; verified content comes next.')));
  window.addEventListener('resize', () => { if (!views.home.hidden) resizeTree(); if (globe && !views.globe.hidden) openGlobe(); });
  const firstTab = (location.hash || '#home').slice(1);
  showTab(views[firstTab] ? firstTab : 'home');
  resizeTree(); requestAnimationFrame(renderTree);
})();
