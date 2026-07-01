/* ============================================================
   Chord Coach — UI (branche le moteur sur la peau "Brownface")
   ============================================================ */
(function () {
  "use strict";
  const E = window.Engine;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const haptic = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  /* ---------- i18n : français si la langue du navigateur est le français, anglais sinon ---------- */
  //  override manuel possible via ?lang=fr|en (sinon on suit la langue du navigateur)
  const langParam = new URLSearchParams(location.search).get("lang");
  const LANG = (langParam === "fr" || langParam === "en") ? langParam
    : ((navigator.language || navigator.userLanguage || "").toLowerCase().startsWith("fr") ? "fr" : "en");
  const STR = {
    fr: {
      metaDesc: "Accordeur de précision et coach d'accords pour guitare. Branche l'oreille, joue, l'ampli répond.",
      micNote: "Le micro répond mieux corde par corde, près du sillet.",
      ear: "OREILLE", manual: "MANUEL",
      chordHint: "joue ou choisis un accord",
      nextLabel: "ENCHAÎNEMENTS",
      playToSee: "Joue un accord pour voir la suite.",
      installPrompt: "Installer Chord Coach sur l'écran d'accueil ?",
      installYes: "INSTALLER", gotIt: "J'AI COMPRIS", installTitle: "Installer Chord Coach",
      listening: "ÉCOUTE…", plugPlay: "BRANCHE & JOUE UNE CORDE",
      inTune: "ACCORDÉ", tuneUp: "MONTE (TENDS)", tuneDown: "DESCENDS (DÉTENDS)",
      powerOn: "METTRE SOUS TENSION", powerOff: "COUPER",
      lampListening: "À L'ÉCOUTE", lampStandby: "HORS TENSION",
      picked: "choisi", detected: (n) => `détecté ${n}%`,
      micErr: (m) => "Micro indisponible : " + m + ". Utilise MANUEL pour les accords.",
      installTipIOS: "Astuce : ajoute Chord Coach à ton écran d'accueil", seeHow: "VOIR COMMENT",
      styles: { Ballade: "Ballade" },
      guideIOS: {
        title: "Ajouter à l'écran d'accueil",
        warn: "Sur iPhone, seule l'app <b>Safari</b> peut installer. Ouvre cette page dans Safari (et non depuis une autre app), puis recommence.",
        steps: (glyph) => [
          `Touche l'icône <b>Partager</b> ${glyph} dans la barre de Safari (en bas sur iPhone, en haut sur iPad).`,
          `Fais défiler le menu puis touche <b>« Sur l'écran d'accueil »</b>.`,
          `Touche <b>Ajouter</b> : l'icône Chord Coach apparaît sur ton écran d'accueil.`,
        ],
      },
      guideAndroid: {
        title: "Installer Chord Coach", warn: "",
        steps: () => [
          "Ouvre le menu <b>⋮</b> de Chrome (en haut à droite).",
          "Touche <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.",
          "Confirme avec <b>Installer</b>.",
        ],
      },
      guideDesktop: {
        title: "Installer Chord Coach", warn: "",
        steps: () => [
          "Dans Chrome ou Edge, clique sur l'icône d'<b>installation</b> à droite de la barre d'adresse (un écran avec une flèche).",
          "Sinon, ouvre le menu <b>⋮</b> puis <b>« Installer Chord Coach »</b>.",
          "Confirme avec <b>Installer</b>.",
        ],
      },
    },
    en: {
      metaDesc: "Precision tuner and chord coach for guitar. Plug in your ear, play, the amp answers.",
      micNote: "The mic responds best one string at a time, near the nut.",
      ear: "EAR", manual: "MANUAL",
      chordHint: "play or pick a chord",
      nextLabel: "NEXT CHORDS",
      playToSee: "Play a chord to see what's next.",
      installPrompt: "Add Chord Coach to your home screen?",
      installYes: "INSTALL", gotIt: "GOT IT", installTitle: "Install Chord Coach",
      listening: "LISTENING…", plugPlay: "PLUG IN & PLAY A STRING",
      inTune: "IN TUNE", tuneUp: "TUNE UP (TIGHTEN)", tuneDown: "TUNE DOWN (LOOSEN)",
      powerOn: "POWER ON", powerOff: "POWER OFF",
      lampListening: "LISTENING", lampStandby: "STANDBY",
      picked: "picked", detected: (n) => `detected ${n}%`,
      micErr: (m) => "Mic unavailable: " + m + ". Use MANUAL for chords.",
      installTipIOS: "Tip: add Chord Coach to your home screen", seeHow: "SEE HOW",
      styles: { Ballade: "Ballad" },
      guideIOS: {
        title: "Add to Home Screen",
        warn: "On iPhone, only the <b>Safari</b> app can install. Open this page in Safari (not from another app), then try again.",
        steps: (glyph) => [
          `Tap the <b>Share</b> icon ${glyph} in the Safari bar (bottom on iPhone, top on iPad).`,
          `Scroll the menu, then tap <b>“Add to Home Screen”</b>.`,
          `Tap <b>Add</b>: the Chord Coach icon appears on your home screen.`,
        ],
      },
      guideAndroid: {
        title: "Install Chord Coach", warn: "",
        steps: () => [
          "Open Chrome’s <b>⋮</b> menu (top right).",
          "Tap <b>“Install app”</b> or <b>“Add to Home screen”</b>.",
          "Confirm with <b>Install</b>.",
        ],
      },
      guideDesktop: {
        title: "Install Chord Coach", warn: "",
        steps: () => [
          "In Chrome or Edge, click the <b>install</b> icon on the right of the address bar (a screen with an arrow).",
          "Otherwise, open the <b>⋮</b> menu, then <b>“Install Chord Coach”</b>.",
          "Confirm with <b>Install</b>.",
        ],
      },
    },
  };
  const L = STR[LANG];
  const t = (k) => L[k];
  const styleLabel = (s) => (L.styles && L.styles[s]) || s;

  // applique la langue tout de suite (le script est en fin de <body> : le DOM est prêt),
  // AVANT les overrides de plateforme (iOS/Android) qui personnalisent certains libellés.
  (function applyI18n() {
    document.documentElement.lang = LANG;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = t("metaDesc");
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (v != null) el.textContent = v; });
  })();

  /* ---------- diagramme d'accord (SVG thémé) ---------- */
  function diagram(frets, size) {
    const sm = size === "sm";
    const W = sm ? 104 : 138, H = sm ? 120 : 168, nF = 5;
    const padL = sm ? 13 : 18, padR = sm ? 9 : 12, padT = sm ? 20 : 26, padB = 10;
    const gw = W - padL - padR, gh = H - padT - padB, cs = gw / 5, fs = gh / nF;
    const played = frets.filter((f) => f > 0);
    const maxF = played.length ? Math.max(...played) : 1;
    const minF = played.length ? Math.min(...played) : 1;
    const base = maxF <= 4 ? 1 : minF, off = base - 1;
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    if (base === 1) s += `<rect class="nut" x="${padL}" y="${padT - 3}" width="${gw}" height="4" rx="1.5"/>`;
    else s += `<text x="${padL - 9}" y="${padT + fs * 0.7}" font-family="Space Mono,monospace" font-size="10" text-anchor="middle">${base}</text>`;
    for (let i = 0; i <= nF; i++) { const y = padT + i * fs;
      s += `<line class="wire" x1="${padL}" y1="${y}" x2="${padL + gw}" y2="${y}" stroke-width="1"/>`; }
    for (let i = 0; i < 6; i++) { const x = padL + i * cs;
      s += `<line class="wire" x1="${x}" y1="${padT}" x2="${x}" y2="${padT + gh}" stroke-width="1"/>`; }
    for (let i = 0; i < 6; i++) { const f = frets[i], x = padL + i * cs;
      if (f < 0) s += `<text class="mute" x="${x}" y="${padT - 7}" font-size="11" text-anchor="middle" fill="currentColor">×</text>`;
      else if (f === 0) s += `<circle class="open" cx="${x}" cy="${padT - 9}" r="4" fill="none" stroke-width="1.4"/>`;
      else { const y = padT + (f - off - 0.5) * fs; s += `<circle class="dot" cx="${x}" cy="${y}" r="${sm ? 6 : 7.5}"/>`; }
    }
    return s + "</svg>";
  }

  /* ============================================================
     ACCORDEUR
     ============================================================ */
  const PRESETS = {
    standard: [["E", 82.41], ["A", 110.0], ["D", 146.83], ["G", 196.0], ["B", 246.94], ["e", 329.63]],
    dropd:    [["D", 73.42], ["A", 110.0], ["D", 146.83], ["G", 196.0], ["B", 246.94], ["e", 329.63]],
    dadgad:   [["D", 73.42], ["A", 110.0], ["D", 146.83], ["G", 196.0], ["A", 220.0], ["d", 293.66]],
  };
  let preset = "standard";
  const strobe = $("#strobe");
  const detuneTrack = $(".detune-track");
  const sctx = strobe.getContext("2d");
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let phase = 0, strobeVel = 0, strobeVelTarget = 0, strobeLocked = false, strobeAlive = false;
  let centsSmooth = 0, lockSince = 0, isLocked = false, lastNoteKey = null;

  function sizeStrobe() {
    const w = strobe.clientWidth || 460, h = strobe.clientHeight || 62;
    strobe.width = w * dpr; strobe.height = h * dpr;
  }
  function drawStrobe() {
    requestAnimationFrame(drawStrobe);
    const w = strobe.width, h = strobe.height;
    sctx.clearRect(0, 0, w, h);
    const sw = 30 * dpr;
    // la vitesse rejoint sa cible en douceur → décélération visible vers le "pile accordé"
    strobeVel += (strobeVelTarget - strobeVel) * 0.12;
    if (!strobeLocked) phase += strobeVel;
    const alpha = strobeAlive ? 0.85 : 0.16;
    sctx.fillStyle = strobeLocked ? `rgba(90,200,176,${alpha})` : `rgba(201,162,75,${alpha})`;
    let start = -(((phase % sw) + sw) % sw);
    for (let x = start; x < w; x += sw) sctx.fillRect(x, 0, sw * 0.5, h);
  }

  function buildRail() {
    const rail = $("#stringRail"); rail.innerHTML = "";
    PRESETS[preset].forEach(([nm, hz], i) => {
      const d = document.createElement("div");
      d.className = "pip"; d.dataset.i = i;
      d.innerHTML = `<span class="nm">${nm}</span><span class="hz">${hz.toFixed(1)}</span>`;
      rail.appendChild(d);
    });
  }
  function nearestPreset(freq) {
    let bi = 0, bc = Infinity;
    PRESETS[preset].forEach(([, hz], i) => { const c = Math.abs(1200 * Math.log2(freq / hz)); if (c < bc) { bc = c; bi = i; } });
    return { i: bi, cents: bc };
  }

  function tunerIdle() {
    strobeAlive = false; strobeVel = 0; strobeVelTarget = 0; strobeLocked = false; isLocked = false; lockSince = 0; lastNoteKey = null;
    $("#noteName").innerHTML = "—";
    $("#noteName").classList.remove("lit");
    $("#dirTxt").textContent = micOn ? t("listening") : t("plugPlay");
    $("#direction").className = "direction";
    $("#centsRead").textContent = "·· ¢"; $("#hzRead").textContent = "—— Hz";
    $("#detuneDot").classList.remove("show", "locked");
    detuneTrack.classList.remove("intune");
    $("#tunerPlate").classList.remove("locked");
    $$(".pip").forEach((p) => p.classList.remove("active", "tuned"));
  }

  function onPitch(p) {
    if (p.clear) { strobeAlive = false; strobeVelTarget = 0;
      $("#dirTxt").textContent = t("listening"); $("#direction").className = "direction";
      $("#detuneDot").classList.remove("show");
      detuneTrack.classList.remove("intune");
      $$(".pip").forEach((x) => x.classList.remove("active", "tuned"));
      isLocked = false; strobeLocked = false; lockSince = 0; lastNoteKey = null; return;
    }
    strobeAlive = true;
    // note chromatique affichée + lissage renforcé des cents (mouvement qui glisse, pas saccadé)
    centsSmooth = centsSmooth * 0.8 + p.note.cents * 0.2;
    const c = centsSmooth;
    const key = p.note.name + p.note.octave;
    if (lastNoteKey !== key) { lastNoteKey = key;
      $("#noteName").innerHTML = p.note.name + `<sub>${p.note.octave}</sub>`; }
    $("#centsRead").textContent = (c >= 0 ? "+" : "") + c.toFixed(1) + " ¢";
    $("#hzRead").textContent = p.freq.toFixed(1) + " Hz";

    // vitesse strobo cible (lissée vers 0 dans drawStrobe quand on approche du juste)
    strobeVelTarget = Math.max(-16, Math.min(16, c * 0.9)) * dpr;

    // piste de désaccord (échelle non-linéaire, dilatée près du centre)
    const norm = Math.sign(c) * Math.sqrt(Math.min(1, Math.abs(c) / 50));
    const dot = $("#detuneDot");
    dot.classList.add("show");
    dot.style.left = (50 + norm * 48) + "%";
    dot.style.background = Math.abs(c) <= 4 ? "var(--teal)" : Math.abs(c) <= 15 ? "var(--amber)" : "var(--oxblood)";

    // direction
    const dirEl = $("#direction");
    if (Math.abs(c) <= 4) { dirEl.className = "direction locked"; $("#dirTxt").textContent = t("inTune"); }
    else if (c < 0) { dirEl.className = "direction flat"; $("#dirTxt").textContent = t("tuneUp"); }
    else { dirEl.className = "direction sharp"; $("#dirTxt").textContent = t("tuneDown"); }
    detuneTrack.classList.toggle("intune", Math.abs(c) <= 4);

    // corde la plus proche
    const np = nearestPreset(p.freq);
    $$(".pip").forEach((x, i) => x.classList.toggle("active", i === np.i && !isLocked));

    // verrouillage : in-band 300 ms continu
    const now = performance.now();
    if (Math.abs(c) <= 4) {
      if (!lockSince) lockSince = now;
      if (!isLocked && now - lockSince >= 300) lockEvent(np.i);
    } else if (Math.abs(c) > 8) { lockSince = 0; if (isLocked) unlock(); }
  }

  function lockEvent(stringIdx) {
    isLocked = true; strobeLocked = true; strobeVelTarget = 0;
    $("#noteName").classList.add("lit");
    $("#detuneDot").classList.add("locked");
    $("#detuneDot").style.left = "50%";   // glisse pile au centre quand c'est verrouillé
    $("#tunerPlate").classList.remove("locked"); void $("#tunerPlate").offsetWidth;
    $("#tunerPlate").classList.add("locked");
    $$(".pip").forEach((x, i) => { x.classList.toggle("tuned", i === stringIdx); x.classList.remove("active"); });
    haptic(28);
  }
  function unlock() {
    isLocked = false; strobeLocked = false;
    $("#noteName").classList.remove("lit");
    $("#detuneDot").classList.remove("locked");
    $("#tunerPlate").classList.remove("locked");
  }

  $$("#presets button").forEach((b) => b.addEventListener("click", () => {
    $$("#presets button").forEach((x) => x.classList.remove("on")); b.classList.add("on");
    preset = b.dataset.preset; buildRail();
  }));

  /* ============================================================
     ACCORDS
     ============================================================ */
  let style = "Pop", current = null;

  function setChord(rootPc, qual, meta) {
    current = { rootPc, qual };
    $("#curName").textContent = E.chordName(rootPc, qual);
    $("#curName").classList.toggle("locked", true);
    setTimeout(() => $("#curName").classList.remove("locked"), 360);
    const fg = E.fingering(rootPc, qual);
    $("#curMeta").textContent = (meta || "") + "  " + fg.frets.map((f) => (f < 0 ? "x" : f)).join(" ");
    $("#curBoard").innerHTML = diagram(fg.frets, "lg");
    renderSuggestions();
  }
  function renderSuggestions() {
    const lane = $("#sugLane");
    if (!current) { lane.innerHTML = `<p class="empty">${t("playToSee")}</p>`; $("#sugCtx").textContent = "—"; return; }
    const list = E.suggest(current.rootPc, current.qual, style);
    $("#sugCtx").textContent = `${E.chordName(current.rootPc, current.qual)} → ${style}`;
    lane.innerHTML = list.map((s) =>
      `<div class="sug-card" data-pc="${s.rootPc}" data-q="${s.qual}">
        <div class="cn">${s.name}</div><div class="rm">${s.roman}</div>${diagram(s.frets, "sm")}
        <span class="voicing">${s.frets.map((f) => (f < 0 ? "x" : f)).join(" ")}</span>
      </div>`).join("");
    $$(".sug-card", lane).forEach((c) => c.addEventListener("click", () => {
      haptic(12); setChord(+c.dataset.pc, c.dataset.q, t("picked"));
    }));
  }

  // chips de style
  Object.keys(E.STYLES).forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "chip" + (s === style ? " on" : ""); b.textContent = styleLabel(s);
    b.addEventListener("click", () => { style = s; $$("#styleBar .chip").forEach((x) => x.classList.remove("on")); b.classList.add("on"); renderSuggestions(); });
    $("#styleBar").appendChild(b);
  });

  // sélecteur manuel
  [["C", "maj"], ["G", "maj"], ["D", "maj"], ["A", "maj"], ["E", "maj"], ["F", "maj"],
   ["Am", "min", "A"], ["Em", "min", "E"], ["Dm", "min", "D"], ["Bm", "min", "B"], ["F#m", "min", "F#"], ["Cm", "min", "C"]]
    .forEach(([disp, q, root]) => {
      const pc = E.NOTES.indexOf(root || disp);
      const b = document.createElement("button"); b.textContent = disp;
      b.addEventListener("click", () => setChord(pc, q, t("picked")));
      $("#manualPicker").appendChild(b);
    });
  $$("#inputMode button").forEach((b) => b.addEventListener("click", () => {
    $$("#inputMode button").forEach((x) => x.classList.remove("on")); b.classList.add("on");
    const manual = b.dataset.mode === "manual";
    $("#manualPicker").classList.toggle("show", manual);
    if (manual && micOn) stopMic();
  }));

  /* ============================================================
     MICRO (partagé) + NAVIGATION
     ============================================================ */
  let mic = null, micOn = false, activeView = "view-tune";

  function viewMode() { return activeView === "view-tune" ? "tuner" : "chord"; }

  function bindMic() {
    mic = E.createMic();
    mic.on("level", (l) => { /* niveau dispo si besoin */ });
    mic.on("conf", () => {});
    mic.on("chord", (c) => setChord(c.rootPc, c.qual, t("detected")((c.conf * 100) | 0)));
    mic.on("chordSearching", () => { if (current) {} });
    mic.on("pitch", onPitch);
    mic.on("start", () => { micOn = true; updateMicUI(); });
    mic.on("stop", () => { micOn = false; updateMicUI(); tunerIdle(); });
  }
  async function startMic() {
    if (!mic) bindMic();
    try { await mic.start(viewMode()); }
    catch (e) {
      micOn = false; updateMicUI();
      $("#tuneNote").textContent = t("micErr")(e.message);
      if (activeView === "view-chords") $('#inputMode [data-mode="manual"]').click();
    }
  }
  function stopMic() { if (mic) mic.stop(); }
  function updateMicUI() {
    const onLabel = t("powerOff"), offLabel = t("powerOn");
    $("#tuneListen").textContent = micOn ? onLabel : offLabel;
    $("#tuneListen").classList.toggle("live", micOn && activeView === "view-tune");
    $("#chordListen").textContent = micOn ? onLabel : offLabel;
    $("#chordListen").classList.toggle("live", micOn && activeView === "view-chords");
    $("#chordLamp").classList.toggle("live", micOn && activeView === "view-chords");
    $("#chordState").textContent = micOn && activeView === "view-chords" ? t("lampListening") : t("lampStandby");
    if (!micOn) tunerIdle();
  }
  $("#tuneListen").addEventListener("click", () => micOn ? stopMic() : startMic());
  $("#chordListen").addEventListener("click", () => micOn ? stopMic() : startMic());

  $$(".amp-nav button").forEach((b) => b.addEventListener("click", () => {
    $$(".amp-nav button").forEach((x) => x.classList.remove("on")); b.classList.add("on");
    activeView = b.dataset.view;
    $$(".view").forEach((v) => v.classList.remove("active"));
    $("#" + activeView).classList.add("active");
    if (activeView === "view-tune") sizeStrobe();
    if (micOn && mic) mic.setMode(viewMode());
    updateMicUI();
  }));

  /* ---------- PWA : service worker + invite d'installation ---------- */
  if ("serviceWorker" in navigator) {
    // si une nouvelle version prend la main, recharger une fois pour éviter
    // tout mélange ancien/nouveau code (ne recharge pas à la toute première visite).
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true; location.reload();
    });
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ua = navigator.userAgent || "";
  // override de plateforme pour les tests : ?cctest&plat=ios|android|desktop
  const forcePlat = location.search.includes("cctest")
    ? new URLSearchParams(location.search).get("plat") : null;
  const isIOS = forcePlat ? (forcePlat === "ios" || forcePlat === "iosx")
    : (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
  const isAndroid = forcePlat ? forcePlat === "android" : /android/i.test(ua);
  // vrai Safari iOS uniquement : Chrome(CriOS)/Firefox(FxiOS)/Edge(EdgiOS) et webviews intégrées
  // ne proposent PAS « Sur l'écran d'accueil » ; le vrai Safari porte un jeton « Version/ ».
  const isIOSSafari = () => isIOS && (forcePlat ? forcePlat === "ios"
    : (/Safari/.test(ua) && /Version\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV|Line/.test(ua)));

  // glyphe « Partager » d'iOS (carré + flèche vers le haut) dessiné inline
  const SHARE_GLYPH = '<svg class="ih-glyph" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 15V4m0 0L8.6 7.4M12 4l3.4 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M7.5 10.5H6A1.5 1.5 0 0 0 4.5 12v6.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V12A1.5 1.5 0 0 0 18 10.5h-1.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let deferredPrompt = null;
  const toast = $("#install");
  const help = $("#installHelp");

  // l'installation est une SUGGESTION : une fois écartée (ou le guide consulté),
  // on ne propose plus rien — jamais bloquant, jamais répété.
  const INSTALL_KEY = "cc_install_dismissed";
  const installDismissed = () => { try { return localStorage.getItem(INSTALL_KEY) === "1"; } catch (_) { return false; } };
  const markDismissed = () => { try { localStorage.setItem(INSTALL_KEY, "1"); } catch (_) {} };

  const showToast = () => { if (!isStandalone() && !installDismissed()) toast.hidden = false; };
  const hideToast = () => { toast.hidden = true; };

  function installGuide() {
    if (isIOS) { const g = L.guideIOS;
      return { title: g.title, warn: isIOSSafari() ? "" : g.warn, steps: g.steps(SHARE_GLYPH) }; }
    if (isAndroid) { const g = L.guideAndroid; return { title: g.title, warn: g.warn, steps: g.steps() }; }
    const g = L.guideDesktop; return { title: g.title, warn: g.warn, steps: g.steps() };
  }
  function openHelp() {
    const g = installGuide();
    $("#ihTitle").textContent = g.title;
    const warn = $("#ihWarn");
    if (g.warn) { warn.innerHTML = g.warn; warn.hidden = false; } else { warn.hidden = true; }
    $("#ihSteps").innerHTML = g.steps.map((s) => `<li>${s}</li>`).join("");
    help.hidden = false;
    markDismissed(); // le guide a été vu : on ne reproposera plus spontanément
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredPrompt = e; showToast();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null; hideToast(); help.hidden = true;
  });

  $("#installYes").addEventListener("click", async () => {
    if (deferredPrompt) {
      hideToast();
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
    } else {
      openHelp(); // iOS, ou prompt natif indisponible : on guide au lieu de ne rien faire
    }
  });
  $("#installNo").addEventListener("click", () => { hideToast(); markDismissed(); });
  $("#ihClose").addEventListener("click", () => { help.hidden = true; });
  help.addEventListener("click", (e) => { if (e.target === help) help.hidden = true; });

  // iOS ne déclenche jamais beforeinstallprompt : pas d'install en un tap.
  // Texte honnête + le bouton ouvre directement le guide visuel.
  if (isIOS) {
    toast.querySelector("span").textContent = t("installTipIOS");
    $("#installYes").textContent = t("seeHow");
    // suggestion tardive et discrète, et seulement si jamais écartée
    if (!isStandalone() && !installDismissed()) setTimeout(showToast, 4500);
  }

  /* ---------- init ---------- */
  window.addEventListener("resize", sizeStrobe);
  buildRail(); sizeStrobe(); drawStrobe(); tunerIdle();

  // hook de test (jamais actif en usage normal)
  if (location.search.includes("cctest")) {
    micOn = true; updateMicUI();
    window.__ccTest = { onPitch, setChord, get locked() { return isLocked; }, get vel() { return strobeVel; },
      openHelp, installGuide, get isIOS() { return isIOS; }, get isAndroid() { return isAndroid; },
      get isIOSSafari() { return isIOSSafari(); } };
  }
})();

