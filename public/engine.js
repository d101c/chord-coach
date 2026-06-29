/* ============================================================
   Chord Coach — moteur (théorie + audio), sans dépendance UI
   Exporté sur window.Engine
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------- Théorie : notes & qualités ---------- */
  const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

  // templates de pitch-classes (index 0 = fondamentale)
  const QUAL = {
    maj:  { label: "",     tpl: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0] },
    min:  { label: "m",    tpl: [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0] },
    dom7: { label: "7",    tpl: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0] },
    maj7: { label: "maj7", tpl: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1] },
    min7: { label: "m7",   tpl: [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0] },
  };
  const QUAL_ORDER = ["maj", "min", "dom7", "min7", "maj7"];

  const pcmod = (n) => ((n % 12) + 12) % 12;
  function chordName(rootPc, qual) { return NOTES[pcmod(rootPc)] + QUAL[qual].label; }

  /* ---------- Styles : progressions populaires (relatif à l'accord joué) ---------- */
  const STYLES = {
    Pop:     { maj: [[7, "maj", "V"], [9, "min", "vi"], [5, "maj", "IV"]],
               min: [[3, "maj", "♭III"], [8, "maj", "♭VI"], [10, "maj", "♭VII"]] },
    Folk:    { maj: [[5, "maj", "IV"], [7, "maj", "V"], [0, "maj", "I"]],
               min: [[5, "min", "iv"], [7, "min", "v"], [10, "maj", "♭VII"]] },
    Blues:   { maj: [[5, "dom7", "IV7"], [7, "dom7", "V7"], [0, "dom7", "I7"]],
               min: [[5, "min7", "iv7"], [7, "dom7", "V7"], [0, "min7", "i7"]] },
    Jazz:    { maj: [[2, "min7", "ii"], [7, "dom7", "V7"], [9, "min7", "vi"], [5, "maj7", "IVΔ"]],
               min: [[2, "min7", "iiø"], [7, "dom7", "V7"], [8, "maj7", "♭VIΔ"], [5, "min7", "iv"]] },
    Rock:    { maj: [[10, "maj", "♭VII"], [5, "maj", "IV"], [7, "maj", "V"], [9, "min", "vi"]],
               min: [[8, "maj", "♭VI"], [10, "maj", "♭VII"], [5, "min", "iv"], [7, "min", "v"]] },
    Ballade: { maj: [[9, "min", "vi"], [5, "maj", "IV"], [7, "maj", "V"], [4, "min", "iii"]],
               min: [[8, "maj", "♭VI"], [5, "min", "iv"], [3, "maj", "♭III"], [7, "min", "v"]] },
  };

  function suggest(rootPc, qual, style) {
    const isMinor = qual === "min" || qual === "min7";
    const set = (STYLES[style] || STYLES.Pop)[isMinor ? "min" : "maj"];
    return set.map(([semi, q, roman]) => {
      const pc = pcmod(rootPc + semi);
      return { rootPc: pc, qual: q, roman, name: chordName(pc, q), frets: fingering(pc, q).frets };
    });
  }

  /* ---------- Doigtés : accords ouverts + barrés générés (formes E/A) ---------- */
  const OPEN = {
    "C": [-1, 3, 2, 0, 1, 0], "Cmaj7": [-1, 3, 2, 0, 0, 0], "C7": [-1, 3, 2, 3, 1, 0],
    "D": [-1, -1, 0, 2, 3, 2], "Dm": [-1, -1, 0, 2, 3, 1], "D7": [-1, -1, 0, 2, 1, 2],
    "Dmaj7": [-1, -1, 0, 2, 2, 2], "Dm7": [-1, -1, 0, 2, 1, 1],
    "E": [0, 2, 2, 1, 0, 0], "Em": [0, 2, 2, 0, 0, 0], "E7": [0, 2, 0, 1, 0, 0],
    "Emaj7": [0, 2, 1, 1, 0, 0], "Em7": [0, 2, 0, 0, 0, 0],
    "F": [1, 3, 3, 2, 1, 1], "Fmaj7": [-1, -1, 3, 2, 1, 0],
    "G": [3, 2, 0, 0, 0, 3], "G7": [3, 2, 0, 0, 0, 1], "Gmaj7": [3, 2, 0, 0, 0, 2],
    "A": [-1, 0, 2, 2, 2, 0], "Am": [-1, 0, 2, 2, 1, 0], "A7": [-1, 0, 2, 0, 2, 0],
    "Amaj7": [-1, 0, 2, 1, 2, 0], "Am7": [-1, 0, 2, 0, 1, 0],
    "B7": [-1, 2, 1, 2, 0, 2],
  };
  const ESHAPE = { maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0], dom7: [0, 2, 0, 1, 0, 0], maj7: [0, 2, 1, 1, 0, 0], min7: [0, 2, 0, 0, 0, 0] };
  const ASHAPE = { maj: [-1, 0, 2, 2, 2, 0], min: [-1, 0, 2, 2, 1, 0], dom7: [-1, 0, 2, 0, 2, 0], maj7: [-1, 0, 2, 1, 2, 0], min7: [-1, 0, 2, 0, 1, 0] };
  const E_PC = 4, A_PC = 9;

  function fingering(rootPc, qual) {
    const name = chordName(rootPc, qual);
    if (OPEN[name]) return { frets: OPEN[name], open: true };
    const fE = pcmod(rootPc - E_PC);
    const fA = pcmod(rootPc - A_PC);
    let base, shape;
    if (fE > 0 && (fE <= fA || fA === 0)) { base = fE; shape = ESHAPE[qual]; }
    else { base = fA === 0 ? 12 : fA; shape = ASHAPE[qual]; }
    const frets = shape.map((v) => (v < 0 ? -1 : v + base));
    return { frets, open: false };
  }

  /* ---------- Détection d'accord par chromagramme ---------- */
  function cosine(a, b) {
    let d = 0, na = 0, nb = 0;
    for (let i = 0; i < 12; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return d / (Math.sqrt(na * nb) + 1e-9);
  }
  function pcFromFreq(f) { const midi = Math.round(69 + 12 * Math.log2(f / 440)); return pcmod(midi); }

  function detectChord(chroma) {
    let best = { score: -1, rootPc: 0, qual: "maj" };
    for (let root = 0; root < 12; root++) {
      const rot = new Array(12);
      for (let i = 0; i < 12; i++) rot[i] = chroma[(i + root) % 12];
      for (const q of QUAL_ORDER) {
        const sc = cosine(rot, QUAL[q].tpl) - (q === "maj" || q === "min" ? 0 : 0.02);
        if (sc > best.score) best = { score: sc, rootPc: root, qual: q };
      }
    }
    return best;
  }

  /* ---------- Détection de hauteur (accordeur) : autocorrélation + interpolation ---------- */
  // d'après le ACF normalisé (type ACF2+/MPM simplifié), robuste pour une note seule
  // Lags bornés à la plage de fréquences guitare → ~1,4 M ops/frame (vs 268 M),
  // sans copie de buffer. Premier pic "fort" pour favoriser la fondamentale.
  function autoCorrelate(buf, sampleRate, minF, maxF) {
    minF = minF || 65; maxF = maxF || 1320;
    const SIZE = buf.length;
    let rms = 0;
    for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.006) return { freq: -1, rms }; // trop faible / silence

    // fenêtre utile : on rogne les extrémités sous un seuil (bornes, pas de copie)
    let r1 = 0, r2 = SIZE - 1, thres = 0.2;
    for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
    for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
    const n = r2 - r1;

    const minLag = Math.max(2, Math.floor(sampleRate / maxF));
    const maxLag = Math.min(n - 2, Math.ceil(sampleRate / minF));
    if (maxLag <= minLag) return { freq: -1, rms };

    const c = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      for (let i = 0; i < n - lag; i++) sum += buf[r1 + i] * buf[r1 + i + lag];
      c[lag] = sum;
    }

    // sortir de la zone de forte corrélation à court lag : premier creux,
    // puis pic maximal au-delà (= période fondamentale, pas un multiple)
    let d = minLag;
    while (d < maxLag && c[d] > c[d + 1]) d++;
    let maxval = -1, T0 = d;
    for (let lag = d; lag <= maxLag; lag++) if (c[lag] > maxval) { maxval = c[lag]; T0 = lag; }
    if (maxval <= 0 || T0 <= minLag) return { freq: -1, rms };

    // interpolation parabolique pour affiner le pic
    const x1 = c[T0 - 1] || 0, x2 = c[T0], x3 = c[T0 + 1] || 0;
    const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
    if (a) T0 = T0 - bb / (2 * a);

    return { freq: sampleRate / T0, rms };
  }

  const A4 = 440;
  function noteFromFreq(freq) {
    const midi = 69 + 12 * Math.log2(freq / A4);
    const midiRound = Math.round(midi);
    const cents = Math.round((midi - midiRound) * 100);
    const name = NOTES[pcmod(midiRound)];
    const octave = Math.floor(midiRound / 12) - 1;
    return { name, octave, cents, midi: midiRound };
  }

  // cordes standard EADGBE avec fréquences de référence
  const STRINGS = [
    { label: "E", name: "E", octave: 2, freq: 82.41 },
    { label: "A", name: "A", octave: 2, freq: 110.0 },
    { label: "D", name: "D", octave: 3, freq: 146.83 },
    { label: "G", name: "G", octave: 3, freq: 196.0 },
    { label: "B", name: "B", octave: 3, freq: 246.94 },
    { label: "e", name: "E", octave: 4, freq: 329.63 },
  ];
  function nearestString(freq) {
    let best = null, bestCents = Infinity;
    for (const s of STRINGS) {
      const cents = Math.abs(1200 * Math.log2(freq / s.freq));
      if (cents < bestCents) { bestCents = cents; best = s; }
    }
    return { string: best, cents: bestCents };
  }

  /* ---------- Gestionnaire micro partagé (mode accord <-> accordeur) ---------- */
  function createMic() {
    let ctx, stream, tunerAnalyser, chordAnalyser, freqData, timeData, raf, running = false, mode = "chord";
    const listeners = {};
    const on = (ev, cb) => { listeners[ev] = cb; };
    const emit = (ev, d) => { if (listeners[ev]) listeners[ev](d); };

    // état de stabilité pour les accords (lissage réduit pour la réactivité)
    let chromaSmooth = new Array(12).fill(0), stableCount = 0, lastKey = null;
    const SMOOTH = 0.6, MIN_LEVEL = 0.012, STABLE_FRAMES = 3, CONF_THRESH = 0.62;

    async function start(initialMode) {
      mode = initialMode || mode;
      ctx = new (global.AudioContext || global.webkitAudioContext)();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const src = ctx.createMediaStreamSource(stream);
      // accordeur : buffer court (≈46 ms) → latence faible + autocorrélation légère
      tunerAnalyser = ctx.createAnalyser();
      tunerAnalyser.fftSize = 2048;
      tunerAnalyser.smoothingTimeConstant = 0;
      // accords : FFT plus fine pour le chroma, lissage court
      chordAnalyser = ctx.createAnalyser();
      chordAnalyser.fftSize = 8192;
      chordAnalyser.smoothingTimeConstant = 0.15;
      freqData = new Float32Array(chordAnalyser.frequencyBinCount);
      timeData = new Float32Array(tunerAnalyser.fftSize);
      src.connect(tunerAnalyser);
      src.connect(chordAnalyser);
      running = true;
      emit("start");
      loop();
    }

    function setMode(m) { mode = m; chromaSmooth.fill(0); stableCount = 0; lastKey = null; }

    function loop() {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (mode === "tuner") tickTuner(); else tickChord();
    }

    function tickChord() {
      chordAnalyser.getFloatFrequencyData(freqData);
      const sr = ctx.sampleRate, N = chordAnalyser.fftSize, half = freqData.length;
      const chroma = new Array(12).fill(0);
      let energy = 0, cnt = 0;
      for (let i = 1; i < half; i++) {
        const f = (i * sr) / N;
        if (f < 70) continue; if (f > 1200) break;
        const mag = Math.pow(10, freqData[i] / 20);
        chroma[pcFromFreq(f)] += mag; energy += mag; cnt++;
      }
      const level = cnt ? Math.min(1, (energy / cnt) * 40) : 0;
      emit("level", level);
      if (level < MIN_LEVEL) { stableCount = 0; emit("chordSearching", { clear: true }); return; }
      const mx = Math.max(...chroma, 1e-9);
      for (let i = 0; i < 12; i++) chromaSmooth[i] = chromaSmooth[i] * SMOOTH + (chroma[i] / mx) * (1 - SMOOTH);
      const det = detectChord(chromaSmooth);
      emit("conf", Math.max(0, det.score));
      if (det.score < CONF_THRESH) { stableCount = 0; emit("chordSearching", {}); return; }
      const key = det.rootPc + "_" + det.qual;
      if (key === lastKey) stableCount++; else { stableCount = 1; lastKey = key; }
      if (stableCount === STABLE_FRAMES) emit("chord", { rootPc: det.rootPc, qual: det.qual, conf: det.score, name: chordName(det.rootPc, det.qual) });
    }

    function tickTuner() {
      tunerAnalyser.getFloatTimeDomainData(timeData);
      const { freq, rms } = autoCorrelate(timeData, ctx.sampleRate, 65, 1320);
      emit("level", Math.min(1, rms * 6));
      if (freq < 0 || freq < 60 || freq > 1300) { emit("pitch", { clear: true }); return; }
      const note = noteFromFreq(freq);
      const near = nearestString(freq);
      emit("pitch", { freq, note, nearestString: near.string, stringCents: near.cents });
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close();
      emit("stop");
    }

    return { start, stop, setMode, on, get running() { return running; }, get mode() { return mode; } };
  }

  global.Engine = {
    NOTES, QUAL, STYLES, STRINGS,
    chordName, suggest, fingering, detectChord,
    autoCorrelate, noteFromFreq, nearestString, createMic,
  };
})(window);
