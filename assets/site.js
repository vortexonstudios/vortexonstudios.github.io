/* config (src/lib/browser.js) */
window.VX_CONFIG = {"icons":{"play":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z\" fill=\"currentColor\" stroke=\"none\"/>\u003c/svg>","pause":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M8 5v14M16 5v14\" stroke-width=\"3.2\"/>\u003c/svg>","previous":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M6 5.5v13\" stroke-width=\"2.4\"/>\u003cpath d=\"M19 6.4v11.2a.8.8 0 0 1-1.25.66l-8.25-5.6a.8.8 0 0 1 0-1.32l8.25-5.6A.8.8 0 0 1 19 6.4Z\" fill=\"currentColor\" stroke=\"none\"/>\u003c/svg>","next":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M18 5.5v13\" stroke-width=\"2.4\"/>\u003cpath d=\"M5 6.4v11.2a.8.8 0 0 0 1.25.66l8.25-5.6a.8.8 0 0 0 0-1.32l-8.25-5.6A.8.8 0 0 0 5 6.4Z\" fill=\"currentColor\" stroke=\"none\"/>\u003c/svg>","volume":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M4 9.6v4.8h3.4l4.6 3.7V5.9L7.4 9.6H4Z\"/>\u003cpath d=\"M15.6 9.2a4 4 0 0 1 0 5.6M18.4 6.6a7.8 7.8 0 0 1 0 10.8\"/>\u003c/svg>","muted":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M4 9.6v4.8h3.4l4.6 3.7V5.9L7.4 9.6H4Z\"/>\u003cpath d=\"M16.2 9.6l4.8 4.8M21 9.6l-4.8 4.8\"/>\u003c/svg>","close":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M6 6l12 12M18 6 6 18\"/>\u003c/svg>","arrow":"\u003csvg class=\"icon icon--ui\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M4 12h15M13 6l6 6-6 6\"/>\u003c/svg>"},"shapes":["\u003csvg class=\"shape shape--square\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003crect x=\"3.6\" y=\"3.6\" width=\"16.8\" height=\"16.8\" rx=\"2.8\"/>\u003c/svg>","\u003csvg class=\"shape shape--circle\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003ccircle cx=\"12\" cy=\"12\" r=\"8.6\"/>\u003c/svg>","\u003csvg class=\"shape shape--triangle\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M12 4.4 20.5 19.4h-17Z\"/>\u003c/svg>","\u003csvg class=\"shape shape--cross\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">\u003cpath d=\"M4.4 4.4l15.2 15.2M19.6 4.4 4.4 19.6\"/>\u003c/svg>"],"langs":{"tr":{"strings":{"player.play":"Çal","player.pause":"Duraklat","player.previous":"Önceki parça","player.next":"Sonraki parça","player.volume":"Ses düzeyi","player.label":"Müzik çalar","player.mute":"Sesi kapat","player.unmute":"Sesi aç","player.seek":"Parça konumu","player.position":"{elapsed} / {total}","player.close":"Çaları kapat","player.gamePage":"{album}: oyun sayfası","player.nowPlaying":"Çalıyor: {title}","player.error":"Parça yüklenemedi"},"gameUrl":"/oyunlar/{slug}/","musicUrl":"/muzik/"},"en":{"strings":{"player.play":"Play","player.pause":"Pause","player.previous":"Previous track","player.next":"Next track","player.volume":"Volume","player.label":"Music player","player.mute":"Mute","player.unmute":"Unmute","player.seek":"Track position","player.position":"{elapsed} / {total}","player.close":"Close player","player.gamePage":"{album}: game page","player.nowPlaying":"Now playing: {title}","player.error":"This track could not be loaded"},"gameUrl":"/en/games/{slug}/","musicUrl":"/en/music/"}}};

/* 00-core.js */
/* Core: the VX namespace, per-page initialisers, in-place navigation, menu, small shared behaviours.
 *
 * VX.onPage(name, fn)   run fn(main) whenever a page with <main data-page="name"> is shown
 *                       ('*' = every page). fn may return a cleanup function, called before the page leaves.
 * VX.navigate(url)      swap to another page of the site without a full reload (#vx-player survives).
 * VX.motionOK()         false when the visitor prefers reduced motion.
 * Events on document:   'vx:page' after a page is initialised, 'vx:leave' before it is replaced.
 */
(() => {
  'use strict';

  const VX = (window.VX = window.VX || {});
  const root = document.documentElement;
  const initialisers = new Map(); // page name -> [fn]
  let cleanups = [];
  let started = false;

  const currentMain = () => document.getElementById('icerik');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  VX.motionOK = () => !reducedMotion.matches;

  function run(fn, main) {
    try {
      const cleanup = fn(main);
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    } catch (err) {
      console.error(err);
    }
  }

  VX.onPage = (name, fn) => {
    if (!initialisers.has(name)) initialisers.set(name, []);
    initialisers.get(name).push(fn);
    // Registered after the page was set up (script order does not matter): run it now.
    const main = currentMain();
    if (started && main && (name === '*' || name === main.dataset.page)) run(fn, main);
  };

  function initPage() {
    const main = currentMain();
    if (!main) return;
    for (const name of ['*', main.dataset.page]) {
      for (const fn of initialisers.get(name) || []) run(fn, main);
    }
    document.dispatchEvent(new CustomEvent('vx:page', { detail: { main, page: main.dataset.page } }));
  }

  function leavePage() {
    document.dispatchEvent(new CustomEvent('vx:leave'));
    for (const cleanup of cleanups.splice(0)) {
      try {
        cleanup();
      } catch (err) {
        console.error(err);
      }
    }
  }

  /* --- Header state: clear glass at the very top of the page ------------------ */

  let scrollQueued = false;
  function syncTop() {
    scrollQueued = false;
    root.classList.toggle('is-top', window.scrollY < 8);
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(syncTop);
    }
  }, { passive: true });

  /* --- Delegated clicks: sheet menu, copy buttons ------------------------------ */

  const menu = () => document.getElementById('vx-menu');

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-vx-menu-open]')) {
      const dialog = menu();
      if (dialog && !dialog.open) dialog.showModal();
      return;
    }
    if (target.closest('[data-vx-menu-close]')) {
      menu()?.close();
      return;
    }

    const copy = target.closest('[data-vx-copy]');
    if (copy) copyText(copy);
  });

  async function copyText(button) {
    const label = button.querySelector('span');
    // A status line next to the button (role="status": announced politely) says what happened.
    const status = button.parentElement?.querySelector('[data-vx-copy-status]');
    const say = (text) => {
      if (!status || !text) return;
      status.textContent = ''; // the same message again is announced again
      requestAnimationFrame(() => {
        status.textContent = text;
      });
    };
    try {
      await navigator.clipboard.writeText(button.dataset.vxCopy);
    } catch {
      say(status?.dataset.failed); // no clipboard access: the address stays selectable next to the button
      return;
    }
    say(status?.dataset.done);
    if (!label || button.classList.contains('is-copied')) return;
    const original = label.textContent;
    label.textContent = button.dataset.copied || original;
    if (!status) label.setAttribute('aria-live', 'polite');
    button.classList.add('is-copied');
    setTimeout(() => {
      label.textContent = original;
      button.classList.remove('is-copied');
    }, 2200);
  }

  /* --- Every page: reveal on scroll, muted loops ------------------------------- */

  VX.onPage('*', (main) => {
    const items = [...main.querySelectorAll('.reveal')];
    if (!items.length || !VX.motionOK() || !('IntersectionObserver' in window)) return undefined;
    // What is already on screen stays as it is; only content further down fades in.
    const limit = window.innerHeight * 0.92;
    const below = items.filter((el) => el.getBoundingClientRect().top > limit);
    for (const el of items) if (!below.includes(el)) el.classList.add('is-in');
    root.classList.add('vx-reveal-on');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    below.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });

  VX.onPage('*', (main) => {
    const loops = [...main.querySelectorAll('video[data-vx-loop]')];
    if (!loops.length || !VX.motionOK() || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.play().catch(() => {});
        else target.pause();
      }
    }, { threshold: 0.35 });
    loops.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  });

  /* --- In-place navigation ------------------------------------------------------ */
  // Internal page links swap <head> meta, header, <main> and footer instead of reloading,
  // so anything outside them (the music player) keeps running. Any problem falls back to a normal load.

  const HEAD_SELECTOR = '[data-vx-head]';
  const assetVersion = (doc) => doc.querySelector('link[rel="stylesheet"]')?.getAttribute('href');
  let navigation = 0;

  function isPageLink(anchor, event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target || anchor.hasAttribute('download') || anchor.dataset.vxReload !== undefined) return false;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith('/')) return false;
    return !(url.pathname === location.pathname && url.search === location.search && url.hash);
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor || !isPageLink(anchor, event)) return;
    event.preventDefault();
    const url = new URL(anchor.href, location.href);
    if (url.pathname === location.pathname && url.search === location.search) {
      menu()?.close();
      window.scrollTo({ top: 0, behavior: VX.motionOK() ? 'smooth' : 'auto' });
      return;
    }
    VX.navigate(url.href);
  });

  function swapDocument(next) {
    root.lang = next.documentElement.lang;
    document.title = next.title;
    document.head.querySelectorAll(HEAD_SELECTOR).forEach((node) => node.remove());
    const anchor = document.head.querySelector('link[rel="stylesheet"]');
    next.head.querySelectorAll(HEAD_SELECTOR).forEach((node) => document.head.insertBefore(document.importNode(node, true), anchor));
    for (const id of ['vx-header', 'icerik', 'vx-footer']) {
      const from = document.getElementById(id);
      const to = next.getElementById(id);
      if (from && to) from.replaceWith(document.importNode(to, true));
    }
  }

  VX.navigate = async (href, { push = true, scrollY = null } = {}) => {
    const url = new URL(href, location.href);
    const ticket = ++navigation;
    root.classList.add('is-loading');
    try {
      const response = await fetch(url.pathname + url.search, { credentials: 'same-origin' });
      if (!response.ok || !(response.headers.get('content-type') || '').includes('text/html')) throw new Error('not a page');
      const next = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (!next.getElementById('icerik') || assetVersion(next) !== assetVersion(document)) throw new Error('needs a full load');
      if (ticket !== navigation) return; // a newer navigation took over

      if (push) {
        history.replaceState({ ...history.state, scrollY: window.scrollY }, '');
        history.pushState({}, '', url.href);
      }
      menu()?.close();
      leavePage();
      const swap = () => swapDocument(next);
      if (document.startViewTransition && VX.motionOK()) {
        const transition = document.startViewTransition(swap);
        transition.ready.catch(() => {}); // a quick second navigation skips the cross-fade; the swap still runs
        await transition.updateCallbackDone;
      } else {
        swap();
      }

      const anchorTarget = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (anchorTarget) anchorTarget.scrollIntoView();
      else window.scrollTo(0, scrollY ?? 0);
      syncTop();
      currentMain().focus({ preventScroll: true });
      initPage();
    } catch {
      location.href = url.href;
    } finally {
      if (ticket === navigation) root.classList.remove('is-loading');
    }
  };

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('popstate', (event) => {
    VX.navigate(location.href, { push: false, scrollY: event.state?.scrollY ?? 0 });
  });
  // With manual scroll restoration a reload would jump to the top: remember the position.
  window.addEventListener('pagehide', () => {
    history.replaceState({ ...history.state, scrollY: window.scrollY }, '');
  });

  /* --- Start ---------------------------------------------------------------------- */

  function start() {
    started = true;
    const saved = history.state?.scrollY;
    if (saved && !location.hash) window.scrollTo(0, saved);
    syncTop();
    initPage();
  }

  // The rest of the bundle registers its VX.onPage handlers first; then the page is set up.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else queueMicrotask(start);
})();

/* 10-hero.js */
/* Home page showcase: one featured game at a time, cross-fade, progress bar on the active tile.
 * Auto-advances every 7 s; holds while the pointer rests on the text or the strip, while keyboard focus
 * is inside, and while the tab is hidden. Arrow keys and horizontal swipes change the game.
 * With reduced motion it never advances on its own (the toggle button can still start it).
 */
(() => {
  'use strict';

  const INTERVAL = 7000;
  const SWIPE_MIN = 48;

  window.VX.onPage('home', (main) => {
    const hero = main.querySelector('[data-vx-hero]');
    if (!hero) return undefined;
    const slides = [...hero.querySelectorAll('.hero-slide')];
    const tiles = [...hero.querySelectorAll('[data-vx-hero-tile]')];
    const toggle = hero.querySelector('[data-vx-hero-toggle]');
    const slidesBox = hero.querySelector('.hero__slides');
    if (slides.length < 2 || tiles.length !== slides.length) return undefined;

    const abort = new AbortController();
    const on = (target, type, handler, options) => target.addEventListener(type, handler, { signal: abort.signal, ...options });

    let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
    let progress = null; // Animation of the active tile's bar: it is the timer
    let userPaused = !window.VX.motionOK();
    const holds = new Set(); // reasons to wait: 'pointer', 'focus'

    /** Lets the browser fetch a slide's images before it is shown. */
    function warm(i) {
      slides[i].querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
    }

    function syncPlayState() {
      hero.classList.toggle('is-paused', userPaused);
      toggle?.setAttribute('aria-label', userPaused ? toggle.dataset.labelPlay : toggle.dataset.labelPause);
      // Announce slide changes only when the visitor drives them.
      slidesBox.setAttribute('aria-live', userPaused ? 'polite' : 'off');
      if (!progress) return;
      if (userPaused) progress.cancel();
      else if (holds.size || document.hidden) progress.pause();
      else progress.play();
    }

    function restartProgress() {
      progress?.cancel();
      progress = null;
      if (userPaused) return;
      const bar = tiles[index].querySelector('.hero-tile__bar > span');
      progress = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: INTERVAL, easing: 'linear', fill: 'forwards' });
      progress.onfinish = () => show(index + 1);
      syncPlayState();
    }

    function show(next, { focusTile = false } = {}) {
      next = (next + slides.length) % slides.length;
      if (next !== index) {
        const from = slides[index];
        const to = slides[next];
        to.hidden = false;
        warm(next);
        void to.offsetWidth; // let the hidden state apply so the cross-fade has a start
        from.classList.remove('is-active');
        from.inert = true;
        to.classList.add('is-active');
        to.inert = false;
        tiles[index].classList.remove('is-active');
        tiles[index].removeAttribute('aria-current');
        tiles[next].classList.add('is-active');
        tiles[next].setAttribute('aria-current', 'true');
        index = next;
        warm((next + 1) % slides.length);
      }
      if (focusTile) tiles[index].focus();
      restartProgress();
    }

    tiles.forEach((tile, i) => {
      on(tile, 'click', () => show(i));
      on(tile, 'pointerenter', () => warm(i));
      on(tile, 'focus', () => warm(i));
    });

    on(toggle, 'click', () => {
      userPaused = !userPaused;
      if (userPaused) syncPlayState();
      else restartProgress();
    });

    on(hero, 'keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1), { focusTile: tiles.includes(document.activeElement) });
    });

    // Hold while a mouse rests on the text block or the strip (not the whole picture, or it would never advance).
    for (const zone of hero.querySelectorAll('.hero-slide__text, .hero__strip-inner')) {
      on(zone, 'pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
          holds.add('pointer');
          syncPlayState();
        }
      });
      on(zone, 'pointerleave', () => {
        holds.delete('pointer');
        syncPlayState();
      });
    }

    const syncFocusHold = () => {
      if (hero.querySelector(':focus-visible')) holds.add('focus');
      else holds.delete('focus');
      syncPlayState();
    };
    on(hero, 'focusin', syncFocusHold);
    on(hero, 'focusout', () => requestAnimationFrame(syncFocusHold));
    on(document, 'visibilitychange', syncPlayState);

    // Horizontal swipe on touch screens.
    let swipe = null;
    on(hero, 'pointerdown', (event) => {
      swipe = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
    });
    on(hero, 'pointerup', (event) => {
      if (!swipe) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    });
    on(hero, 'pointercancel', () => { swipe = null; });

    // Fetch the second slide once the first paint is out of the way.
    const warmNext = () => warm((index + 1) % slides.length);
    if (document.readyState === 'complete') setTimeout(warmNext, 600);
    else on(window, 'load', () => setTimeout(warmNext, 600), { once: true });

    restartProgress();
    syncPlayState();

    return () => {
      abort.abort();
      progress?.cancel();
    };
  });
})();

/* 20-player.js */
/* Music player: one <audio> element, one bar fixed to the bottom of the viewport (built inside #vx-player when
 * the first track is started) and every [data-vx-track] row on every page (markup contract: TASARIM section 9).
 *
 * Queue    the list the pressed row belongs to: the closest [data-vx-queue] container, else the closest
 *          .track-list, else the whole page. It plays through to its end and stops there.
 * Rows     pressing another row switches, pressing the current row toggles pause. Rows of the loaded track
 *          carry .is-current, and aria-pressed="true" while it plays. Rows are synchronised again after every
 *          in-place navigation; the audio element sits outside the swapped regions and simply keeps playing.
 * Lists    <button data-vx-play="<id of a container>"> starts the first row inside that container (or toggles
 *          pause when the current track is one of its rows). It carries .is-playing while one of its rows
 *          plays; a child <span data-play="…" data-pause="…"> gets the matching label as its text.
 * Text     strings, URL patterns and icons come from window.VX_CONFIG (src/lib/browser.js) in both languages.
 * Storage  only the volume is remembered (localStorage "vx-volume"). No cookies, no listening history.
 */
(() => {
  'use strict';

  const VX = window.VX;
  const mount = document.getElementById('vx-player');
  if (!VX || !mount) return;

  const root = document.documentElement;
  const CONFIG = window.VX_CONFIG || {};
  const ICONS = CONFIG.icons || {};
  const SHAPES = CONFIG.shapes || [];
  const LANGS = CONFIG.langs || {};

  const ROW = '[data-vx-track]';
  const VOLUME_KEY = 'vx-volume';
  const ARTIST = 'Vortexon Studios';
  const SEEK_STEP = 5; // seconds per arrow key
  const SEEK_PAGE = 30; // seconds per PageUp / PageDown
  const RESTART_AFTER = 3; // "previous" restarts the track when it is further in than this
  const BAR = 2; // waveform bar and gap, CSS px
  const GAP = 2;
  const AIR = 12; // free space kept between the page content and the bar, CSS px

  const audio = new Audio();
  audio.preload = 'none';
  const session = 'mediaSession' in navigator ? navigator.mediaSession : null;

  let queue = []; // [{ id, src, title, album, game, dur, peaks, art }]
  let index = -1;
  let ui = null; // element references, once the bar exists
  let colors = null;
  let wave = null; // bar heights 0..1 of the current track, or null (plain progress bar)
  let waveStamp = 0;
  let bars = null; // { count, values }: the waveform resampled to the canvas width
  let drawKey = '';
  let failed = false;
  let buffering = false;
  let pendingSeek = null; // a position asked for before the file has metadata
  let scrub = null; // 0..1 while the seek bar is dragged
  let scrubPointer = null;
  let hover = null; // 0..1 under the mouse
  let frame = 0;
  let lastSecond = -1;
  let lastPixel = -1;
  const peaksCache = new Map();

  /* --- Small helpers ------------------------------------------------------------ */

  const langConfig = () => LANGS[root.lang] || LANGS.tr || { strings: {} };
  const t = (key, vars = {}) => String(langConfig().strings[key] || '')
    .replace(/\{(\w+)\}/g, (_, name) => (vars[name] === undefined ? '' : String(vars[name])));

  function clock(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const current = () => queue[index] || null;
  const hasNext = () => index >= 0 && index < queue.length - 1;
  const isPlaying = () => Boolean(current()) && !audio.paused && !failed;
  const duration = () => {
    const track = current();
    return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (track ? track.dur : 0);
  };
  const position = () => {
    if (scrub !== null) return scrub * duration();
    if (pendingSeek !== null) return pendingSeek;
    return audio.currentTime || 0;
  };
  const rowsOf = (id) => document.querySelectorAll(`${ROW}[data-vx-track="${CSS.escape(id)}"]`);

  const describe = (row) => ({
    id: row.dataset.vxTrack,
    src: row.dataset.src,
    title: row.dataset.title || '',
    album: row.dataset.album || '',
    game: row.dataset.game || '',
    dur: Number(row.dataset.dur) || 0,
    peaks: row.dataset.peaks || '',
    art: row.dataset.art || '',
  });

  function storedVolume() {
    try {
      const value = parseFloat(localStorage.getItem(VOLUME_KEY));
      return Number.isFinite(value) ? clamp(value, 0, 1) : 1;
    } catch {
      return 1;
    }
  }

  function storeVolume(value) {
    try {
      localStorage.setItem(VOLUME_KEY, String(value));
    } catch {
      // storage is not available (private mode): the volume simply is not remembered
    }
  }

  audio.volume = storedVolume();

  /* --- The bar -------------------------------------------------------------------- */

  const template = () => `
<section class="player" data-state="paused" hidden>
  <div class="player__inner">
    <div class="player__now">
      <a class="player__art" tabindex="-1" aria-hidden="true"><span class="player__art-blank">${SHAPES[1] || ''}</span><img alt="" width="96" height="96" decoding="async" hidden></a>
      <div class="player__text">
        <p class="player__title"></p>
        <p class="player__sub"><a class="player__album"><span></span>${ICONS.arrow || ''}</a><span class="player__error" hidden></span></p>
      </div>
    </div>
    <div class="player__transport">
      <button type="button" class="player__btn" data-act="previous">${ICONS.previous || ''}</button>
      <button type="button" class="player__btn player__btn--main" data-act="toggle"><span class="player__play">${ICONS.play || ''}</span><span class="player__pause">${ICONS.pause || ''}</span><span class="player__busy">${SHAPES.join('')}</span></button>
      <button type="button" class="player__btn" data-act="next">${ICONS.next || ''}</button>
    </div>
    <div class="player__seek">
      <span class="player__time" data-role="now" aria-hidden="true">0:00</span>
      <div class="player__wave is-plain" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0">
        <span class="player__bar"><span></span></span>
        <canvas></canvas>
        <span class="player__head"></span>
      </div>
      <span class="player__time" data-role="total" aria-hidden="true">0:00</span>
    </div>
    <div class="player__volume">
      <button type="button" class="player__btn player__btn--quiet" data-act="mute"><span class="player__vol-on">${ICONS.volume || ''}</span><span class="player__vol-off">${ICONS.muted || ''}</span></button>
      <input class="player__range" type="range" min="0" max="1" step="0.05" value="1">
    </div>
    <button type="button" class="player__btn player__btn--quiet player__close" data-act="close">${ICONS.close || ''}</button>
  </div>
  <p class="visually-hidden" role="status" aria-live="polite"></p>
</section>`;

  function build() {
    if (ui) return;
    mount.innerHTML = template();
    mount.append(audio); // not shown (no controls); kept in the document so the element is easy to find
    const el = mount.querySelector('.player');
    const q = (selector) => el.querySelector(selector);
    ui = {
      el,
      art: q('.player__art'),
      img: q('.player__art img'),
      title: q('.player__title'),
      album: q('.player__album'),
      albumText: q('.player__album > span'),
      error: q('.player__error'),
      previous: q('[data-act="previous"]'),
      toggle: q('[data-act="toggle"]'),
      next: q('[data-act="next"]'),
      now: q('[data-role="now"]'),
      total: q('[data-role="total"]'),
      wave: q('.player__wave'),
      canvas: q('canvas'),
      mute: q('[data-act="mute"]'),
      range: q('.player__range'),
      close: q('[data-act="close"]'),
      status: q('[role="status"]'),
    };

    const style = getComputedStyle(el);
    const color = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    colors = {
      played: color('--wave-played', '#c8f023'),
      rest: color('--wave-rest', 'rgba(241, 241, 236, 0.3)'),
      hover: color('--wave-hover', 'rgba(241, 241, 236, 0.6)'),
    };

    el.addEventListener('click', onAction);
    el.addEventListener('keydown', onKey);
    ui.range.addEventListener('input', onVolumeInput);
    ui.wave.addEventListener('pointerdown', onPointerDown);
    ui.wave.addEventListener('pointermove', onPointerMove);
    ui.wave.addEventListener('pointerup', (event) => endScrub(event, true));
    ui.wave.addEventListener('pointercancel', (event) => endScrub(event, false));
    ui.wave.addEventListener('pointerleave', () => {
      hover = null;
      paint();
    });
    ui.img.addEventListener('error', () => {
      ui.img.hidden = true;
    });
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(el);
    else window.addEventListener('resize', onResize);

    initSession();
    applyStrings();
  }

  function applyStrings() {
    if (!ui) return;
    const label = (el, text) => {
      el.setAttribute('aria-label', text);
      el.title = text;
    };
    ui.el.setAttribute('aria-label', t('player.label'));
    label(ui.previous, t('player.previous'));
    label(ui.next, t('player.next'));
    label(ui.close, t('player.close'));
    ui.wave.setAttribute('aria-label', t('player.seek'));
    ui.range.setAttribute('aria-label', t('player.volume'));
    renderTrack();
    syncState();
    syncVolume();
    paint(true);
  }

  function renderTrack() {
    const track = current();
    if (!ui || !track) return;
    const conf = langConfig();
    const href = track.game && conf.gameUrl ? conf.gameUrl.replace('{slug}', track.game) : (conf.musicUrl || '/');
    ui.title.textContent = track.title;
    ui.albumText.textContent = track.album;
    ui.album.setAttribute('href', href);
    ui.album.setAttribute('aria-label', t('player.gamePage', { album: track.album }));
    ui.art.setAttribute('href', href);
    if (track.art) {
      if (ui.img.getAttribute('src') !== track.art) ui.img.setAttribute('src', track.art);
      ui.img.hidden = false;
    } else {
      ui.img.hidden = true;
    }
    renderTotal();
  }

  function renderTotal() {
    if (!ui) return;
    const total = duration();
    ui.total.textContent = clock(total);
    ui.wave.setAttribute('aria-valuemax', String(Math.floor(total)));
    lastSecond = -1;
  }

  function announce(text) {
    if (ui) ui.status.textContent = text;
  }

  /* The bar floats above the page: the page keeps that much room free at its end (footer), at the end of the
     home hero (its strip stays visible) and for focus scrolling. See 72-music.css (.has-player). */
  function measure() {
    if (!ui || ui.el.hidden) return;
    const bottom = parseFloat(getComputedStyle(ui.el).bottom) || 0;
    root.style.setProperty('--player-space', `${Math.ceil(ui.el.offsetHeight + bottom + AIR)}px`);
  }

  /* Reserving the room changes the height of the home hero. Whatever the visitor is looking at further down
     the page must not move: the scroll position follows an element near the middle of the viewport.
     (Browsers with scroll anchoring have already done this by the time it is measured: then nothing is left to do.) */
  function keepInView(change) {
    const probe = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.4);
    const anchor = probe && probe.closest('#icerik') && !probe.closest('.hero') ? probe : null;
    const before = anchor ? anchor.getBoundingClientRect().top : 0;
    change();
    if (!anchor || !anchor.isConnected) return;
    const delta = anchor.getBoundingClientRect().top - before;
    if (Math.abs(delta) >= 1) window.scrollBy(0, delta);
  }

  function show() {
    if (!ui.el.hidden) return;
    keepInView(() => {
      ui.el.hidden = false;
      root.classList.add('has-player');
      measure();
    });
  }

  function hide() {
    if (!ui || ui.el.hidden) return;
    keepInView(() => {
      ui.el.hidden = true;
      root.classList.remove('has-player');
      root.style.removeProperty('--player-space');
    });
  }

  function onResize() {
    measure();
    drawKey = '';
    paint(true);
  }

  /* --- State -> interface ---------------------------------------------------------- */

  function syncRows() {
    const track = current();
    const playing = isPlaying();
    for (const row of document.querySelectorAll(ROW)) {
      const mine = Boolean(track) && row.dataset.vxTrack === track.id;
      row.classList.toggle('is-current', mine);
      row.setAttribute('aria-pressed', String(mine && playing));
    }
    for (const button of document.querySelectorAll('[data-vx-play]')) {
      const list = document.getElementById(button.dataset.vxPlay);
      const mine = Boolean(track) && Boolean(list) && [...list.querySelectorAll(ROW)].some((row) => row.dataset.vxTrack === track.id);
      const on = mine && playing;
      const label = button.querySelector('[data-play]');
      const text = label ? (on ? label.dataset.pause : label.dataset.play) : '';
      button.classList.toggle('is-playing', on);
      if (text && label.textContent !== text) label.textContent = text;
    }
  }

  function syncState() {
    const playing = isPlaying();
    if (ui) {
      const label = playing ? t('player.pause') : t('player.play');
      ui.el.dataset.state = failed ? 'error' : playing && buffering ? 'loading' : playing ? 'playing' : 'paused';
      ui.toggle.setAttribute('aria-label', label);
      ui.toggle.title = label;
      ui.next.setAttribute('aria-disabled', String(!hasNext()));
      ui.error.textContent = failed ? t('player.error') : '';
      ui.error.hidden = !failed;
      ui.album.hidden = failed;
    }
    syncRows();
    if (session) session.playbackState = !current() ? 'none' : playing ? 'playing' : 'paused';
    if (playing) loop();
  }

  function syncVolume() {
    if (!ui) return;
    const silent = audio.muted || audio.volume === 0;
    const shown = audio.muted ? 0 : audio.volume;
    const label = silent ? t('player.unmute') : t('player.mute');
    ui.range.value = String(shown);
    ui.range.style.setProperty('--value', String(shown));
    ui.range.setAttribute('aria-valuetext', `${Math.round(shown * 100)}%`);
    ui.mute.setAttribute('aria-label', label);
    ui.mute.title = label;
    ui.el.classList.toggle('is-muted', silent);
  }

  /* --- Progress: time, slider values, waveform -------------------------------------- */

  function paint(force) {
    if (!ui || !current()) return;
    const total = duration();
    const now = total > 0 ? Math.min(position(), total) : 0;
    const ratio = total > 0 ? now / total : 0;
    const width = ui.wave.clientWidth;

    const pixel = Math.round(ratio * width);
    if (force || pixel !== lastPixel) {
      lastPixel = pixel;
      ui.wave.style.setProperty('--progress', ratio.toFixed(4));
    }
    const second = Math.floor(now);
    if (force || second !== lastSecond) {
      lastSecond = second;
      ui.now.textContent = clock(now);
      ui.wave.setAttribute('aria-valuenow', String(second));
      ui.wave.setAttribute('aria-valuetext', t('player.position', { elapsed: clock(now), total: clock(total) }));
    }
    drawWave(ratio);
  }

  function loop() {
    if (frame) return;
    const tick = () => {
      frame = 0;
      paint();
      if (isPlaying() || scrub !== null) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  /** 200 measured values -> one value per bar (the loudest of its span). */
  function barsFor(count) {
    if (bars && bars.count === count && bars.stamp === waveStamp) return bars.values;
    const values = new Array(count);
    for (let i = 0; i < count; i++) {
      const from = Math.floor((i * wave.length) / count);
      const to = Math.max(from + 1, Math.floor(((i + 1) * wave.length) / count));
      let top = 0;
      for (let j = from; j < to && j < wave.length; j++) top = Math.max(top, wave[j]);
      values[i] = top;
    }
    bars = { count, stamp: waveStamp, values };
    return values;
  }

  function drawWave(ratio) {
    const canvas = ui.canvas;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const step = BAR + GAP;
    const count = Math.max(1, Math.floor((width + GAP) / step));
    const played = clamp(Math.round((ratio * width) / step), 0, count);
    const hovered = hover !== null && scrub === null ? clamp(Math.round((hover * width) / step), played, count) : played;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const key = [width, height, dpr, played, hovered, waveStamp].join('|');
    if (key === drawKey) return;
    drawKey = key;

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!wave) return; // no peaks: the plain bar (CSS) shows the progress

    const values = barsFor(count);
    const draw = (from, to, fill) => {
      if (to <= from) return;
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let i = from; i < to; i++) {
        const h = Math.max(2, values[i] * height);
        if (ctx.roundRect) ctx.roundRect(i * step, (height - h) / 2, BAR, h, 1);
        else ctx.rect(i * step, (height - h) / 2, BAR, h);
      }
      ctx.fill();
    };
    draw(0, played, colors.played);
    draw(played, hovered, colors.hover);
    draw(hovered, count, colors.rest);
  }

  function setWave(values) {
    wave = values;
    waveStamp += 1;
    drawKey = '';
    if (ui) {
      ui.wave.classList.toggle('is-plain', !values);
      paint(true);
    }
  }

  /** Peaks JSON ({ peaks[], rms[] }, 0..1) -> bar heights; null when the file is missing or unusable. */
  function shapeOf(data) {
    const peaks = data && Array.isArray(data.peaks) ? data.peaks : null;
    if (!peaks || peaks.length < 2) return null;
    const rms = Array.isArray(data.rms) && data.rms.length === peaks.length ? data.rms : peaks;
    // Peaks alone are nearly flat for loud material; the average with the RMS curve keeps the shape of the track.
    const values = peaks.map((peak, i) => (Number(peak) + Number(rms[i])) / 2);
    const top = Math.max(...values);
    return top > 0 && Number.isFinite(top) ? values.map((value) => clamp(value / top, 0, 1)) : null;
  }

  async function loadPeaks(track) {
    let values = peaksCache.get(track.peaks);
    if (values === undefined) {
      values = null;
      if (track.peaks) {
        try {
          const response = await fetch(track.peaks, { credentials: 'same-origin' });
          if (response.ok) values = shapeOf(await response.json());
        } catch {
          values = null;
        }
      }
      peaksCache.set(track.peaks, values);
    }
    const now = current();
    if (now && now.id === track.id) setWave(values);
  }

  /* --- Playback --------------------------------------------------------------------- */

  function play() {
    const attempt = audio.play();
    if (!attempt || !attempt.catch) return;
    attempt.catch((err) => {
      // AbortError: a newer track took over. NotAllowedError: the browser wants a gesture first; stay paused.
      if (err && err.name === 'NotSupportedError') fail();
      else syncState();
    });
  }

  function load(at) {
    index = at;
    const track = current();
    if (!track) return;
    build();
    failed = false;
    buffering = true;
    pendingSeek = null;
    scrub = null;
    lastPixel = -1;
    audio.preload = 'auto';
    audio.src = track.src;
    setWave(null);
    show();
    renderTrack();
    updateSession();
    play();
    syncState();
    paint(true);
    announce(t('player.nowPlaying', { title: track.title }));
    loadPeaks(track);
  }

  function retry() {
    const at = audio.currentTime || 0;
    failed = false;
    buffering = true;
    audio.load();
    pendingSeek = at > 0 ? at : null;
    play();
    syncState();
  }

  function fail() {
    failed = true;
    buffering = false;
    syncState();
    announce(t('player.error'));
  }

  function toggle() {
    if (!current()) return;
    if (failed) retry();
    else if (audio.paused) play();
    else audio.pause();
  }

  function seek(seconds) {
    if (!current() || failed) return;
    const to = clamp(seconds, 0, Math.max(0, duration() - 0.05));
    if (audio.readyState > 0) {
      pendingSeek = null;
      audio.currentTime = to;
    } else {
      pendingSeek = to; // applied as soon as the metadata is there
    }
    paint(true);
  }

  function next() {
    if (hasNext()) load(index + 1);
  }

  function previous() {
    if (!current()) return;
    if (index === 0 || position() > RESTART_AFTER) {
      if (failed) retry();
      seek(0);
    } else {
      load(index - 1);
    }
  }

  function toggleMute() {
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      if (audio.volume === 0) {
        audio.volume = 0.5;
        storeVolume(0.5);
      }
    } else {
      audio.muted = true;
    }
  }

  function close() {
    if (!ui) return;
    const track = current();
    const hadFocus = ui.el.contains(document.activeElement);
    queue = [];
    index = -1;
    failed = false;
    buffering = false;
    pendingSeek = null;
    scrub = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load(); // drops the download
    audio.preload = 'none';
    setWave(null);
    hide();
    syncState();
    announce('');
    if (session) {
      session.metadata = null;
      setAction('previoustrack', null);
      setAction('nexttrack', null);
    }
    if (hadFocus) {
      const row = track ? rowsOf(track.id)[0] : null;
      const target = row || document.getElementById('icerik');
      if (target) target.focus({ preventScroll: true });
    }
  }

  audio.addEventListener('play', () => {
    syncState();
    positionState();
  });
  audio.addEventListener('pause', () => {
    buffering = false;
    syncState();
    paint(true);
    positionState();
  });
  audio.addEventListener('playing', () => {
    buffering = false;
    syncState();
  });
  audio.addEventListener('canplay', () => {
    if (!buffering) return;
    buffering = false;
    syncState();
  });
  audio.addEventListener('waiting', () => {
    buffering = true;
    syncState();
  });
  audio.addEventListener('loadedmetadata', () => {
    if (pendingSeek !== null) seek(pendingSeek);
    renderTotal();
    paint(true);
    positionState();
  });
  audio.addEventListener('durationchange', () => {
    if (!current()) return;
    renderTotal();
    paint(true);
  });
  audio.addEventListener('timeupdate', () => paint());
  audio.addEventListener('seeked', () => {
    paint(true);
    positionState();
  });
  audio.addEventListener('ended', () => {
    if (hasNext()) {
      load(index + 1);
      return;
    }
    // End of the queue: stop, ready to start again from the top of the last track.
    audio.pause();
    seek(0);
    syncState();
  });
  audio.addEventListener('error', () => {
    if (current()) fail();
  });
  audio.addEventListener('volumechange', syncVolume);

  /* --- Media Session (lock screen, media keys) ---------------------------------------- */

  function setAction(name, handler) {
    try {
      session.setActionHandler(name, handler);
    } catch {
      // this browser does not know the action
    }
  }

  function initSession() {
    if (!session) return;
    setAction('play', () => {
      if (current()) toggle();
    });
    setAction('pause', () => audio.pause());
    setAction('stop', close);
    setAction('seekto', (details) => {
      if (details && typeof details.seekTime === 'number') seek(details.seekTime);
    });
    setAction('seekbackward', (details) => seek(position() - ((details && details.seekOffset) || 10)));
    setAction('seekforward', (details) => seek(position() + ((details && details.seekOffset) || 10)));
  }

  function updateSession() {
    const track = current();
    if (!session || !track || !('MediaMetadata' in window)) return;
    session.metadata = new MediaMetadata({
      title: track.title,
      artist: ARTIST,
      album: track.album,
      artwork: track.art ? [{ src: new URL(track.art, location.href).href, sizes: '192x192', type: 'image/webp' }] : [],
    });
    setAction('previoustrack', previous);
    setAction('nexttrack', hasNext() ? next : null);
  }

  function positionState() {
    if (!session || !session.setPositionState || !current()) return;
    const total = duration();
    if (!(total > 0)) return;
    try {
      session.setPositionState({ duration: total, playbackRate: audio.playbackRate || 1, position: clamp(audio.currentTime || 0, 0, total) });
    } catch {
      // values the browser does not accept (duration not known yet)
    }
  }

  /* --- Input: bar buttons, keys, seek bar, volume -------------------------------------- */

  function onAction(event) {
    const button = event.target instanceof Element ? event.target.closest('[data-act]') : null;
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const actions = { previous, toggle, next, mute: toggleMute, close };
    if (actions[button.dataset.act]) actions[button.dataset.act]();
  }

  /* Anywhere in the bar (except the volume slider): arrows seek. On the seek bar and on the bar itself the
     space key toggles playback; on a button it keeps pressing that button. */
  function onKey(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target === ui.range) return;
    const onSlider = event.target === ui.wave;
    const free = onSlider || event.target === ui.el;
    let handled = true;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        seek(position() + SEEK_STEP);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        seek(position() - SEEK_STEP);
        break;
      case 'PageUp':
        if (onSlider) seek(position() + SEEK_PAGE);
        else handled = false;
        break;
      case 'PageDown':
        if (onSlider) seek(position() - SEEK_PAGE);
        else handled = false;
        break;
      case 'Home':
        if (onSlider) seek(0);
        else handled = false;
        break;
      case 'End':
        // Not the very end: that would end the track and move on. One step before it.
        if (onSlider) seek(duration() - SEEK_STEP);
        else handled = false;
        break;
      case ' ':
      case 'Spacebar':
        if (free) toggle();
        else handled = false;
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  }

  function ratioAt(event) {
    const rect = ui.wave.getBoundingClientRect();
    return rect.width ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0;
  }

  function onPointerDown(event) {
    if (!current() || failed || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); // no text selection while dragging
    ui.wave.focus({ preventScroll: true });
    try {
      ui.wave.setPointerCapture(event.pointerId);
    } catch {
      // the pointer is already gone
    }
    scrubPointer = event.pointerId;
    scrub = ratioAt(event);
    ui.el.classList.add('is-scrubbing');
    paint(true);
  }

  function onPointerMove(event) {
    if (scrub !== null && event.pointerId === scrubPointer) {
      scrub = ratioAt(event);
      paint(true);
    } else if (event.pointerType === 'mouse') {
      hover = ratioAt(event);
      paint();
    }
  }

  function endScrub(event, commit) {
    if (scrub === null || event.pointerId !== scrubPointer) return;
    const to = scrub * duration();
    scrub = null;
    scrubPointer = null;
    ui.el.classList.remove('is-scrubbing');
    if (commit) seek(to);
    else paint(true);
  }

  function onVolumeInput() {
    const value = clamp(Number(ui.range.value) || 0, 0, 1);
    audio.muted = false;
    audio.volume = value;
    storeVolume(value);
  }

  /* --- Rows and list buttons on the page ------------------------------------------------ */

  function pressRow(row) {
    const track = current();
    if (track && track.id === row.dataset.vxTrack) {
      toggle();
      return;
    }
    const scope = row.closest('[data-vx-queue]') || row.closest('.track-list') || document.getElementById('icerik') || document;
    const rows = [...scope.querySelectorAll(ROW)];
    queue = rows.map(describe);
    load(Math.max(0, rows.indexOf(row)));
    reveal(row);
  }

  /** A row that ends up behind the bar that has just appeared is scrolled clear of it. */
  function reveal(row) {
    if (!ui || ui.el.hidden) return;
    if (row.getBoundingClientRect().bottom <= ui.el.getBoundingClientRect().top - 8) return;
    row.scrollIntoView({ block: 'nearest', behavior: VX.motionOK() ? 'smooth' : 'auto' });
  }

  function pressList(button) {
    const list = document.getElementById(button.dataset.vxPlay);
    const rows = list ? [...list.querySelectorAll(ROW)] : [];
    if (!rows.length) return;
    const track = current();
    if (track && rows.some((row) => row.dataset.vxTrack === track.id)) {
      toggle();
      return;
    }
    queue = rows.map(describe);
    load(0);
  }

  // Rows are buttons: Enter and Space arrive here as clicks.
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const row = target.closest(ROW);
    if (row) {
      pressRow(row);
      return;
    }
    const starter = target.closest('[data-vx-play]');
    if (starter) pressList(starter);
  });

  // Every page, also after an in-place navigation: mark the rows of the loaded track, and follow the page
  // language (labels of the bar, localised titles, the game link).
  VX.onPage('*', (main) => {
    for (const row of main.querySelectorAll(ROW)) {
      const entry = queue.find((track) => track.id === row.dataset.vxTrack);
      if (!entry) continue;
      entry.title = row.dataset.title || entry.title;
      entry.album = row.dataset.album || entry.album;
    }
    if (ui) applyStrings();
    else syncRows();
    if (current()) updateSession();
  });
})();

/* 30-game.js */
/* Game page: screenshot lightbox, click-to-load trailer, short muted clips.
 *
 * Lightbox  every a[data-vx-shot] opens the page's <dialog data-vx-lightbox> (focus stays inside, Escape closes:
 *           both come with a modal dialog). Arrow keys, Home / End, the two buttons and a sideways swipe change
 *           the picture; the counter is announced; closing returns the focus to the thumbnail of the picture
 *           that was showing. Without JavaScript the thumbnails are plain links to the full pictures.
 *           A viewer with a [data-vx-lb-caption] line (jam page) also shows data-caption / data-credit of the thumbnail.
 * Trailer   a[data-vx-trailer="<embed url>"] is replaced by the youtube-nocookie.com player on the first press.
 *           Nothing is requested from YouTube before that. Music from the site player is paused first.
 * Clips     video[data-vx-clip] plays only while it is on screen, never on its own under reduced motion, and
 *           each has a pause / play button. Without JavaScript the videos keep their native controls.
 */
(() => {
  'use strict';

  const VX = window.VX;
  if (!VX) return;

  const SWIPE = 44; // px a finger has to travel sideways to change the picture

  /* --- Lightbox ---------------------------------------------------------------------------- */

  function initGallery(main, signal) {
    const dialog = main.querySelector('dialog[data-vx-lightbox]');
    const shots = [...main.querySelectorAll('a[data-vx-shot]')];
    if (!dialog || !shots.length || typeof dialog.showModal !== 'function') return undefined;

    const stage = dialog.querySelector('[data-vx-lb-stage]');
    const count = dialog.querySelector('[data-vx-lb-count]');
    const closeButton = dialog.querySelector('[data-vx-lb-close]');
    const prevButton = dialog.querySelector('[data-vx-lb-prev]');
    const nextButton = dialog.querySelector('[data-vx-lb-next]');
    const caption = dialog.querySelector('[data-vx-lb-caption]'); // only in a viewer with captions (jam photos)
    const pattern = dialog.dataset.count || '{n} / {total}';
    let index = 0;
    let warm = null; // the neighbour being preloaded

    if (shots.length < 2) {
      prevButton.hidden = true;
      nextButton.hidden = true;
    }

    /** Full picture for a thumbnail: same sources, sized for the whole viewport. */
    function picture(shot) {
      const thumb = shot.querySelector('img');
      const img = new Image();
      img.className = 'lightbox__img';
      img.alt = thumb ? thumb.alt : '';
      img.decoding = 'async';
      // A thumbnail that is a cut of the picture names the whole picture on its link (data-srcset, -width, -height).
      const whole = shot.dataset.srcset ? shot.dataset : null;
      const srcset = whole ? whole.srcset : thumb && thumb.srcset;
      if (srcset) {
        const width = whole ? whole.width : thumb.getAttribute('width');
        img.sizes = '100vw';
        img.srcset = srcset;
        img.width = Number(width);
        img.height = Number(whole ? whole.height : thumb.getAttribute('height'));
        img.style.setProperty('--w', `${width}px`);
      }
      img.src = shot.href;
      return img;
    }

    function show(next) {
      index = (next + shots.length) % shots.length;
      const img = picture(shots[index]);
      stage.querySelector('.lightbox__img')?.remove();
      stage.classList.add('is-loading');
      const ready = () => {
        if (img.isConnected) stage.classList.remove('is-loading');
      };
      img.addEventListener('load', ready, { once: true });
      img.addEventListener('error', ready, { once: true });
      stage.prepend(img);
      if (img.complete) ready();
      count.textContent = pattern.replace('{n}', index + 1).replace('{total}', shots.length);
      if (caption) {
        // The thumbnail carries its caption and, for photos, the credit line: both stay with the picture.
        const { caption: text = '', credit = '' } = shots[index].dataset;
        const line = document.createElement('span');
        line.textContent = text;
        const source = document.createElement('span');
        source.className = 'lightbox__credit meta';
        source.textContent = credit;
        caption.replaceChildren(...(text ? [line] : []), ...(credit ? [source] : []));
      }
      if (shots.length > 1) warm = picture(shots[(index + 1) % shots.length]);
    }

    function open(at) {
      show(at);
      if (!dialog.open) dialog.showModal();
      closeButton.focus();
    }

    for (const [at, shot] of shots.entries()) {
      shot.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(at);
      }, { signal });
    }

    closeButton.addEventListener('click', () => dialog.close(), { signal });
    prevButton.addEventListener('click', () => show(index - 1), { signal });
    nextButton.addEventListener('click', () => show(index + 1), { signal });

    dialog.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const move = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: shots.length - 1 }[event.key];
      if (move === undefined || shots.length < 2) return;
      event.preventDefault();
      show(move);
    }, { signal });

    // A press on the dark area around the picture closes the viewer.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target === stage) dialog.close();
    }, { signal });

    // Sideways swipe on the stage.
    let start = null;
    stage.addEventListener('pointerdown', (event) => {
      start = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    }, { signal });
    stage.addEventListener('pointerup', (event) => {
      if (!start || shots.length < 2) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) show(dx < 0 ? index + 1 : index - 1);
    }, { signal });
    stage.addEventListener('pointercancel', () => { start = null; }, { signal });

    dialog.addEventListener('close', () => {
      stage.querySelector('.lightbox__img')?.remove();
      warm = null;
      const shot = shots[index];
      if (shot && shot.isConnected) {
        shot.focus({ preventScroll: true });
        shot.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }, { signal });

    return () => {
      if (dialog.open) dialog.close();
    };
  }

  /* --- Trailer ------------------------------------------------------------------------------ */

  /** The site player keeps running across pages: two soundtracks at once help nobody. */
  function pauseMusic() {
    document.querySelector('#vx-player .player:is([data-state="playing"], [data-state="loading"]) [data-act="toggle"]')?.click();
  }

  function initTrailer(main, signal) {
    for (const link of main.querySelectorAll('a[data-vx-trailer]')) {
      link.setAttribute('role', 'button');
      const load = (event) => {
        event.preventDefault();
        pauseMusic();
        const frame = link.closest('.trailer__frame');
        const player = document.createElement('iframe');
        player.className = 'trailer__player';
        player.title = link.dataset.title || '';
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.addEventListener('load', () => frame?.classList.remove('is-loading'), { once: true });
        player.src = `${link.dataset.vxTrailer}?autoplay=1&rel=0&playsinline=1`;
        frame?.classList.add('is-loading');
        link.replaceWith(player);
        player.focus({ preventScroll: true });
      };
      link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        load(event);
      }, { signal });
      link.addEventListener('keydown', (event) => {
        if (event.key === ' ') load(event);
      }, { signal });
    }
  }

  /* --- Clips ---------------------------------------------------------------------------------- */

  function initClips(main, signal) {
    const clips = [...main.querySelectorAll('.clip')];
    if (!clips.length) return undefined;
    const canObserve = 'IntersectionObserver' in window;
    const states = new Map(); // video -> { visible, paused, sync }

    for (const clip of clips) {
      const video = clip.querySelector('video[data-vx-clip]');
      const button = clip.querySelector('[data-vx-clip-toggle]');
      if (!video || !button) continue;
      video.controls = false;
      video.muted = true;
      button.hidden = false;
      // Reduced motion: nothing moves until the visitor asks for it.
      const state = { visible: !canObserve, paused: !VX.motionOK() };
      state.sync = () => {
        if (!state.paused && state.visible) video.play().catch(() => {});
        else video.pause();
        clip.classList.toggle('is-paused', state.paused);
        button.setAttribute('aria-label', state.paused ? button.dataset.labelPlay : button.dataset.labelPause);
      };
      const toggle = () => {
        state.paused = !state.paused;
        state.sync();
      };
      button.addEventListener('click', toggle, { signal });
      video.addEventListener('click', toggle, { signal });
      states.set(video, state);
      state.sync();
    }

    if (!canObserve) return undefined;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const state = states.get(entry.target);
        if (!state) continue;
        state.visible = entry.isIntersecting;
        state.sync();
      }
    }, { threshold: 0.35 });
    for (const video of states.keys()) observer.observe(video);
    return () => {
      observer.disconnect();
      for (const video of states.keys()) video.pause();
    };
  }

  VX.onPage('game', (main) => {
    const controller = new AbortController();
    const cleanups = [
      initGallery(main, controller.signal),
      initTrailer(main, controller.signal),
      initClips(main, controller.signal),
    ];
    return () => {
      controller.abort();
      for (const cleanup of cleanups) if (cleanup) cleanup();
    };
  });

  // Jam page: the same viewer for the photo gallery (with captions and credit lines).
  VX.onPage('jam', (main) => {
    const controller = new AbortController();
    const cleanup = initGallery(main, controller.signal);
    return () => {
      controller.abort();
      if (cleanup) cleanup();
    };
  });
})();

/* 40-pages.js */
/* Small page behaviours.
 *
 * 404   /404.html answers every unknown address of the site, so it carries a Turkish and an English block.
 *       When the missing address lies under /en/, the English block is moved in front and gets the filled
 *       button. Without JavaScript both blocks simply stand in their written order.
 * yaz   /yaz.html, the feedback page the game opens: shows itself in the language of the address (?dil=, else the
 *       browser's language, else English) and sends the form in the background. The answer of the form service
 *       cannot be read from here (no CORS), so only a missing connection can be told apart from a sent message.
 */
(() => {
  'use strict';

  const VX = window.VX;
  if (!VX) return;

  VX.onPage('notfound', (main) => {
    if (!location.pathname.startsWith('/en/')) return;
    const english = main.querySelector('.notfound__block[data-lang="en"]');
    if (!english || !english.parentElement) return;
    english.parentElement.prepend(english);
    for (const block of main.querySelectorAll('.notfound__block')) {
      const button = block.querySelector('.btn');
      if (!button) continue;
      button.classList.toggle('btn--primary', block === english);
      button.classList.toggle('btn--ghost', block !== english);
    }
  });

  const HTML_LANG = { es_419: 'es-419', pt_br: 'pt-BR', pt_pt: 'pt-PT', zh: 'zh-Hans' };

  function pickLanguage(texts, asked) {
    if (Object.hasOwn(texts, asked)) return asked;
    for (const tag of navigator.languages || []) {
      const [base, region] = tag.toLowerCase().split('-');
      if (base === 'pt') return region === 'pt' ? 'pt_pt' : 'pt_br';
      if (base === 'es') return !region || region === 'es' ? 'es' : 'es_419';
      if (Object.hasOwn(texts, base)) return base;
    }
    return 'en';
  }

  VX.onPage('yaz', (main) => {
    const form = main.querySelector('.yaz__form');
    const done = main.querySelector('.yaz__done');
    const error = main.querySelector('[data-yaz-hata]');
    const send = main.querySelector('.yaz__send');
    const text = form.querySelector('textarea');
    const texts = JSON.parse(main.querySelector('[data-yaz-metin]').textContent);
    const query = new URLSearchParams(location.search);
    const lang = pickLanguage(texts, query.get('dil') || '');
    const t = texts[lang];

    document.documentElement.lang = HTML_LANG[lang] || lang;
    document.title = `Vatan: ${t.baslik}`;
    for (const el of main.querySelectorAll('[data-yaz]')) el.textContent = t[el.dataset.yaz];
    if (lang !== 'tr') main.querySelector('[data-yaz-gizlilik]').href = '/privacy.html#english';

    // What the game adds to its address. Opened from anywhere else the last two stay empty.
    const version = (query.get('surum') || '').match(/^[\w.-]{1,24}$/);
    form.querySelector('[data-yaz-dil]').value = lang;
    form.querySelector('[data-yaz-surum]').value = version ? version[0] : '';
    form.querySelector('[data-yaz-cihaz]').value = version ? (query.get('telefon') === '1' ? 'Telefon' : 'Bilgisayar') : '';

    form.noValidate = true; // the browser's own message would be in the browser's language
    const fail = (message, withMail) => {
      error.querySelector('[data-yaz-hata-metin]').textContent = message;
      error.querySelector('a').hidden = !withMail;
      error.hidden = false;
    };
    const label = send.querySelector('span');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (send.disabled) return;
      error.hidden = true;
      if (!text.value.trim()) {
        fail(t.bos, false);
        text.focus();
        return;
      }
      send.disabled = true;
      label.textContent = t.gidiyor;
      try {
        await fetch(form.action, { method: 'POST', mode: 'no-cors', credentials: 'omit', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout?.(20000) });
        text.value = '';
        form.querySelector('#yaz-yer').value = '';
        form.hidden = true;
        done.hidden = false;
        done.focus({ preventScroll: true });
        done.scrollIntoView({ block: 'center', behavior: VX.motionOK() ? 'smooth' : 'auto' });
      } catch {
        fail(t.hata, true); // what was written stays in the boxes
      } finally {
        send.disabled = false;
        label.textContent = t.gonder;
      }
    });

    main.querySelector('[data-yaz-yine]').addEventListener('click', () => {
      done.hidden = true;
      form.hidden = false;
      text.focus();
    });
  });
})();
