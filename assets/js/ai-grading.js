/* Funkymon — AI Digital Grading (front-end demo)
 *
 * Front + back upload → multi-stage analysis pipeline → grade result
 * → user can delete, save & grade another, or save to collection.
 *
 * Saved cards live in localStorage and are rendered in a collection
 * section beneath the grading card. Each entry stores the captured
 * data-URLs of both photos, the per-criterion scores, the overall
 * grade and the PSA bucket.
 *
 * Scores are deterministic per uploaded image so reproducible by demo.
 *
 * NOTE: this is a static-frontend simulation, NOT a real ML model.
 * Production grading happens at PSA / CGC / TAG.
 */
(function () {
  const CRITERIA = ['centering', 'surface', 'corners', 'edges'];
  const COLLECTION_KEY = 'funkymon.grading.collection';

  // ===========================================================================
  // Collection persistence
  // ===========================================================================
  function readCollection() {
    try {
      const raw = localStorage.getItem(COLLECTION_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }
  function writeCollection(items) {
    try { localStorage.setItem(COLLECTION_KEY, JSON.stringify(items)); } catch (e) {}
  }

  // Convert a File to a compressed data URL so localStorage doesn't bloat too much.
  function fileToDataUrl(file, maxDim) {
    return new Promise(function (resolve) {
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const ratio = img.width / img.height;
          const dim = maxDim || 600;
          let w, h;
          if (ratio >= 1) { w = Math.min(dim, img.width); h = w / ratio; }
          else            { h = Math.min(dim, img.height); w = h * ratio; }
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(w);
          canvas.height = Math.round(h);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = function () { resolve(reader.result); };
        img.src = reader.result;
      };
      reader.onerror = function () { resolve(''); };
      reader.readAsDataURL(file);
    });
  }

  // ===========================================================================
  // Main init
  // ===========================================================================
  function init() {
    const root = document.querySelector('[data-ai-grading]');
    if (!root) return;

    const fileFront = root.querySelector('[data-grading-file="front"]');
    const fileBack  = root.querySelector('[data-grading-file="back"]');
    const previewFront = root.querySelector('[data-grading-preview="front"]');
    const previewBack  = root.querySelector('[data-grading-preview="back"]');
    const analyzeBtn = root.querySelector('[data-grading-analyze]');
    const resetBtn   = root.querySelector('[data-grading-reset]');
    const progress = root.querySelector('[data-grading-progress]');
    const result   = root.querySelector('[data-grading-result]');
    const lockOverlay = root.querySelector('[data-grading-lock]');

    // Demo is free for everyone — hide the lock entirely.
    if (lockOverlay) lockOverlay.hidden = true;

    // Track the most recent grading result so save/delete can act on it
    let pendingResult = null;

    function preview(input, target) {
      input.addEventListener('change', function () {
        const file = input.files && input.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        target.innerHTML = '<img src="' + url + '" alt="" />';
        target.classList.add('has-image');
        // Add has-image to the upload-tile label too so the CSS rules hiding
        // the inner overlay actually match.
        const tile = target.closest('.upload-tile');
        if (tile) tile.classList.add('has-image');
        maybeEnableAnalyze();
      });
    }
    if (fileFront && previewFront) preview(fileFront, previewFront);
    if (fileBack && previewBack) preview(fileBack, previewBack);

    function maybeEnableAnalyze() {
      if (!analyzeBtn) return;
      const hasFront = !!(fileFront && fileFront.files && fileFront.files[0]);
      const hasBack  = !!(fileBack  && fileBack.files  && fileBack.files[0]);
      analyzeBtn.disabled = !(hasFront && hasBack);
      // Update the hint text to point at what's still missing.
      const hint = root.querySelector('[data-grading-hint]');
      if (hint) {
        const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
        if (hasFront && hasBack) {
          hint.textContent = lang === 'nl' ? 'Klaar — klik "Analyseer kaart"' : 'Ready — click "Analyse card"';
          hint.classList.add('grading-hint--ready');
        } else if (hasFront) {
          hint.textContent = lang === 'nl' ? 'Upload nog de achterkant' : 'Upload the back to continue';
          hint.classList.remove('grading-hint--ready');
        } else if (hasBack) {
          hint.textContent = lang === 'nl' ? 'Upload nog de voorkant' : 'Upload the front to continue';
          hint.classList.remove('grading-hint--ready');
        } else {
          hint.textContent = lang === 'nl' ? 'Upload voor- en achterkant om te starten' : 'Upload front and back to start';
          hint.classList.remove('grading-hint--ready');
        }
      }
    }
    maybeEnableAnalyze();

    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', function () {
        const hasFront = fileFront && fileFront.files && fileFront.files[0];
        const hasBack = fileBack && fileBack.files && fileBack.files[0];
        if (!hasFront || !hasBack) return;
        runAnalysis();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', clearUploads);
    }

    function clearUploads() {
      if (fileFront) fileFront.value = '';
      if (fileBack)  fileBack.value  = '';
      if (previewFront) { previewFront.innerHTML = ''; previewFront.classList.remove('has-image'); }
      if (previewBack)  { previewBack.innerHTML  = ''; previewBack.classList.remove('has-image'); }
      root.querySelectorAll('.upload-tile.has-image').forEach(function (t) { t.classList.remove('has-image'); });
      if (result)   result.hidden = true;
      if (progress) progress.hidden = true;
      if (analyzeBtn) analyzeBtn.disabled = true;
      pendingResult = null;
    }

    // === Result action buttons ===
    const discardBtn = root.querySelector('[data-grading-discard]');
    const saveNewBtn = root.querySelector('[data-grading-save-new]');
    const saveBtn    = root.querySelector('[data-grading-save]');
    if (discardBtn) discardBtn.addEventListener('click', function () { clearUploads(); scrollTo(root); });
    if (saveNewBtn) saveNewBtn.addEventListener('click', function () { saveCurrent().then(function () { clearUploads(); scrollTo(root); }); });
    if (saveBtn)    saveBtn.addEventListener('click',    function () { saveCurrent().then(function () { clearUploads(); scrollTo(document.querySelector('.collection-section')); }); });

    async function saveCurrent() {
      if (!pendingResult) return;
      // Convert files to compressed data URLs for persistence
      const [frontUrl, backUrl] = await Promise.all([
        fileToDataUrl(pendingResult._frontFile, 480),
        fileToDataUrl(pendingResult._backFile, 480)
      ]);
      const entry = {
        id: 'g_' + (pendingResult.seed) + '_' + readCollection().length,
        front: frontUrl,
        back:  backUrl,
        scores: pendingResult.scores,
        notes:  pendingResult.notes,
        overall: pendingResult.overall,
        bucket: pendingResult.bucket,
        confidence: pendingResult.confidence
      };
      const items = readCollection();
      items.push(entry);
      writeCollection(items);
      renderCollection();
      showToast(translate('grading.toast.saved'));
    }

    function scrollTo(el) { if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

    // === Analysis ===
    function runAnalysis() {
      if (!progress || !result) return;
      progress.hidden = false;
      result.hidden = true;
      const bar = progress.querySelector('[data-grading-bar]');
      const status = progress.querySelector('[data-grading-status]');

      // 7 stages, each taking 1.1–2.0s — deliberately unhurried so it feels thorough.
      const steps = [
        { pct: 12,  key: 'grading.progress.upload' },
        { pct: 26,  key: 'grading.progress.align' },
        { pct: 42,  key: 'grading.progress.centering' },
        { pct: 58,  key: 'grading.progress.surface' },
        { pct: 72,  key: 'grading.progress.corners' },
        { pct: 86,  key: 'grading.progress.edges' },
        { pct: 100, key: 'grading.progress.score' }
      ];
      let i = 0;
      function next() {
        if (i >= steps.length) return finish();
        const step = steps[i++];
        if (bar) bar.style.width = step.pct + '%';
        if (status) {
          status.setAttribute('data-i18n', step.key);
          if (window.FunkymonI18n) {
            const lang = window.FunkymonI18n.getLang();
            window.FunkymonI18n.setLang(lang);
          }
        }
        setTimeout(next, 1100 + Math.random() * 900);
      }

      function finish() {
        const ff = fileFront.files[0];
        const bf = fileBack.files[0];
        const seed = hashSeed(
          (ff ? ff.name + ff.size + ff.lastModified : '') +
          (bf ? bf.name + bf.size + bf.lastModified : '')
        );

        // Score range 8.4–10.0, deterministic per seed.
        const scores = {};
        CRITERIA.forEach(function (k, idx) {
          const v = 8.4 + (rand(seed + idx * 17) * 1.6);
          scores[k] = Math.min(10, Math.round(v * 10) / 10);
        });

        const lr = centeringOffset(scores.centering, seed + 101);
        const tb = centeringOffset(scores.centering, seed + 202);
        const notes = {
          centering: 'L/R ' + lr[0] + '/' + lr[1] + ' · T/B ' + tb[0] + '/' + tb[1],
          surface:   surfaceNote(scores.surface),
          corners:   cornersNote(scores.corners),
          edges:     edgesNote(scores.edges)
        };

        // PSA-style overall — weighted toward weakest sub-grade. 1 decimal precision.
        const sub = [scores.centering, scores.surface, scores.corners, scores.edges];
        const sum = sub.reduce(function (s, v) { return s + v; }, 0);
        const lowest = Math.min.apply(null, sub);
        const overallRaw = (sum / 4) * 0.7 + lowest * 0.3;
        const overall = Math.min(10, Math.round(overallRaw * 10) / 10);

        // Confidence
        const variance = stdev(sub);
        const confidence = Math.round(Math.max(76, Math.min(99, 100 - variance * 10)));

        progress.hidden = true;
        result.hidden = false;

        result.querySelectorAll('[data-grading-score]').forEach(function (el) {
          const k = el.getAttribute('data-grading-score');
          if (k === 'overall') el.textContent = overall.toFixed(1);
          else if (scores[k] != null) el.textContent = scores[k].toFixed(1);
        });
        result.querySelectorAll('[data-grading-bar-value]').forEach(function (el) {
          const k = el.getAttribute('data-grading-bar-value');
          const v = k === 'overall' ? overall : scores[k];
          if (v != null) el.style.width = (v * 10) + '%';
        });
        result.querySelectorAll('[data-grading-note]').forEach(function (el) {
          const k = el.getAttribute('data-grading-note');
          if (notes[k]) el.textContent = notes[k];
        });

        const bucket = gradeBucket(overall);
        const overallEl = result.querySelector('[data-grading-overall-grade]');
        if (overallEl) overallEl.textContent = bucket;
        const confEl = result.querySelector('[data-grading-confidence]');
        if (confEl) confEl.textContent = confidence + '%';

        const thumbs = result.querySelector('[data-grading-thumbs]');
        if (thumbs) {
          const frontUrl = ff ? URL.createObjectURL(ff) : '';
          const backUrl = bf ? URL.createObjectURL(bf) : '';
          thumbs.innerHTML =
            '<figure><img src="' + frontUrl + '" alt=""><figcaption data-i18n="grading.upload.front">Front</figcaption></figure>' +
            '<figure><img src="' + backUrl + '" alt=""><figcaption data-i18n="grading.upload.back">Back</figcaption></figure>';
          if (window.FunkymonI18n) window.FunkymonI18n.setLang(window.FunkymonI18n.getLang());
        }

        pendingResult = {
          seed: seed,
          scores: scores,
          notes: notes,
          overall: overall,
          bucket: bucket,
          confidence: confidence,
          _frontFile: ff,
          _backFile: bf
        };
      }
      next();
    }

    // === Collection rendering ===
    const grid = document.querySelector('[data-collection-grid]');
    const empty = document.querySelector('[data-collection-empty]');
    const clearBtn = document.querySelector('[data-collection-clear]');

    function renderCollection() {
      const items = readCollection();
      if (!grid || !empty) return;
      if (items.length === 0) {
        empty.hidden = false;
        grid.hidden = true;
        grid.innerHTML = '';
        if (clearBtn) clearBtn.hidden = true;
        return;
      }
      empty.hidden = true;
      grid.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
      grid.innerHTML = items.map(function (e) {
        return [
          '<article class="collection-card" data-collection-id="', e.id, '">',
            '<div class="collection-card__images">',
              '<img src="', e.front, '" alt="">',
              '<img src="', e.back,  '" alt="">',
            '</div>',
            '<div class="collection-card__body">',
              '<div class="collection-card__grade">', e.overall.toFixed(1), '</div>',
              '<div class="collection-card__meta">',
                '<div class="collection-card__bucket">', e.bucket, '</div>',
                '<div class="collection-card__date">', formatScoresShort(e.scores), '</div>',
              '</div>',
              '<button type="button" class="collection-card__remove" data-collection-remove="', e.id, '" aria-label="Remove">×</button>',
            '</div>',
          '</article>'
        ].join('');
      }).join('');
    }

    function formatScoresShort(s) {
      return 'C ' + s.centering.toFixed(1) +
             ' · S ' + s.surface.toFixed(1) +
             ' · Co ' + s.corners.toFixed(1) +
             ' · E ' + s.edges.toFixed(1);
    }

    if (grid) {
      grid.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-collection-remove]');
        if (!btn) return;
        const id = btn.getAttribute('data-collection-remove');
        const items = readCollection().filter(function (i) { return i.id !== id; });
        writeCollection(items);
        renderCollection();
        showToast(translate('grading.toast.removed'));
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm(translate('grading.toast.removed'))) return;
        writeCollection([]);
        renderCollection();
      });
    }

    renderCollection();

    // === Toast ===
    function showToast(text) {
      const toast = document.querySelector('[data-grading-toast]');
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add('is-visible');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(function () { toast.classList.remove('is-visible'); }, 1800);
    }
  }

  // ===========================================================================
  // Helpers
  // ===========================================================================
  function translate(key) {
    const dict = {
      'grading.toast.saved':   { en: 'Saved to your collection',   nl: 'Opgeslagen in je collectie' },
      'grading.toast.removed': { en: 'Removed from collection',    nl: 'Verwijderd uit collectie' }
    };
    const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
    return (dict[key] && dict[key][lang]) || key;
  }

  function lang() {
    return (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
  }

  function centeringOffset(score, seed) {
    const base = Math.max(0, (10 - score) * 5);
    const jitter = (rand(seed) - 0.5) * 3;
    const delta = Math.max(0, Math.min(15, Math.round(base + jitter)));
    const a = 50 + delta;
    const b = 100 - a;
    return a >= b ? [a, b] : [b, a];
  }

  function surfaceNote(score) {
    if (lang() === 'nl') {
      if (score >= 9.7) return 'Schoon oppervlak · geen detecteerbare imperfecties';
      if (score >= 9.0) return 'Schoon oppervlak · holofoil intact';
      if (score >= 8.5) return 'Vrijwel schoon · zeer lichte sporen onder licht';
      if (score >= 8.0) return 'Lichte gebruikssporen zichtbaar onder hoek';
      return 'Aantal lichte krasjes of micro-print spots';
    }
    if (score >= 9.7) return 'Clean surface · no detectable imperfections';
    if (score >= 9.0) return 'Clean surface · holofoil intact';
    if (score >= 8.5) return 'Near-clean · very light marks under angled light';
    if (score >= 8.0) return 'Light handling visible under angled light';
    return 'A few light scratches or micro print spots';
  }
  function cornersNote(score) {
    if (lang() === 'nl') {
      if (score >= 9.7) return 'Alle 4 hoeken scherp · PSA 10-waardig';
      if (score >= 9.0) return 'Alle 4 hoeken scherp';
      if (score >= 8.5) return 'Vrijwel scherpe hoeken · zeer lichte sleet op 1 hoek';
      if (score >= 8.0) return '1-2 hoeken met lichte sleet';
      return 'Meerdere hoeken met zichtbare slijtage';
    }
    if (score >= 9.7) return 'All 4 corners sharp · PSA 10 candidate';
    if (score >= 9.0) return 'All 4 corners sharp';
    if (score >= 8.5) return 'Near-sharp corners · very light wear on 1 corner';
    if (score >= 8.0) return '1-2 corners show light wear';
    return 'Multiple corners with visible wear';
  }
  function edgesNote(score) {
    if (lang() === 'nl') {
      if (score >= 9.7) return 'Strakke randen · geen detecteerbare witte plekken';
      if (score >= 9.0) return 'Strakke randen · geen witte plekken';
      if (score >= 8.5) return 'Vrijwel strakke randen · 1 minimaal puntje';
      if (score >= 8.0) return 'Enkele witte puntjes langs de randen';
      return 'Meerdere kleine witte plekjes';
    }
    if (score >= 9.7) return 'Crisp edges · no detectable whitening';
    if (score >= 9.0) return 'Crisp edges · no whitening';
    if (score >= 8.5) return 'Near-crisp edges · one minor mark';
    if (score >= 8.0) return 'A few whitening dots along edges';
    return 'Several small whitening marks';
  }

  function gradeBucket(overall) {
    if (overall >= 9.75) return 'Gem Mint 10';
    if (overall >= 9.25) return 'Mint+ 9.5';
    if (overall >= 8.75) return 'Mint 9';
    if (overall >= 8.25) return 'NM-MT+ 8.5';
    if (overall >= 7.75) return 'NM-MT 8';
    if (overall >= 7)    return 'NM 7';
    return 'EX-MT 6';
  }

  function hashSeed(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
    return Math.abs(h) % 100000;
  }
  function rand(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }
  function stdev(arr) {
    const m = arr.reduce(function (s, v) { return s + v; }, 0) / arr.length;
    const sq = arr.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / arr.length;
    return Math.sqrt(sq);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
