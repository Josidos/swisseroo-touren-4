(() => {
  "use strict";
  const PROD = true;
  const $ = (sel, root = document) => root.querySelector(sel);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => matchMedia("(max-width: 767px)").matches;
  const isPhonePortrait = () => matchMedia("(max-width: 767px) and (orientation: portrait)").matches;
  const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  const CLICK_PULSE_MS = 320;
  const query = new URLSearchParams(location.search);
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
  const liteNetwork = () => {
    if (query.get("lite") === "1") return true;
    if (query.get("lite") === "0") return false;
    if (!conn) return false;
    if (conn.saveData) return true;
    if (/(^|-)(2g|3g)$/.test(conn.effectiveType || "")) return true;
    return typeof conn.downlink === "number" && conn.downlink > 0 && conn.downlink < 5;
  };
  const STALL_MS = 950;
  const READY_MS = 9e3;
  const LITE_BUFFER_MS = 4500;
  let liteSession = liteNetwork();
  const lightMedia = () => isMobile() || liteSession;
  const sourceFor = (pair) => pair ? lightMedia() ? pair.mobile || pair.desktop : pair.desktop || pair.mobile : "";
  function watchPlayback(video, { stallMs = STALL_MS, onWaiting, onStall }) {
    let lastT = video.currentTime;
    let lastProgress = performance.now();
    let waiting = false;
    let stopped = false;
    const setWaiting = (on) => {
      if (waiting === on) return;
      waiting = on;
      if (onWaiting) onWaiting(on);
    };
    const id = setInterval(() => {
      const now = performance.now();
      if (document.hidden) {
        lastProgress = now;
        lastT = video.currentTime;
        return;
      }
      if (!video.seeking && video.currentTime - lastT >= 1 / 24) {
        lastT = video.currentTime;
        lastProgress = now;
        setWaiting(false);
        return;
      }
      const idle = now - lastProgress;
      if (idle > 600) setWaiting(true);
      if (idle > stallMs) {
        stop();
        onStall();
      }
    }, 50);
    function stop() {
      if (stopped) return;
      stopped = true;
      clearInterval(id);
      setWaiting(false);
    }
    return stop;
  }
  function whenBuffered(v, maxMs) {
    return new Promise((resolve) => {
      const full = () => v.readyState >= 4 || isFinite(v.duration) && v.duration > 0 && v.buffered.length > 0 && v.buffered.end(v.buffered.length - 1) >= v.duration - 0.1;
      if (full()) {
        resolve(true);
        return;
      }
      const events = ["canplaythrough", "progress", "loadeddata", "error", "emptied"];
      let timer = 0;
      const done = (ok) => {
        clearTimeout(timer);
        events.forEach((e) => v.removeEventListener(e, check));
        resolve(ok);
      };
      const check = (e) => {
        if (e && (e.type === "error" || e.type === "emptied")) {
          done(false);
          return;
        }
        if (full()) done(true);
      };
      events.forEach((e) => v.addEventListener(e, check));
      timer = setTimeout(() => done(full()), maxMs);
    });
  }
  function startLoading(v) {
    if (!v || !v.getAttribute("src")) return;
    if (v.preload !== "auto") v.preload = "auto";
    if (v.readyState === 0 && v.networkState !== 2) v.load();
  }
  const prefetch = { list: [], running: false };
  function queuePrefetch(task) {
    prefetch.list.push(task);
    pumpPrefetch();
  }
  function pumpPrefetch() {
    if (prefetch.running) return;
    const next = prefetch.list.shift();
    if (!next) return;
    prefetch.running = true;
    Promise.resolve().then(next).catch(() => {
    }).then(() => {
      prefetch.running = false;
      pumpPrefetch();
    });
  }
  const forcedNetwork = query.get("lite") === "0" || query.get("lite") === "1";
  function measuredLinkIsSlow() {
    if (!window.performance || !performance.getEntriesByType) return false;
    let bits = 0, ms = 0;
    performance.getEntriesByType("resource").forEach((e) => {
      if (!/first\.jpg|facade-\d+\.(avif|webp|jpg)/.test(e.name)) return;
      if (e.transferSize === 0) return;
      const bytes = e.encodedBodySize || e.transferSize || 0;
      const dur = e.responseEnd - e.responseStart;
      if (bytes < 6e4 || !(dur > 0)) return;
      bits += bytes * 8;
      ms += dur;
    });
    if (!ms) return false;
    return bits / ms / 1e3 < 5;
  }
  const afterFrame = (cb) => {
    let done = false;
    const once = () => {
      if (!done) {
        done = true;
        cb();
      }
    };
    requestAnimationFrame(() => requestAnimationFrame(once));
    setTimeout(once, 160);
  };
  const C = window.RESIDENCE_CONTENT;
  const F = window.RESIDENCE_FLOORS;
  const I = window.RESIDENCE_INTERIOR;
  const el = {
    exterior: $("#scene-exterior"),
    stage: $("#stage"),
    frame: $("#stage-frame"),
    kb: $("#stage-kb"),
    img: $("#facade-img"),
    svg: $("#floor-svg"),
    floorPaths: $("#floor-paths"),
    debugFloors: $("#floor-debug"),
    dim: $("#floor-dim"),
    hole: $("#floor-dim-hole"),
    tint: $("#floor-tint"),
    glow: $("#floor-glow-path"),
    tag: $("#floor-tag"),
    copy: $("#exterior-copy"),
    eyebrow: $("#copy-eyebrow"),
    project: $("#copy-project"),
    intro: $("#copy-intro"),
    hint: $("#exterior-hint"),
    rail: $("#floor-rail"),
    panel: $("#floor-panel"),
    panelBody: $("#panel-body"),
    panelClose: $("#panel-close"),
    panelGrip: $("#panel-grip"),
    sceneVideo: $("#scene-video"),
    entryVideos: [...document.querySelectorAll(".entry-video")],
    media: $("#entry-media"),
    introScene: $("#scene-intro"),
    introFrame: $("#intro-frame"),
    introContent: $("#intro-frame .intro-content"),
    introImage: $("#intro-image"),
    introVideo: $("#intro-video"),
    introCta: $("#intro-cta"),
    sceneInterior: $("#scene-interior"),
    interiorBackdrop: $("#interior-backdrop"),
    interiorFrame: $("#interior-frame"),
    roomLayers: [...document.querySelectorAll(".room-layer")],
    roomImgs: [...document.querySelectorAll(".room-img")],
    roomVideos: [...document.querySelectorAll(".room-video")],
    hotspotSvg: $("#hotspot-svg"),
    hotspotLabels: $("#hotspot-labels"),
    videoLayer: $("#room-video-layer"),
    roomLevel: $("#room-level"),
    roomName: $("#room-name"),
    roomRail: $("#room-rail"),
    hudHint: $("#interior-hint"),
    fullscreen: $("#btn-fullscreen"),
    exit: $("#btn-exit"),
    back: $("#pano-back"),
    backLabel: $("#pano-back-label"),
    hairline: $("#transition-hairline"),
    netHairline: $("#net-hairline"),
    debugPanel: $("#debug-panel"),
    debugCross: $("#debug-crosshair")
  };
  const state = {
    stage: "intro",
    // intro | exterior | video | interior
    introStarted: false,
    currentScene: el.exterior,
    // visible first scene beneath the prologue
    activeFloor: null,
    floor: null,
    entering: false,
    touchArmed: 0,
    room: "living",
    // living | kitchen | bathroom
    transitioning: false,
    leaveTimer: 0,
    panelHover: false,
    prewarmed: false,
    entryStopWatch: null,
    // progress watchdog of the playing entry film
    entryNetTimer: 0,
    started: false,
    labelId: null,
    entryWatchdog: 0,
    entryVideo: null,
    // the single film playing the current entry
    facadePulseTimer: 0,
    facadePulseUntil: 0,
    facadeRevealTimer: 0,
    primedVideos: /* @__PURE__ */ new Set(),
    travelToken: 0,
    lightSource: lightMedia()
  };
  const netHairline = (on) => {
    if (el.netHairline) el.netHairline.classList.toggle("is-on", !!on);
  };
  const image = { w: F.image.w, h: F.image.h };
  const floorByLevel = (level) => F.floors.find((f) => f.level === level);
  const svgNS = "http://www.w3.org/2000/svg";
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const pathFromPoints = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");
  function polygonPath(top, bottom) {
    const lower = bottom.slice().reverse();
    return `${pathFromPoints(top)}${pathFromPoints(lower).replace(/^M/, "L")}Z`;
  }
  function polygonCentroid(pts) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      const cross = x0 * y1 - x1 * y0;
      a += cross;
      cx += (x0 + x1) * cross;
      cy += (y0 + y1) * cross;
    }
    a *= 0.5;
    if (Math.abs(a) < 1) {
      const avg = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
      return avg;
    }
    return [cx / (6 * a), cy / (6 * a)];
  }
  function slabYAt(pts, x) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) {
        const t = (x - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return null;
  }
  function focusPoint(top, bottom) {
    const x = (top[0][0] + top[top.length - 1][0]) / 2;
    const yt = slabYAt(top, x);
    const yb = slabYAt(bottom, x);
    return [x, yt != null && yb != null ? (yt + yb) / 2 : yt != null ? yt : yb];
  }
  function clipLine(pts, xMin, xMax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] >= xMin && p[0] <= xMax) out.push(p);
    }
    const at = (x) => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) {
          const t = (x - a[0]) / (b[0] - a[0]);
          return [x, a[1] + (b[1] - a[1]) * t];
        }
      }
      return null;
    };
    const l = at(xMin), r = at(xMax);
    if (l) out.unshift(l);
    if (r) out.push(r);
    return out.slice().sort((a, b) => a[0] - b[0]);
  }
  const L = {};
  function buildGeometry() {
    F.floors.forEach((floor) => {
      const top = F.slabs[floor.top];
      const bottom = F.slabs[floor.bottom];
      floor.d = polygonPath(top, bottom);
      floor.centroid = polygonCentroid([...top, ...bottom.slice().reverse()]);
      floor.focus = focusPoint(top, bottom);
      floor.tagAnchor = [
        (top[0][0] + bottom[0][0]) / 2,
        (top[0][1] + bottom[0][1]) / 2
      ];
    });
    const lob = F.lobby;
    lob.d = (() => {
      const top = clipLine(F.slabs[lob.top], lob.xMin, lob.xMax);
      const pts = [...top, [lob.xMax, lob.baseY], [lob.xMin, lob.baseY]];
      return pathFromPoints(pts) + "Z";
    })();
  }
  function layoutStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const base = Math.min(vw / image.w, vh / image.h) * maisonGroesse(vw, vh, image.w / image.h);
    const w = image.w * base;
    const h = image.h * base;
    const left = (vw - w) / 2;
    const top = maisonOben(vh, h);
    el.frame.style.width = `${w}px`;
    el.frame.style.height = `${h}px`;
    el.frame.style.left = `${left}px`;
    el.frame.style.top = `${top}px`;
    syncPresentationFrames();
  }
  function buildFloorPaths() {
    const frag = document.createDocumentFragment();
    const lobby = document.createElementNS("http://www.w3.org/2000/svg", "path");
    lobby.setAttribute("d", F.lobby.d);
    lobby.setAttribute("class", "floor floor--lobby");
    lobby.setAttribute("role", "img");
    lobby.setAttribute("aria-label", `${F.lobby.label} — ${C.panel.lobbyNote}`);
    lobby.addEventListener("pointerenter", () => showLobbyTag(true));
    lobby.addEventListener("pointerleave", () => showLobbyTag(false));
    frag.appendChild(lobby);
    F.floors.forEach((floor) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", floor.d);
      p.setAttribute("class", "floor");
      p.dataset.floor = String(floor.level);
      p.setAttribute("role", "button");
      p.setAttribute("tabindex", "0");
      p.setAttribute("aria-label", `Floor ${floor.level} — ${floor.label}`);
      p.addEventListener("pointermove", () => maisonZeigen(floor.level));
      p.addEventListener("pointerenter", () => {
        maisonZeigen(floor.level);
      });
      p.addEventListener("pointerleave", () => {
        if (!finePointer() || state.entering) return;
        scheduleClear();
      });
      p.addEventListener("focus", () => {
        if (state.entering) return;
        setActiveFloor(floor.level);
      });
      p.addEventListener("blur", () => {
        if (finePointer()) scheduleClear();
      });
      p.addEventListener("pointerup", (e) => {
        state.lastPointer = e.pointerType;
      });
      p.addEventListener("click", (e) => {
        if (state.entering) return;
        const touch = state.lastPointer && state.lastPointer !== "mouse";
        if (touch && state.touchArmed !== floor.level) {
          state.touchArmed = floor.level;
          setActiveFloor(floor.level);
          acknowledgeFloor(floor.level);
          return;
        }
        if (state.activeFloor !== floor.level) setActiveFloor(floor.level);
        acknowledgeFloor(floor.level);
        enterFloor(floor.level);
      });
      p.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (state.entering) return;
          if (state.activeFloor !== floor.level) setActiveFloor(floor.level);
          acknowledgeFloor(floor.level);
          enterFloor(floor.level);
        }
      });
      frag.appendChild(p);
    });
    el.floorPaths.appendChild(frag);
  }
  function buildFloorRail() {
    if (!el.rail) return;
    const frag = document.createDocumentFragment();
    F.floors.forEach((floor) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "floor-rail-btn";
      b.dataset.level = String(floor.level);
      b.setAttribute("aria-label", `${window.SWI.l === "en" ? "Level" : "Niveau"} ${floor.numeral} — ${floor.label}`);
      b.innerHTML = `<span class="floor-rail-num">${floor.numeral}</span><span class="floor-rail-label">${floor.label}</span>`;
      b.addEventListener("click", () => {
        if (state.stage !== "exterior" || state.entering) return;
        setActiveFloor(floor.level);
        acknowledgeFloor(floor.level);
      });
      frag.appendChild(b);
    });
    el.rail.textContent = "";
    el.rail.appendChild(frag);
  }
  function acknowledgeFloor(level) {
    if (!floorByLevel(level)) return;
    clearTimeout(state.facadePulseTimer);
    el.tint.classList.remove("is-acknowledging");
    el.glow.classList.remove("is-acknowledging");
    void el.tint.getBoundingClientRect();
    state.facadePulseUntil = performance.now() + CLICK_PULSE_MS;
    el.tint.classList.add("is-acknowledging");
    el.glow.classList.add("is-acknowledging");
    state.facadePulseTimer = setTimeout(releaseFloorAcknowledgement, CLICK_PULSE_MS);
  }
  function releaseFloorAcknowledgement() {
    clearTimeout(state.facadePulseTimer);
    state.facadePulseTimer = 0;
    state.facadePulseUntil = 0;
    el.tint.classList.remove("is-acknowledging");
    el.glow.classList.remove("is-acknowledging");
  }
  function scheduleClear() {
    clearTimeout(state.leaveTimer);
  }
  function setActiveFloor(level) {
    clearTimeout(state.leaveTimer);
    const changed = state.activeFloor !== level;
    state.activeFloor = level;
    if (el.rail) {
      el.rail.querySelectorAll(".floor-rail-btn").forEach((b) => {
        b.classList.toggle("is-on", Number(b.dataset.level) === level);
      });
    }
    if (changed && !state.entering) releaseFloorAcknowledgement();
    if (level) primeEntryVideo(level);
    const floor = level ? floorByLevel(level) : null;
    const d = floor ? floor.d : "";
    el.tint.setAttribute("d", d);
    el.glow.setAttribute("d", d);
    el.hole.setAttribute("d", d);
    el.tint.classList.toggle("is-on", !!floor);
    el.glow.classList.toggle("is-on", !!floor);
    el.dim.classList.toggle("is-on", !!floor);
    if (floor) {
      positionTag(floor.tagAnchor);
      el.tag.querySelector("span").textContent = floor.numeral;
      el.tag.classList.add("is-on");
      renderPanel(floor);
      openPanel();
    } else {
      el.tag.classList.remove("is-on");
      closePanel();
    }
  }
  function positionTag([x, y]) {
    el.tag.style.left = `${(x + 14) / image.w * 100}%`;
    el.tag.style.top = `${y / image.h * 100}%`;
  }
  function showLobbyTag(on) {
    if (on && !state.activeFloor) {
      positionTag([F.lobby.xMin, (F.slabs[F.lobby.top].find((p) => p[0] >= F.lobby.xMin) || [0, 1150])[1] + 80]);
      el.tag.querySelector("span").textContent = C.panel.lobby;
      el.tag.classList.add("is-on");
    } else {
      el.tag.classList.remove("is-on");
    }
  }
  function openPanel() {
    el.panel.classList.add("is-open");
    el.exterior.classList.add("panel-open");
  }
  function closePanel() {
    el.panel.classList.remove("is-open");
    el.exterior.classList.remove("panel-open");
  }
  const ICONS = {
    view: '<path d="M2.5 12s3.6-5.8 9.5-5.8S21.5 12 21.5 12s-3.6 5.8-9.5 5.8S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    light: '<path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.9 5.9l1.7 1.7M16.4 16.4l1.7 1.7M18.1 5.9l-1.7 1.7M7.6 16.4l-1.7 1.7"/><circle cx="12" cy="12" r="3.1"/>',
    terrace: '<path d="M3 21h18M6.5 21V8.5h11V21M6.5 12.5h11M9.5 8.5V4.5h5v4"/>',
    leaf: '<path d="M20 4C10.5 4 4.5 9 4.5 16.8c0 1.5.3 2.8.8 3.7C11.8 20.5 17.4 16 20 4Z"/><path d="M5.3 20.5c1-5.8 4-9 9.2-11.2"/>',
    lift: '<path d="M6 21V3.5h12V21M10 21v-9h4v9M10 15h4M9 7.5h6"/>',
    parking: '<rect x="3.5" y="3.5" width="17" height="17"/><path d="M10 16.5V8h3.1a2.6 2.6 0 0 1 0 5.2H10"/>',
    sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/>',
    corner: '<path d="M4 20V9a5 5 0 0 1 5-5h11"/><path d="M4 14h6.5V4"/>',
    storage: '<path d="M3.5 7.5h17V21h-17zM3.5 7.5 6.5 3.5h11l3 4M9.5 12.5h5"/>',
    plan: '<rect x="3.5" y="3.5" width="17" height="17"/><path d="M3.5 10.5h7v-7M10.5 10.5V20.5M15.5 3.5v7h5"/>'
  };
  function icon(name) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.plan}</svg>`;
  }
  function renderPanel(floor) {
    const paint = () => {
      if (state.activeFloor !== floor.level) return;
      el.panelBody.scrollTop = 0;
      const f = floor;
      el.panelBody.innerHTML = `
        <p class="panel-eyebrow" data-stagger style="--i:0">${C.exterior.project} · ${C.panel.levelWord} ${f.numeral}</p>
        <p class="panel-num" data-stagger style="--i:1">${f.numeral}</p>
        <h3 class="panel-title" data-stagger style="--i:2">${f.label}</h3>
        <p class="panel-desc" data-stagger style="--i:3">${f.description}</p>
        <p class="panel-availability" data-stagger style="--i:4">${f.availability}</p>
        <div class="panel-chips" data-stagger style="--i:5">
          ${f.typologies.map((t) => `<span class="chip">${t}</span>`).join("")}
        </div>
        <div class="panel-specs" data-stagger style="--i:6">
          <div><p class="spec-label">Sizes</p><p class="spec-value">${f.sizeRange}</p></div>
          <div><p class="spec-label">Floor area</p><p class="spec-value">${f.totalArea}</p></div>
        </div>
        <div class="panel-features" data-stagger style="--i:7">
          ${f.features.map((ft) => `<div class="feature">${icon(ft.icon)}<span>${ft.text}</span></div>`).join("")}
        </div>
        <div class="panel-plan" data-stagger style="--i:8">
          ${f.plan ? `<img src="${f.plan}" alt="${C.panel.planAlt} — ${C.panel.levelWord} ${f.numeral}" loading="lazy" decoding="async">` : `<span>${C.panel.planSoon}</span>`}
        </div>
        <button class="panel-cta" type="button" data-enter>
          <span>${C.panel.cta}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        </button>
        <p class="panel-secondary">${C.panel.secondary}</p>
        ${f.placeholder ? `<p class="panel-footnote">${C.panel.indicative}</p>` : ""}
      `;
      maisonKarte(f);
      el.panelBody.classList.remove("is-swapping");
    };
    paint();
  }
  el.panelBody.addEventListener("click", (e) => {
    const cta = e.target.closest("[data-enter]");
    if (cta && state.activeFloor) {
      acknowledgeFloor(state.activeFloor);
      enterFloor(state.activeFloor);
    }
  });
  el.panelBody.addEventListener("pointerenter", () => {
    state.panelHover = true;
    clearTimeout(state.leaveTimer);
  });
  el.panelBody.addEventListener("pointerleave", () => {
    state.panelHover = false;
    scheduleClear();
  });
  el.panelClose.addEventListener("click", () => {
    state.touchArmed = 0;
    setActiveFloor(null);
  });
  (() => {
    let startY = 0, dy = 0, dragging = false;
    el.panelGrip.addEventListener("pointerdown", (e) => {
      if (!isMobile()) return;
      dragging = true;
      startY = e.clientY;
      dy = 0;
      el.panel.classList.add("is-dragging");
      el.panelGrip.setPointerCapture(e.pointerId);
    });
    el.panelGrip.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dy = Math.max(0, e.clientY - startY);
      el.panel.style.transform = `translateY(${dy}px)`;
    });
    el.panelGrip.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      el.panel.classList.remove("is-dragging");
      el.panel.style.transform = "";
      if (dy > 70) {
        state.touchArmed = 0;
        setActiveFloor(null);
      }
    });
    el.panelGrip.addEventListener("pointercancel", () => {
      dragging = false;
      el.panel.classList.remove("is-dragging");
      el.panel.style.transform = "";
    });
  })();
  function crossfadeTo(scene, ms = 700) {
    const prev = state.currentScene;
    if (prev === scene) return;
    state.currentScene = scene;
    if (scene === el.exterior && prev === el.sceneInterior) {
      scene.style.transitionDuration = "0s";
      scene.classList.add("is-active");
      prev.style.transitionDuration = ms + "ms";
      prev.classList.remove("is-active");
      return;
    }
    scene.style.transitionDuration = `${ms}ms`;
    scene.classList.add("is-active");
    window.setTimeout(() => {
      if (prev && prev !== state.currentScene) prev.classList.remove("is-active");
    }, ms);
  }
  function syncPresentationFrames() {
    const s = el.frame.style;
    [el.media, el.interiorFrame].forEach((node) => {
      if (!node) return;
      node.style.left = s.left;
      node.style.top = s.top;
      node.style.width = s.width;
      node.style.height = s.height;
    });
  }
  const entryVideoFor = (level) => el.entryVideos.find((v) => v.dataset.level === String(level)) || null;
  function initEntryVideos() {
    el.entryVideos.forEach((v) => {
      const floor = floorByLevel(Number(v.dataset.level));
      if (!floor || !floor.entryVideo) {
        v.hidden = true;
        return;
      }
      v.addEventListener("ended", onEntryEnded);
      v.addEventListener("error", onEntryError);
    });
  }
  const INTRO_IMAGE_ASPECT = 1376 / 768;
  function layoutIntro() {
    if (!el.introFrame) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fs = el.introFrame.style;
    const cs = el.introContent ? el.introContent.style : null;
    if (isPhonePortrait()) {
      fs.left = "0px";
      fs.top = "0px";
      fs.transform = "none";
      fs.background = "transparent";
      fs.width = `${w}px`;
      fs.height = `${h}px`;
      const bandH = w / INTRO_IMAGE_ASPECT;
      if (cs) {
        cs.top = "0px";
        cs.bottom = "auto";
        cs.height = "auto";
      }
      const gap = clamp(h * 0.03, 14, 34);
      const bandTop = Math.max(8, (h - bandH) / 2);
      fs.setProperty("--intro-band-left", "0px");
      fs.setProperty("--intro-band-w", `${w}px`);
      fs.setProperty("--intro-band-top", `${bandTop.toFixed(1)}px`);
      fs.setProperty("--intro-band-h", `${bandH.toFixed(1)}px`);
      if (cs) {
        cs.top = `${(bandTop + bandH + gap).toFixed(1)}px`;
        cs.bottom = "auto";
        cs.height = "auto";
      }
      return;
    }
    if (cs) {
      cs.top = "";
      cs.bottom = "";
      cs.height = "";
    }
    fs.left = "";
    fs.top = "";
    fs.transform = "";
    fs.background = "";
    fs.removeProperty("--intro-band-left");
    fs.removeProperty("--intro-band-w");
    fs.removeProperty("--intro-band-top");
    fs.removeProperty("--intro-band-h");
    const dw = Math.min(w, h * INTRO_IMAGE_ASPECT);
    const dh = dw / INTRO_IMAGE_ASPECT;
    fs.width = `${dw}px`;
    fs.height = `${dh}px`;
  }
  function preloadFacade() {
    const img = el.img;
    if (!img) return;
    if (img.complete && img.naturalWidth) {
      img.decode().catch(() => {
      });
      return;
    }
    img.decode().catch(() => {
    });
  }
  let introRun = null;
  function startIntro() {
    if (state.introStarted || !el.introVideo) return;
    state.introStarted = true;
    const video = el.introVideo;
    if (arguments[0] !== true) applyIntroSource();
    const run = introRun = { done: false, revealed: false, timers: [], stopWatch: null };
    const alive = () => introRun === run && !run.done && state.stage === "intro";
    const cleanup = () => {
      run.done = true;
      run.timers.forEach(clearTimeout);
      if (run.stopWatch) run.stopWatch();
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("canplay", reveal);
      video.removeEventListener("ended", filmEnde);
      video.removeEventListener("error", finish);
      netHairline(false);
    };
    function finish() {
      if (!alive()) return;
      cleanup();
      video.pause();
      const handoff = () => {
        if (state.stage !== "intro") return;
        maisonAnkunft();
        el.introScene.classList.add("is-hidden");
        document.body.classList.add("has-arrived");
        state.stage = "exterior";
        window.setTimeout(() => {
          if (introRun !== run || state.stage === "intro") return;
          video.classList.remove("is-visible");
          try {
            video.currentTime = 0;
          } catch (_) {
          }
          if (video.hasAttribute("src")) {
            video.removeAttribute("src");
            try {
              video.load();
            } catch (_) {
            }
          }
        }, 720);
      };
      if (el.img && typeof el.img.decode === "function") {
        Promise.race([el.img.decode(), delay(2600)]).then(handoff, handoff);
      } else {
        handoff();
      }
    }
    function reveal() {
      if (!alive() || run.revealed) return;
      run.revealed = true;
      netHairline(false);
      video.classList.add("is-visible");
      el.introScene.classList.add("is-descending");
      const play = maisonFilm(video);
      if (play && typeof play.catch === "function") play.catch(finish);
      run.stopWatch = watchPlayback(video, { onWaiting: netHairline, onStall: finish });
      const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 2;
      run.timers.push(setTimeout(finish, dur * 3e3 + 8e3));
    }
    function filmEnde() {
      if (!video.ended) return;
      if (run.revealed) finish();
      else if (video.readyState >= 2) reveal();
    }
    video.addEventListener("ended", filmEnde);
    video.addEventListener("error", finish);
    run.ueberspringen = finish;
    if (arguments[0] === true || maisonOhneFilm()) {
      finish();
      return;
    }
    if (video.readyState >= 2) {
      reveal();
    } else {
      video.addEventListener("loadeddata", reveal);
      video.addEventListener("canplay", reveal);
      if (video.networkState === 0 || video.networkState === 3) video.load();
      run.timers.push(setTimeout(() => {
        if (alive() && !run.revealed) netHairline(true);
      }, 500));
      run.timers.push(setTimeout(() => {
        if (!alive() || run.revealed) return;
        if (video.readyState >= 3) reveal();
        else finish();
      }, READY_MS));
    }
  }
  function returnToIntro() {
    if (!el.introScene || state.stage === "intro") return;
    exitToExterior();
    const video = el.introVideo;
    video.pause();
    try {
      video.currentTime = 0;
    } catch (_) {
    }
    video.classList.remove("is-visible");
    el.introScene.classList.remove("is-descending", "is-hidden");
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    state.introStarted = false;
    state.stage = "intro";
    prefetch.list.length = 0;
    applyIntroSource();
  }
  function applyIntroSource() {
    if (state.stage !== "intro" || !state.introStarted || maisonOhneFilm()) return;
    const v = el.introVideo;
    if (!v) return;
    if (state.stage === "intro" && state.introStarted && introRun && !introRun.done) return;
    const pair = { desktop: v.dataset.desktop, mobile: v.dataset.mobile };
    const src = sourceFor(pair);
    if (!src) return;
    if (v.getAttribute("src") !== src || v.error && state.introStarted) {
      v.src = src;
      try {
        v.load();
      } catch (_) {
      }
    }
  }
  function applyRoomSources() {
    if (state.stage !== "interior" || maisonOhneFilm()) return;
    el.roomVideos.forEach((v) => {
      const pair = I.films && I.films[v.id];
      if (!pair) return;
      const src = sourceFor(pair);
      if (!src || !v.paused || !v.error && v.getAttribute("src") === src) return;
      v.src = src;
    });
  }
  function refreshVideoSources() {
    const light = lightMedia();
    if (light === state.lightSource) return;
    state.lightSource = light;
    state.primedVideos.clear();
    prefetch.list.length = 0;
    el.entryVideos.forEach((v) => {
      if (!v.paused || !v.getAttribute("src")) return;
      const floor = floorByLevel(Number(v.dataset.level));
      if (!floor || !floor.entryVideo) return;
      const src = entrySourceFor(floor);
      if (src && v.getAttribute("src") !== src) {
        v.preload = "none";
        v.src = src;
      }
    });
    applyRoomSources();
  }
  const entrySourceFor = (floor) => sourceFor({ desktop: floor.entryVideo, mobile: floor.entryVideoMobile });
  function ensureEntrySource(v) {
    if (v.getAttribute("src") && !v.error) return;
    state.primedVideos.delete(v);
    const floor = floorByLevel(Number(v.dataset.level));
    const src = floor && floor.entryVideo ? entrySourceFor(floor) : "";
    if (src) v.src = src;
  }
  function abortEntryLoads(except) {
    el.entryVideos.forEach((o) => {
      if (o === except || !o.getAttribute("src")) return;
      if (o.readyState >= 4 && o.networkState !== 2) return;
      if (!state.primedVideos.has(o) && o.networkState !== 2) return;
      o.pause();
      o.removeAttribute("src");
      o.preload = "none";
      try {
        o.load();
      } catch (_) {
      }
      state.primedVideos.delete(o);
    });
  }
  function primeEntryVideo(level) {
    if (maisonEinflugAus()) return Promise.resolve(false);
    const v = entryVideoFor(Number(level));
    const floor = floorByLevel(Number(level));
    if (!v || !floor || !floor.entryVideo) return Promise.resolve(false);
    abortEntryLoads(v);
    ensureEntrySource(v);
    if (!state.primedVideos.has(v)) {
      state.primedVideos.add(v);
      startLoading(v);
    }
    return whenBuffered(v, 2e4);
  }
  const currentEntryVideo = () => state.entryVideo;
  function enterFloor(level) {
    if (state.stage !== "exterior" || state.entering) return;
    const floor = floorByLevel(level);
    if (!floor) return;
    state.entering = true;
    state.floor = floor;
    state.touchArmed = 0;
    prefetch.list.length = 0;
    const v = entryVideoFor(level);
    state.entryVideo = floor.entryVideo && v ? v : null;
    el.entryVideos.forEach((other) => {
      other.classList.toggle("is-selected", other === state.entryVideo);
      if (other === state.entryVideo) return;
      other.pause();
      try {
        other.currentTime = 0;
      } catch (_) {
      }
    });
    if (state.activeFloor !== level) setActiveFloor(level);
    closePanel();
    el.dim.classList.add("is-entry");
    el.exterior.classList.add("is-entering");
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    syncPresentationFrames();
    if (state.entryVideo) startEntryVideo(state.entryVideo);
    else finishIntoInterior();
  }
  function startEntryVideo(v) {
    if (state.stage !== "exterior") return;
    if (maisonEinflugAus()) {
      finishIntoInterior();
      return;
    }
    abortEntryLoads(v);
    ensureEntrySource(v);
    warmRoom("living");
    if (!liteSession || v.playbackRate !== 1) v.playbackRate = 1;
    if (v.readyState >= 1 && (!liteSession || v.currentTime > 0.1)) {
      try {
        v.currentTime = 0;
      } catch (_) {
      }
    }
    const stillEntering = () => state.stage === "exterior" && state.entryVideo === v && state.entering;
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      if (state.stage !== "exterior" || state.entryVideo !== v) return;
      const until = state.facadePulseUntil || 0;
      const wait = Math.max(0, until - performance.now());
      if (wait > 0) {
        state.facadeRevealTimer = setTimeout(() => {
          if (state.stage !== "exterior" || state.entryVideo !== v) return;
          revealVideo();
        }, wait);
      } else {
        revealVideo();
      }
    };
    maisonEinflug(v, stillEntering, show);
  }
  function stopEntryWatch() {
    if (state.entryStopWatch) state.entryStopWatch();
    state.entryStopWatch = null;
    clearTimeout(state.entryNetTimer);
    netHairline(false);
  }
  function revealVideo() {
    if (state.stage !== "exterior") return;
    clearTimeout(state.facadeRevealTimer);
    state.facadeRevealTimer = 0;
    releaseFloorAcknowledgement();
    el.exterior.classList.add("is-video-playing");
    state.stage = "video";
    crossfadeTo(el.sceneVideo, reduced() ? 250 : 650);
    const v = currentEntryVideo();
    const dur = v && isFinite(v.duration) && v.duration > 0 ? v.duration : 5;
    clearTimeout(state.entryWatchdog);
    state.entryWatchdog = setTimeout(() => {
      if (state.stage === "video") fallbackToInterior();
    }, dur * 3e3 + 4e3);
  }
  const onEntryEnded = (e) => {
    if (state.entryVideo !== e.target) return;
    if (state.stage === "video") {
      finishIntoInterior();
      return;
    }
    if (state.entering && state.stage === "exterior") {
      revealVideo();
      finishIntoInterior();
    }
  };
  const onEntryError = (e) => {
    if ((state.stage === "video" || state.entering) && state.entryVideo === e.target) {
      fallbackToInterior();
    }
  };
  function fallbackToInterior() {
    if (state.stage === "interior") return;
    if (state.stage === "exterior" && !state.entering) return;
    if (state.entryVideo) state.entryVideo.pause();
    finishIntoInterior();
  }
  const rooms = I.rooms;
  const roomIds = Object.keys(rooms);
  const roomImg = (id) => el.roomImgs.find((i) => i.dataset.room === id);
  const roomVideo = (id) => document.getElementById(id);
  const hotspotItems = [];
  const roomReady = /* @__PURE__ */ new Map();
  function showHairline(on) {
    el.hairline.classList.toggle("is-on", on);
  }
  function prepareRoomImage(id) {
    if (roomReady.has(id)) return roomReady.get(id);
    const img = roomImg(id);
    const src = rooms[id] && rooms[id].image;
    const promise = new Promise((resolve) => {
      if (!img || !src) {
        resolve(false);
        return;
      }
      let settled = false;
      const settle = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      const show = () => {
        const mark = () => {
          img.classList.add("is-loaded");
          settle(true);
        };
        if (img.decode) img.decode().then(mark, mark);
        else mark();
      };
      img.addEventListener("load", show, { once: true });
      img.addEventListener("error", () => {
        img.dataset.failed = "1";
        roomReady.delete(id);
        settle(false);
      }, { once: true });
      setTimeout(() => settle(false), 12e3);
      if (!img.getAttribute("src") || img.dataset.failed) {
        delete img.dataset.failed;
        img.src = img.dataset.versuch ? src + "?bild=" + img.dataset.versuch : src;
      } else if (img.complete && img.naturalWidth) {
        show();
      }
    });
    roomReady.set(id, promise);
    return promise;
  }
  const previewReady = /* @__PURE__ */ new Map();
  function warmRoom(id, full = false) {
    const layer = el.roomLayers.find((l) => l.dataset.room === id);
    const room = rooms[id];
    if (room && room.preview && !previewReady.has(id)) {
      previewReady.set(id, new Promise((resolve) => {
        const pre = new Image();
        pre.decoding = "async";
        pre.onload = () => resolve(true);
        pre.onerror = () => {
          previewReady.delete(id);
          resolve(false);
        };
        pre.src = room.preview;
      }));
      if (layer) layer.style.setProperty("--preview", `url("${room.preview}")`);
    }
    if (full) prepareRoomImage(id);
    return previewReady.get(id) || Promise.resolve(false);
  }
  const onlySuccess = (p) => p.then((ok) => ok ? true : new Promise(() => {
  }));
  const roomShowable = (id, capMs) => Promise.race([onlySuccess(prepareRoomImage(id)), onlySuccess(warmRoom(id)), delay(capMs)]);
  function preloadInterior() {
    if (maisonOhneFilm()) return;
    if (state.stage !== "interior") {
      warmRoom("living", true);
      return;
    }
    applyRoomSources();
    if (state.prewarmed) return;
    state.prewarmed = true;
    warmRoom("living", true);
    const film = (id) => () => {
      const v = roomVideo(id);
      if (!v) return null;
      startLoading(v);
      return whenBuffered(v, 2e4);
    };
    queuePrefetch(film("video-living-kitchen"));
    queuePrefetch(() => {
      warmRoom("kitchen", true);
      return prepareRoomImage("kitchen");
    });
    queuePrefetch(film("video-kitchen-bathroom"));
    queuePrefetch(() => {
      warmRoom("bathroom", true);
      return prepareRoomImage("bathroom");
    });
  }
  function polygonD(points) {
    return points.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("") + "Z";
  }
  function buildHotspots() {
    const frag = document.createDocumentFragment();
    Object.entries(I.hotspots).forEach(([roomId, list]) => {
      list.forEach((hs) => {
        const g = document.createElementNS(svgNS, "g");
        g.setAttribute("class", "hotspot");
        g.dataset.room = roomId;
        g.dataset.hotspot = hs.id;
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", "0");
        g.setAttribute("aria-label", hs.aria || `Explorer ${hs.room}`);
        const d = polygonD(hs.polygon);
        ["hotspot-halo", "hotspot-fill", "hotspot-line", "hotspot-shimmer"].forEach((cls) => {
          const p = document.createElementNS(svgNS, "path");
          p.setAttribute("class", cls);
          p.setAttribute("d", d);
          p.setAttribute("aria-hidden", "true");
          g.appendChild(p);
        });
        const label = document.createElement("div");
        label.className = "hotspot-label";
        label.dataset.room = roomId;
        label.dataset.hotspot = hs.id;
        label.style.left = `${hs.label[0]}%`;
        label.style.top = `${hs.label[1]}%`;
        label.innerHTML = `<span class="hotspot-label-room">${hs.room}</span><span class="hotspot-label-cta">${hs.cta}</span>`;
        const pulse = document.createElement("span");
        pulse.className = "hotspot-pulse";
        pulse.dataset.room = roomId;
        pulse.dataset.hotspot = hs.id;
        pulse.style.left = `${hs.anchor[0]}%`;
        pulse.style.top = `${hs.anchor[1]}%`;
        const item = {
          hs,
          roomId,
          g,
          label,
          pulse,
          clickTimer: 0,
          acknowledging: false,
          pulseUntil: 0,
          hover(on) {
            if (on) {
              g.classList.add("is-hovered");
              label.classList.add("is-visible");
              pulse.classList.add("is-hovered");
              el.hudHint.classList.add("is-hidden");
            } else {
              g.classList.remove("is-hovered");
              label.classList.remove("is-visible");
              pulse.classList.remove("is-hovered");
            }
          },
          acknowledge() {
            clearTimeout(this.clickTimer);
            g.classList.remove("is-acknowledging");
            void g.getBoundingClientRect();
            this.acknowledging = true;
            this.pulseUntil = performance.now() + CLICK_PULSE_MS;
            g.classList.add("is-acknowledging");
            this.clickTimer = setTimeout(() => this.releaseAcknowledge(), CLICK_PULSE_MS);
          },
          releaseAcknowledge() {
            clearTimeout(this.clickTimer);
            this.clickTimer = 0;
            this.pulseUntil = 0;
            if (!this.acknowledging) return;
            this.acknowledging = false;
            g.classList.remove("is-acknowledging");
          }
        };
        let touchTimer = 0;
        let lastPointer = "mouse";
        g.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "touch" && finePointer()) item.hover(true);
        });
        g.addEventListener("pointerleave", () => item.hover(false));
        g.addEventListener("focus", () => item.hover(true));
        g.addEventListener("blur", () => item.hover(false));
        g.addEventListener("pointerdown", (e) => {
          lastPointer = e.pointerType;
          if (e.pointerType === "touch") item.hover(true);
        });
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (state.transitioning) return;
            item.acknowledge();
            travelToRoom(hs.to, item);
          }
        });
        g.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (state.transitioning) return;
          item.acknowledge();
          travelToRoom(hs.to, item);
        });
        hotspotItems.push(item);
        frag.appendChild(g);
        el.hotspotLabels.append(label, pulse);
      });
    });
    el.hotspotSvg.appendChild(frag);
  }
  function clearHover() {
    hotspotItems.forEach((item) => item.hover(false));
  }
  function lockHotspots(on) {
    el.sceneInterior.classList.toggle("is-transitioning", on);
    if (on) clearHover();
  }
  function updateRoomRail(id) {
    if (!el.roomRail) return;
    [...el.roomRail.children].forEach((s) => {
      s.classList.toggle("is-on", s.dataset.room === id);
    });
  }
  function syncBackButton() {
    if (!el.back) return;
    const deck = C.interior.back || {};
    const cfg = deck[state.room] || { label: "Retour", aria: "Revenir en arrière" };
    el.backLabel.textContent = cfg.label;
    el.back.setAttribute("aria-label", cfg.aria);
    el.back.title = cfg.aria;
    el.back.disabled = state.stage !== "interior" || state.transitioning;
  }
  function updateRoomLabel(id) {
    const label = rooms[id] ? rooms[id].label : "";
    updateRoomRail(id);
    syncBackButton();
    if (state.labelId === id && el.roomName.textContent === label) return;
    state.labelId = id;
    el.roomName.classList.add("is-swapping");
    setTimeout(() => {
      el.roomName.textContent = label;
      el.roomName.classList.remove("is-swapping");
    }, 140);
  }
  function updateHint() {
    const hints = (C.interior.hints || {})[state.room];
    if (!hints) return;
    el.hudHint.textContent = finePointer() ? hints.pointer : hints.touch;
    el.hudHint.classList.remove("is-hidden");
  }
  function setRoom(id, opts = {}) {
    const room = rooms[id];
    if (!room) return;
    state.room = id;
    if (opts.instant) {
      el.roomLayers.forEach((layer) => {
        layer.style.transition = "none";
      });
      void el.interiorFrame.offsetWidth;
    }
    el.roomLayers.forEach((layer) => {
      layer.classList.toggle("is-current", layer.dataset.room === id);
    });
    if (opts.instant) {
      requestAnimationFrame(() => {
        el.roomLayers.forEach((layer) => {
          layer.style.transition = "";
        });
      });
    }
    if (state.stage !== "intro") {
      warmRoom(id);
      el.interiorBackdrop.style.backgroundImage = `url("${room.preview || room.image}")`;
    }
    hotspotItems.forEach((item) => {
      const current = item.roomId === id;
      item.g.classList.toggle("is-current", current);
      item.label.classList.toggle("is-current", current);
      item.pulse.classList.toggle("is-current", current);
      if (!current) item.hover(false);
    });
    updateRoomLabel(id);
    if (!opts.silent) updateHint();
  }
  function applyInteriorCopy() {
    const level = state.floor ? state.floor.numeral : "03";
    el.roomLevel.textContent = `${C.interior.levelWord} ${level} · ${C.interior.levelSuffix}`;
    el.exit.querySelector("span").textContent = C.interior.exit;
    el.fullscreen.setAttribute("aria-label", C.interior.fullscreen);
    updateRoomRail(state.room);
    updateHint();
    syncBackButton();
  }
  let arrivalToken = 0;
  function finishIntoInterior(ziel = "living") {
    clearTimeout(state.entryWatchdog);
    stopEntryWatch();
    clearTimeout(state.facadeRevealTimer);
    state.facadeRevealTimer = 0;
    releaseFloorAcknowledgement();
    el.exterior.classList.remove("is-video-playing");
    const token = ++arrivalToken;
    state.stage = "interior";
    state.entering = false;
    state.started = true;
    state.transitioning = true;
    state.room = ziel;
    lockHotspots(true);
    setRoom(ziel, { silent: true });
    applyInteriorCopy();
    const reveal = () => {
      if (state.stage !== "interior" || token !== arrivalToken) return;
      crossfadeTo(el.sceneInterior, reduced() ? 300 : 420);
      const unlock = reduced() ? 340 : 480;
      setTimeout(() => {
        if (state.stage !== "interior" || token !== arrivalToken) return;
        maisonEinflugFreigeben();
        preloadInterior();
        state.transitioning = false;
        lockHotspots(false);
        syncBackButton();
        updateHint();
      }, unlock);
    };
    roomShowable(ziel, 4e3).then(reveal, reveal);
    setTimeout(() => {
      el.exterior.classList.remove("is-entering");
      el.dim.classList.remove("is-entry");
    }, 900);
  }
  function travelToRoom(to, source = null) {
    if (state.stage !== "interior" || state.transitioning || to === state.room) return;
    const edge = (I.hotspots[state.room] || []).find((h) => h.to === to);
    if (!edge) return;
    const token = ++state.travelToken;
    applyRoomSources();
    warmRoom(to, true);
    const acknowledging = source || null;
    state.transitioning = true;
    lockHotspots(true);
    syncBackButton();
    const v = edge.video && !maisonOhneFilm() ? roomVideo(edge.video) : null;
    let settled = false;
    let watchdog = 0;
    let frameTimer = 0;
    let revealTimer = 0;
    let firstFrameTimer = 0;
    let stopWatch = null;
    let presented = false;
    let filmShown = false;
    const onEnded = () => finish(true);
    const onError = () => finish(false);
    const cleanup = () => {
      clearTimeout(watchdog);
      clearTimeout(frameTimer);
      clearTimeout(revealTimer);
      clearTimeout(firstFrameTimer);
      if (stopWatch) stopWatch();
      if (v) {
        v.onended = null;
        v.onerror = null;
      }
      if (acknowledging) acknowledging.releaseAcknowledge();
    };
    const finish = (ok) => {
      if (settled || token !== state.travelToken) return;
      settled = true;
      cleanup();
      showHairline(false);
      if (v) v.pause();
      const reveal = () => {
        if (token !== state.travelToken) return;
        setRoom(to, { silent: true, instant: filmShown });
        el.videoLayer.classList.remove("is-visible");
        setTimeout(() => {
          if (token !== state.travelToken) return;
          el.videoLayer.classList.remove("is-active");
          if (v) {
            v.pause();
            v.classList.remove("is-playing");
            try {
              v.currentTime = 0;
            } catch (_) {
            }
          }
          state.transitioning = false;
          lockHotspots(false);
          el.sceneInterior.classList.remove("is-video-playing");
          syncBackButton();
          updateHint();
        }, reduced() ? 80 : 650);
      };
      roomShowable(to, 4e3).then(reveal, reveal);
    };
    if (!v || !v.getAttribute("src")) {
      finish(false);
      return;
    }
    el.roomVideos.forEach((other) => {
      if (other === v) return;
      other.pause();
      other.classList.remove("is-playing");
    });
    v.pause();
    try {
      v.currentTime = 0;
    } catch (_) {
    }
    v.muted = true;
    v.playbackRate = 1;
    v.classList.add("is-playing");
    el.videoLayer.classList.add("is-active");
    showHairline(false);
    v.onended = onEnded;
    v.onerror = onError;
    const revealFilm = () => {
      if (token !== state.travelToken || settled) return;
      filmShown = true;
      if (acknowledging) acknowledging.releaseAcknowledge();
      el.sceneInterior.classList.add("is-video-playing");
      el.videoLayer.classList.add("is-visible");
    };
    const present = () => {
      if (presented || settled || token !== state.travelToken) return;
      presented = true;
      clearTimeout(frameTimer);
      clearTimeout(firstFrameTimer);
      showHairline(false);
      afterFrame(() => {
        if (token !== state.travelToken) return;
        const wait = acknowledging ? acknowledging.pulseUntil - performance.now() : 0;
        if (wait > 0) revealTimer = setTimeout(revealFilm, wait);
        else revealFilm();
      });
    };
    const waitForFrame = () => {
      if (v.requestVideoFrameCallback) {
        v.requestVideoFrameCallback(present);
        const backstop = () => {
          if (presented || token !== state.travelToken) return;
          if (v.readyState >= 2) present();
          else setTimeout(backstop, 100);
        };
        setTimeout(backstop, 260);
      } else if (v.readyState >= 2) {
        present();
      } else {
        v.addEventListener("loadeddata", present, { once: true });
        v.addEventListener("canplay", present, { once: true });
      }
    };
    frameTimer = setTimeout(() => {
      if (!presented && token === state.travelToken) showHairline(true);
    }, 700);
    const startFilm = () => {
      if (settled || token !== state.travelToken) return;
      const played = maisonFilm(v);
      if (played && played.catch) played.catch(() => finish(false));
      const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : 8;
      watchdog = setTimeout(() => finish(false), dur * 3e3 + 6e3);
      firstFrameTimer = setTimeout(() => {
        if (!presented) finish(false);
      }, READY_MS);
      stopWatch = watchPlayback(v, {
        onWaiting: (on) => {
          if (presented) showHairline(on);
        },
        onStall: () => finish(false)
      });
      waitForFrame();
    };
    if (liteSession && v.readyState < 4) {
      startLoading(v);
      whenBuffered(v, LITE_BUFFER_MS).then((ok) => {
        if (settled || token !== state.travelToken) return;
        if (ok || v.readyState >= 3) startFilm();
        else finish(false);
      });
    } else {
      startLoading(v);
      startFilm();
    }
  }
  function goBack() {
    if (state.stage !== "interior" || state.transitioning) return;
    if (state.room === "living") {
      exitToExterior();
      return;
    }
    const prev = state.room === "bathroom" ? "kitchen" : "living";
    const token = ++state.travelToken;
    state.transitioning = true;
    lockHotspots(true);
    syncBackButton();
    roomShowable(prev, 4e3).then(() => {
      if (token !== state.travelToken) return;
      setRoom(prev, { silent: true });
      setTimeout(() => {
        if (token !== state.travelToken) return;
        state.transitioning = false;
        lockHotspots(false);
        syncBackButton();
        updateHint();
      }, reduced() ? 120 : 720);
    });
  }
  el.fullscreen.addEventListener("click", toggleFullscreen);
  el.exit.addEventListener("click", returnToIntro);
  if (el.back) {
    el.back.addEventListener("click", goBack);
    syncBackButton();
  }
  const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
  function toggleFullscreen() {
    if (fsElement()) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    const request = el.sceneInterior.requestFullscreen || el.sceneInterior.webkitRequestFullscreen;
    if (request) request.call(el.sceneInterior);
    else el.sceneInterior.classList.add("is-css-fullscreen");
  }
  ["fullscreenchange", "webkitfullscreenchange"].forEach((evt) => {
    document.addEventListener(evt, () => {
      el.fullscreen.setAttribute("aria-label", fsElement() ? "Quitter le plein écran" : C.interior.fullscreen);
    });
  });
  function exitToExterior() {
    if (state.stage === "exterior") return;
    state.travelToken++;
    if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    state.stage = "exterior";
    state.entering = false;
    state.transitioning = false;
    clearTimeout(state.entryWatchdog);
    stopEntryWatch();
    clearTimeout(state.facadeRevealTimer);
    state.facadeRevealTimer = 0;
    releaseFloorAcknowledgement();
    el.exterior.classList.remove("is-video-playing");
    arrivalToken++;
    el.roomVideos.forEach((v) => {
      v.onended = null;
      v.onerror = null;
      v.pause();
      v.classList.remove("is-playing");
      try {
        v.currentTime = 0;
      } catch (_) {
      }
    });
    el.videoLayer.classList.remove("is-active", "is-visible");
    state.room = "living";
    setRoom("living", { silent: true });
    syncBackButton();
    el.entryVideos.forEach((v) => {
      v.classList.remove("is-selected");
      v.pause();
      v.playbackRate = 1;
      try {
        v.currentTime = 0;
      } catch (_) {
      }
    });
    state.entryVideo = null;
    syncPresentationFrames();
    el.hudHint.classList.remove("is-hidden");
    showHairline(false);
    el.exterior.classList.remove("is-entering");
    el.frame.classList.add("is-zoomed");
    el.frame.style.setProperty("--entry-dur", "700ms");
    el.frame.style.transform = "";
    setTimeout(() => {
      el.frame.classList.remove("is-zoomed");
      el.frame.style.transformOrigin = "";
    }, 760);
    crossfadeTo(el.exterior, reduced() ? 300 : 700);
    el.dim.classList.remove("is-entry");
    const keep = state.activeFloor;
    setTimeout(() => {
      if (state.stage === "exterior" && state.activeFloor === keep && !el.panel.classList.contains("is-open")) setActiveFloor(null);
    }, 1600);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (state.stage === "interior" && !fsElement()) {
      exitToExterior();
      return;
    }
    if (state.stage === "exterior" && el.panel.classList.contains("is-open")) {
      setActiveFloor(null);
    }
  });
  function initDebug() {
    const params = new URLSearchParams(location.search);
    const mode = params.get("debug");
    if (mode === "floors") {
      el.exterior.classList.add("is-debug-floors");
      const ns = "http://www.w3.org/2000/svg";
      F.floors.forEach((f) => {
        const p = document.createElementNS(ns, "path");
        p.setAttribute("d", f.d);
        el.debugFloors.appendChild(p);
        const t = document.createElementNS(ns, "text");
        t.setAttribute("x", (f.focus ? f.focus[0] : f.centroid[0]) - 14);
        t.setAttribute("y", (f.focus ? f.focus[1] : f.centroid[1]) + 5);
        t.textContent = `${f.level}`;
        el.debugFloors.appendChild(t);
      });
      const porch = document.createElementNS(ns, "path");
      porch.setAttribute("d", F.lobby.d);
      el.debugFloors.appendChild(porch);
      const info = document.createElementNS(ns, "text");
      info.setAttribute("x", 660);
      info.setAttribute("y", 1330);
      info.textContent = "slabs L1–L6 · 2576×1438";
      el.debugFloors.appendChild(info);
    }
    if (mode === "hotspots") {
      el.sceneInterior.classList.add("is-debug");
      el.debugPanel.hidden = false;
      el.debugPanel.textContent = "debug=hotspots\npolygons and labels are shown at rest";
    }
  }
  function paintCopy() {
    el.eyebrow.textContent = C.exterior.eyebrow;
    el.project.textContent = C.exterior.project;
    el.intro.textContent = C.exterior.intro;
    el.hint.textContent = finePointer() ? C.exterior.hint : C.exterior.hintTouch;
    el.panelClose.setAttribute("aria-label", C.panel.close);
  }
  function watchImage() {
    const show = () => el.img.classList.add("is-loaded");
    if (el.img.complete && el.img.naturalWidth) show();
    else el.img.addEventListener("load", show, { once: true });
    el.img.addEventListener("error", show, { once: true });
  }
  let resizeRaf = 0;
  function onResize() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      layoutStage();
      layoutIntro();
      refreshVideoSources();
      applyIntroSource();
    });
  }
  function boot() {
    paintCopy();
    buildGeometry();
    buildFloorPaths();
    buildFloorRail();
    layoutStage();
    layoutIntro();
    watchImage();
    buildHotspots();
    setRoom("living", { silent: true });
    initEntryVideos();
    applyRoomSources();
    applyIntroSource();
    if (!PROD) initDebug();
    document.body.classList.add("is-ready");
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        layoutStage();
        layoutIntro();
      }).catch(() => {
      });
    }
    el.hint.addEventListener("transitionend", () => {
      if (el.hint.classList.contains("is-hidden")) el.hint.style.display = "none";
    });
    if (el.introCta) el.introCta.addEventListener("click", startIntro);
    preloadFacade();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", onResize);
    const intent = () => el.hint.classList.add("is-hidden");
    el.svg.addEventListener("pointerenter", intent, { once: true });
    el.svg.addEventListener("focusin", intent, { once: true });
    const becomeLite = () => {
      if (liteSession) return;
      liteSession = true;
      refreshVideoSources();
      applyIntroSource();
    };
    if (conn && conn.addEventListener && !forcedNetwork) {
      conn.addEventListener("change", () => {
        if (liteNetwork()) becomeLite();
      });
    }
    const checkMeasured = () => {
      if (measuredLinkIsSlow()) becomeLite();
    };
    if (document.readyState === "complete") checkMeasured();
    else window.addEventListener("load", checkMeasured, { once: true });
    if (el.introCta) el.introCta.addEventListener("pointerdown", checkMeasured);
    window.__experience = {
      state,
      floors: F,
      interior: I,
      enterFloor,
      travelToRoom,
      goBack,
      exitToExterior,
      entryVideos: el.entryVideos,
      getEntryVideo: () => state.entryVideo,
      getRoom: () => state.room,
      setRoom: (id) => setRoom(id),
      startIntro,
      returnToIntro,
      isLite: () => liteSession
    };
  }
  boot();
  function maisonOhneFilm() {
    if (reduced()) return true;
    if (forcedNetwork) return liteSession;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType))) return true;
    if (!el.introImage.complete && conn && conn.downlink > 0 && conn.downlink <= 2) return true;
    return liteSession && measuredLinkIsSlow();
  }
  function maisonEinflugAus() {
    var _a, _b;
    if (reduced() || (conn == null ? void 0 : conn.saveData) || query.get("lite") === "1") return true;
    if (!maisonOhneFilm()) return false;
    const dateien = (((_b = (_a = window.performance) == null ? void 0 : _a.getEntriesByType) == null ? void 0 : _b.call(_a, "resource")) || []).filter((e) => e.transferSize > 0 && e.responseEnd > e.responseStart);
    const bilder = dateien.filter((e) => (e.encodedBodySize || e.transferSize) >= 6e4);
    const start = bilder.find((e) => /\/first\.jpg(?:[?#]|$)/.test(e.name));
    const messungen = start ? [start] : bilder.filter((e) => /\/facade-\d+\.(?:avif|webp|jpg)(?:[?#]|$)/.test(e.name));
    return messungen.length > 0 && messungen.every((bild) => {
      let bytes = 0;
      for (const e of dateien) {
        if (e.responseStart >= bild.responseStart && e.responseEnd <= bild.responseEnd) {
          bytes += e.encodedBodySize || e.transferSize;
        }
      }
      return bild.responseEnd - bild.responseStart > bytes / 250;
    });
  }
  function maisonEinflugBereit(v) {
    const bereiche = v.buffered;
    const dauer = v.duration;
    const ende = bereiche.length && bereiche.start(0) < 0.1 ? bereiche.end(0) : 0;
    const bekannt = Number.isFinite(dauer) && dauer > 0;
    const geladen = bekannt && (ende >= dauer - 0.05 || !bereiche.length && v.readyState === 4);
    const kurz = bekannt && dauer <= 2.1 && !bereiche.length && v.readyState >= 3;
    const bereit = v.readyState >= 2 && (geladen || kurz || bekannt && ende >= dauer * 0.75);
    return { bereit, geladen };
  }
  let maisonLadeabbruch = null;
  function maisonEinflug(v, nochAktiv, zeigen) {
    stopEntryWatch();
    const frist = performance.now() + 15e3;
    let gestartet = false, anfang = 0, dekoderSeit = 0;
    const hinweis = document.getElementById("ma-laden");
    const zurueck = document.getElementById("ma-zurueck");
    function warten(an) {
      hinweis.hidden = !an;
      zurueck.hidden = !an || maisonLadeabbruch !== abbrechen;
      netHairline(an);
    }
    function aufraeumen() {
      maisonLadeabbruch = null;
      clearInterval(takt);
      clearTimeout(state.entryNetTimer);
      warten(false);
    }
    function abbrechen() {
      if (!nochAktiv()) return;
      state.entering = false;
      stopEntryWatch();
      clearTimeout(state.facadeRevealTimer);
      releaseFloorAcknowledgement();
      v.classList.remove("is-selected");
      maisonEinflugFreigeben();
      state.entryVideo = null;
      el.dim.classList.remove("is-entry");
      el.exterior.classList.remove("is-entering");
      openPanel();
    }
    const ausfall = () => {
      if (state.entryVideo === v && state.entering) fallbackToInterior();
    };
    function pruefen() {
      if (!nochAktiv() || v.error) return ausfall();
      if (document.hidden) {
        dekoderSeit = 0;
        return;
      }
      const jetzt = performance.now();
      const { bereit, geladen } = maisonEinflugBereit(v);
      if (!gestartet && bereit) {
        if (v.currentTime > 0.04) v.currentTime = 0;
        anfang = v.currentTime;
        gestartet = true;
        maisonFilm(v).catch(() => {
          if (maisonLadeabbruch === abbrechen) ausfall();
        });
      }
      if (gestartet && !v.seeking && v.currentTime - anfang >= 1 / 24) {
        let panorama = function() {
          if (!maisonEinflugBereit(v).geladen) return;
          v.removeEventListener("progress", panorama);
          if (state.entryVideo === v && state.entering) preloadInterior();
        };
        aufraeumen();
        const stoppen = watchPlayback(v, { onWaiting: warten, onStall: ausfall });
        state.entryStopWatch = () => {
          v.removeEventListener("progress", panorama);
          stoppen();
        };
        afterFrame(zeigen);
        if (geladen) panorama();
        else v.addEventListener("progress", panorama);
        return;
      }
      if (geladen) {
        if (!dekoderSeit) dekoderSeit = jetzt;
        if (jetzt - dekoderSeit >= STALL_MS) ausfall();
      } else {
        dekoderSeit = 0;
        if (jetzt >= frist) ausfall();
      }
    }
    const takt = setInterval(pruefen, 50);
    state.entryStopWatch = aufraeumen;
    maisonLadeabbruch = abbrechen;
    if (parent !== window) parent.postMessage({ maisonStart: state.activeFloor }, "*");
    state.entryNetTimer = setTimeout(() => {
      if (nochAktiv()) warten(true);
    }, 600);
    startLoading(v);
    pruefen();
  }
  function maisonZeigen(level) {
    if (!finePointer() || state.entering || state.stage !== "exterior") return;
    clearTimeout(state.leaveTimer);
    if (!el.panel.classList.contains("is-open")) {
      setActiveFloor(level);
      return;
    }
    if (state.activeFloor === level) return;
    state.leaveTimer = setTimeout(() => {
      if (state.stage === "exterior" && !state.entering) setActiveFloor(level);
    }, 180);
  }
  function maisonKarte(etage) {
    var _a;
    if (!etage.plan) (_a = el.panelBody.querySelector(".panel-plan")) == null ? void 0 : _a.remove();
    const hinweis = document.createElement("p");
    hinweis.className = "ma-muster";
    hinweis.textContent = {
      de: "Alle fünf Etagen zeigen dieselbe Musterwohnung.",
      fr: "Les cinq étages présentent le même appartement témoin.",
      it: "Tutti e cinque i piani mostrano lo stesso appartamento campione.",
      en: "All five floors show the same sample apartment."
    }[window.SWI.l];
    const taste = el.panelBody.querySelector("[data-enter]");
    const eintritt = document.createElement("div");
    eintritt.className = "ma-eintritt";
    taste.before(eintritt);
    eintritt.append(hinweis, taste);
    const daten = document.createElement("div");
    daten.className = "ma-daten";
    const verfuegbar = el.panelBody.querySelector(".panel-availability");
    verfuegbar.before(daten);
    daten.append(verfuegbar, el.panelBody.querySelector(".panel-chips"));
    el.panelBody.querySelector(".panel-specs").after(el.panelBody.querySelector(".panel-desc"));
  }
  function maisonGroesse(vw, vh, format) {
    if (vw > vh) return 1;
    const platz = isPhonePortrait() ? Math.min(vh * 0.64, vh - 235) : vh * 0.64;
    return Math.max(1, Math.min(1.72, platz * format / vw));
  }
  function maisonOben(vh, h) {
    const mitte = (vh - h) / 2;
    return isPhonePortrait() ? Math.max(mitte, Math.min(98, vh - h - 60)) : mitte;
  }
  function maisonAnkunft() {
    if (innerWidth > innerHeight || reduced()) return;
    const w = innerWidth, h = innerHeight, voll = Math.max(w, h * INTRO_IMAGE_ASPECT);
    const x = (w - voll) * 0.64 + voll / 2 - w / 2, f = el.frame;
    const y = h / 2 - f.offsetTop - f.offsetHeight / 2, titel = document.getElementById("exterior-copy");
    if (!el.introVideo.classList.contains("is-visible")) return;
    f.style.transition = "none";
    f.style.transform = `translate3d(${x}px,${y}px,0) scale(${voll / f.offsetWidth})`;
    titel.style.transition = "none";
    titel.style.opacity = "0";
    f.getBoundingClientRect();
    f.style.transition = "transform 1.15s cubic-bezier(.45,.05,.25,1) .12s";
    f.style.transform = "translate3d(0,0,0) scale(1)";
    setTimeout(() => {
      titel.style.transition = "opacity .3s linear";
      titel.style.opacity = "";
    }, 1050);
    setTimeout(() => {
      f.style.transition = f.style.transform = titel.style.transition = "";
    }, 1400);
  }
  async function maisonFilm(film) {
    return film.play();
  }
  function maisonEinflugFreigeben() {
    const film = state.entryVideo;
    if (!film || !film.hasAttribute("src")) return;
    film.pause();
    state.primedVideos.delete(film);
    film.removeAttribute("src");
    film.preload = "none";
    film.load();
  }
  (() => {
    const sprache = window.SWI.l;
    const ladetext = document.createElement("div");
    ladetext.id = "ma-laden";
    ladetext.hidden = true;
    ladetext.setAttribute("role", "status");
    ladetext.textContent = {
      de: "Einflug wird geladen …",
      fr: "Chargement du survol…",
      it: "Caricamento del volo…",
      en: "Loading fly-through…"
    }[sprache];
    const zurueck = document.createElement("button");
    zurueck.id = "ma-zurueck";
    zurueck.type = "button";
    zurueck.hidden = true;
    zurueck.textContent = { de: "Zurück", fr: "Retour", it: "Indietro", en: "Back" }[sprache];
    zurueck.addEventListener("click", () => ladeabbruch());
    const ladeleiste = document.createElement("div");
    ladeleiste.id = "ma-ladeleiste";
    ladeleiste.append(ladetext, zurueck);
    document.body.append(ladeleiste);
    if (sprache === "fr") {
      el.roomRail.querySelector('[data-room="bathroom"]').textContent = rooms.bathroom.label;
      for (const id of ["kitchen", "bathroom"]) roomImg(id).alt = rooms[id].alt;
    }
    const fassade = el.img;
    const jpeg = fassade.getAttribute("src");
    let versuch = 0;
    function ersatzbild(manuell) {
      var _a;
      if (fassade.naturalWidth) return;
      if (manuell !== true && (!fassade.complete || fassade.dataset.ersatz)) return;
      const quellen = (_a = fassade.closest("picture")) == null ? void 0 : _a.querySelectorAll("source");
      if (!(quellen == null ? void 0 : quellen.length)) return;
      fassade.dataset.ersatz = "jpeg";
      fassade.src = manuell === true ? jpeg + "?bild=" + ++versuch : jpeg;
      fassade.removeAttribute("srcset");
      for (const quelle of quellen) quelle.media = "not all";
    }
    function pruefeFassade() {
      if (!fassade.naturalWidth && !fassade.dataset.ersatz) setTimeout(ersatzbild, 100);
    }
    fassade.addEventListener("load", pruefeFassade);
    fassade.addEventListener("error", pruefeFassade);
    pruefeFassade();
    const neu = document.createElement("button");
    neu.type = "button";
    neu.className = "ma-neu";
    neu.hidden = true;
    neu.textContent = {
      de: "Bild erneut laden",
      fr: "Recharger l’image",
      it: "Ricarica l’immagine",
      en: "Reload image"
    }[sprache];
    let kontrollbild = null, wartezeit = 0;
    function bildstand() {
      const raum = state.stage === "interior";
      const bild = raum ? roomImg(state.room) : state.stage === "exterior" ? fassade : null;
      const sichtbar = bild && !state.entering && !state.transitioning && (raum || !el.panel.classList.contains("is-open"));
      fassade.classList.toggle("ma-fehlt", fassade.complete && !fassade.naturalWidth);
      if (kontrollbild === bild && sichtbar && !bild.naturalWidth && (wartezeit && !bild.complete || !neu.hidden)) return;
      clearTimeout(wartezeit);
      wartezeit = 0;
      kontrollbild = bild;
      neu.hidden = true;
      if (!sichtbar || bild.naturalWidth) return;
      const szene = raum ? el.sceneInterior : el.exterior;
      if (neu.parentElement !== szene) szene.append(neu);
      wartezeit = setTimeout(() => {
        wartezeit = 0;
        neu.hidden = !!bild.naturalWidth;
      }, bild.complete ? 200 : 3400);
    }
    for (const bild of [fassade, ...el.roomImgs]) {
      bild.addEventListener("load", bildstand);
      bild.addEventListener("error", bildstand);
    }
    neu.addEventListener("click", () => {
      neu.hidden = true;
      if (state.stage === "interior") {
        roomReady.delete(state.room);
        previewReady.delete(state.room);
        const foto = roomImg(state.room);
        foto.dataset.failed = "1";
        foto.dataset.versuch = String(Number(foto.dataset.versuch || 0) + 1);
        warmRoom(state.room, true);
        el.back.focus({ preventScroll: true });
      } else if (state.stage === "exterior") {
        ersatzbild(true);
        el.exterior.focus({ preventScroll: true });
      }
      bildstand();
    });
    const klein = matchMedia("(max-width:767px), (max-height:560px)");
    const kartenFokus = () => {
      el.panelBody.tabIndex = klein.matches ? 0 : -1;
    };
    el.panelBody.setAttribute("role", "region");
    el.panelBody.setAttribute("aria-label", el.panel.getAttribute("aria-label"));
    klein.addEventListener("change", kartenFokus);
    kartenFokus();
    el.exterior.addEventListener("pointerdown", (e) => {
      if (!state.entering && !e.target.closest(".floor[data-floor],#floor-rail,#floor-panel")) {
        state.touchArmed = 0;
        setActiveFloor(null);
      }
    });
    el.floorPaths.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || e.shiftKey || !state.touchArmed || !el.panel.classList.contains("is-open")) return;
      e.preventDefault();
      el.panelClose.focus({ preventScroll: true });
    });
    const auswahl = document.createElement("button");
    auswahl.type = "button";
    auswahl.id = "ma-direkt";
    auswahl.textContent = { de: "Etage wählen", fr: "Choisir un étage", it: "Scelga il piano", en: "Choose a floor" }[sprache];
    auswahl.addEventListener("click", () => {
      var _a;
      if (state.stage !== "intro") return;
      if (state.introStarted) (_a = introRun == null ? void 0 : introRun.ueberspringen) == null ? void 0 : _a.call(introRun);
      else startIntro(true);
    });
    document.body.append(auswahl);
    const startbild = el.introImage;
    const bereit = () => {
      if (startbild.naturalWidth) startbild.classList.add("ma-geladen");
      else if (!startbild.dataset.ersatz) {
        startbild.dataset.ersatz = "fassade";
        startbild.src = fassade.currentSrc || fassade.src;
      }
    };
    startbild.addEventListener("load", bereit);
    startbild.addEventListener("error", bereit);
    if (startbild.complete) bereit();
    if (sprache === "fr" || sprache === "it") {
      for (const f of F.floors) {
        const zahl = /^(\d+) apartments · 1 available$/.exec(f.availability);
        if (zahl) f.availability = zahl[1] + (sprache === "fr" ? " appartements · 1 disponible" : " appartamenti · 1 disponibile");
      }
    }
    const [weiter, bad, bezeichnung] = {
      de: ["Zur Küche", "Zum Bad", "Visualisierung"],
      fr: ["Voir la cuisine", "Salle de bains", "Visualisation"],
      it: ["Vai in cucina", "Vai in bagno", "Visualizzazione"],
      en: ["View kitchen", "View bathroom", "Visualisation"]
    }[sprache];
    const kurz = {
      de: ["Garten", "Etage", "Penthouse"],
      fr: ["Jardin", "Étage", "Attique"],
      it: ["Giardino", "Piano", "Attico"],
      en: ["Garden", "Floor", "Penthouse"]
    }[sprache];
    for (const b of el.rail.querySelectorAll("button")) {
      const stufe = Number(b.dataset.level);
      b.querySelector(".floor-rail-label").textContent = kurz[stufe === 1 ? 0 : stufe === 5 ? 2 : 1];
    }
    const vor = document.createElement("button");
    vor.type = "button";
    vor.className = "ma-weiter";
    el.sceneInterior.querySelector(".pano-controls").prepend(vor);
    vor.addEventListener("click", () => {
      if (state.room !== "bathroom") travelToRoom(state.room === "living" ? "kitchen" : "bathroom");
    });
    const marke = document.createElement("span");
    marke.className = "ma-vis";
    marke.textContent = bezeichnung;
    el.sceneInterior.append(marke);
    const kleiner = { de: "Vollbild verlassen", fr: "Quitter le plein écran", it: "Esci da schermo intero", en: "Exit full screen" }[sprache];
    const ersatz = () => el.sceneInterior.classList.contains("is-css-fullscreen");
    function vollText() {
      const text = fsElement() || ersatz() ? kleiner : C.interior.fullscreen;
      el.fullscreen.setAttribute("aria-label", text);
      el.fullscreen.title = text;
    }
    function fenster(an) {
      el.sceneInterior.classList.toggle("is-css-fullscreen", an);
      if (window !== parent) parent.postMessage({ maisonGross: an }, "*");
      vollText();
    }
    el.fullscreen.removeEventListener("click", toggleFullscreen);
    el.fullscreen.addEventListener("click", async () => {
      if (ersatz()) {
        fenster(false);
        return;
      }
      if (fsElement()) {
        toggleFullscreen();
        return;
      }
      const anfordern = el.sceneInterior.requestFullscreen || el.sceneInterior.webkitRequestFullscreen;
      if (anfordern) {
        try {
          await anfordern.call(el.sceneInterior);
          return;
        } catch {
          if (state.stage !== "interior") return;
        }
      }
      fenster(true);
    });
    for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, vollText);
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && ladeabbruch()) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        return;
      }
      if (ev.key === "Escape" && ersatz()) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        fenster(false);
      }
    }, true);
    vollText();
    const intro = el.introVideo;
    function deckung() {
      el.introScene.classList.toggle("ma-fassade", intro.currentTime > 0.82 && intro.classList.contains("is-visible"));
    }
    for (const evt of ["timeupdate", "seeking", "emptied", "loadeddata"]) intro.addEventListener(evt, deckung);
    new MutationObserver(deckung).observe(intro, { attributes: true, attributeFilter: ["class"] });
    for (const [nr, bild] of [[1, 90], [2, 85], [4, 91]]) {
      const film = entryVideoFor(nr);
      if (!film) continue;
      let frame = null;
      const uebergang = () => {
        if (film.paused || state.entryVideo !== film) return;
        if (state.stage === "video" && film.currentTime >= bild / 24) {
          film.pause();
          finishIntoInterior();
          return;
        }
        frame = requestAnimationFrame(uebergang);
      };
      film.addEventListener("playing", () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(uebergang);
      });
    }
    const karte = () => state.activeFloor && el.panel.classList.contains("is-open") ? "/" + state.activeFloor : "";
    const anker = () => state.stage === "intro" ? "" : state.stage === "exterior" ? "#maison" + karte() : state.stage === "interior" ? "#maison/" + state.floor.level + "/" + state.room : null;
    const innen = /^#maison\/([1-5])(?:\/(living|kitchen|bathroom))?$/;
    let letzte = "", ausstehend = null, geladen = false;
    function zustand() {
      const start = state.stage === "intro", aussen = state.stage === "exterior", raum = state.stage === "interior";
      if (!raum && ersatz()) fenster(false);
      if (raum) vollText();
      el.exterior.inert = !aussen || state.entering;
      el.panel.inert = !aussen || state.entering || !el.panel.classList.contains("is-open");
      el.sceneInterior.inert = !raum;
      el.introScene.inert = !start;
      auswahl.hidden = !start;
      for (const knopf of document.querySelectorAll("g.hotspot")) knopf.setAttribute("tabindex", knopf.classList.contains("is-current") ? "0" : "-1");
      vor.hidden = !raum || state.room === "bathroom";
      vor.disabled = state.transitioning;
      const titel = state.room === "living" ? weiter : bad;
      if (vor.textContent !== titel) vor.textContent = titel;
      bildstand();
      const ziel2 = anker();
      if (ziel2 === null || state.entering || state.transitioning || start && state.introStarted) return;
      if (ausstehend !== null) {
        const wert = ausstehend;
        ausstehend = null;
        if (wert !== ziel2) {
          springen(wert);
          return;
        }
      }
      if (ziel2 === letzte) return;
      letzte = ziel2;
      if (geladen && window.parent !== window) parent.postMessage({ maisonRaum: ziel2 }, "*");
      el.exterior.tabIndex = -1;
      if (aussen && karte()) return;
      const fokus = start ? el.introCta : raum ? el.back : el.exterior;
      if (fokus && document.hasFocus()) fokus.focus({ preventScroll: true });
    }
    function ladeabbruch(verlauf = false) {
      var _a;
      if (!maisonLadeabbruch || !state.entering || state.stage !== "exterior") return false;
      ausstehend = null;
      maisonLadeabbruch();
      letzte = anker();
      zustand();
      (_a = el.panelBody.querySelector("[data-enter]")) == null ? void 0 : _a.focus({ preventScroll: true });
      if (!verlauf && parent !== window) parent.postMessage({ maisonAbbruch: true }, "*");
      return true;
    }
    function springen(ziel2, verlauf = false) {
      const hit = innen.exec(ziel2);
      if (!hit && ziel2 !== "" && ziel2 !== "#maison") return;
      if ((verlauf || ziel2 !== letzte) && ladeabbruch(verlauf)) return;
      if (state.entering || state.transitioning || state.stage === "video" || state.stage === "intro" && state.introStarted) {
        if (!verlauf && ausstehend === null && ziel2 === letzte) return;
        ausstehend = ziel2;
        return;
      }
      if (ziel2 === anker() && ausstehend === null) return;
      letzte = ziel2;
      if (ziel2 === "") {
        returnToIntro();
        zustand();
        return;
      }
      if (state.stage === "intro") {
        el.introScene.classList.add("is-hidden");
        document.body.classList.add("has-arrived");
        state.stage = "exterior";
        state.introStarted = true;
      }
      if (!(hit == null ? void 0 : hit[2])) {
        exitToExterior();
        setActiveFloor(hit ? Number(hit[1]) : null);
        zustand();
        return;
      }
      const etage = floorByLevel(Number(hit[1])), raum = hit[2];
      if (state.stage === "interior" && state.floor === etage) {
        warmRoom(raum, true);
        setRoom(raum);
        applyInteriorCopy();
        updateHint();
        zustand();
        return;
      }
      if (state.stage === "interior") exitToExterior();
      setActiveFloor(null);
      state.floor = etage;
      finishIntoInterior(raum);
      zustand();
    }
    const aenderung = new MutationObserver(zustand);
    aenderung.observe(el.panelBody, { childList: true });
    for (const elmt of [el.introScene, el.exterior, el.panel, el.sceneInterior, el.back, ...el.roomLayers]) {
      aenderung.observe(elmt, { attributes: true, attributeFilter: ["class", "disabled"] });
    }
    addEventListener("message", (e) => {
      var _a, _b;
      if (e.source !== parent) return;
      if ((_a = e.data) == null ? void 0 : _a.maisonAbbruch) ladeabbruch();
      else if (typeof ((_b = e.data) == null ? void 0 : _b.maisonZiel) === "string") {
        const ziel2 = e.data.maisonZiel;
        springen(ziel2, e.data.verlauf);
        if (e.data.verlauf && e.data.maisonWiederholen && state.stage === "exterior" && !state.entering && state.activeFloor && ziel2 === "#maison/" + state.activeFloor) {
          acknowledgeFloor(state.activeFloor);
          enterFloor(state.activeFloor);
        }
      }
    });
    const ziel = location.hash;
    if (ziel && (ziel === "#maison" || innen.test(ziel))) springen(ziel);
    geladen = true;
    zustand();
    if (parent !== window) parent.postMessage({ maisonBereit: true }, "*");
  })();
})();
