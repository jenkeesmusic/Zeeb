// Zeeb Tunes: Zeeb's radio station.
//
// Pick a song and the boombox turns on: the antenna pops up and music notes float out of the speakers. Notes can be
// tapped to pop them.
//
// The songs are played straight from the folders the games already use, so
// nothing is copied and a song that changes in a game changes here too. There
// is no download button, no link to a song file and no browser player menu;
// the radio's own keys are the only controls.
//
// Each game's `art` is a small copy (art-*.webp, 162 px) of its picture in the
// game folder, so the list does not download the full-size pictures.
//
// To add a song: add one line to the right game below. `secs` is the length
// shown in the list (the real length is read from the file while it plays).
// `bpm` and `beat1` are the song's tempo and the time (seconds) of a bar's
// first beat, measured from the audio with librosa (2026-11-29): a beat grid
// tried at every tempo from 90 to 130 in 0.01 steps over the whole song, then
// checked in 8-second windows. Grace's songs are 110 BPM, except Underwater
// Living, a swung song at 80. Zeeb's dance and the radio's bounce follow it.
// A new song needs these measured too (without them it dances at 110).
// A song with `rotation: false` stays in the list but is skipped when the
// radio moves on by itself or with the next and back keys.
//
// A game's `scene` is the backdrop its songs bring up: 'space' is Astroid
// Dodger's starfield with Planet Zeeb, 'ocean' is Zeeb Islands in the daytime,
// 'arcade' is the gamesbygrace.com homepage's arcade hall (all CSS).
// A game with no scene keeps the plain blue page.
//
// A game's `dance` is the dance Zeeb does to its songs: 'arcade', 'float',
// 'surf' or 'show' (the moves are in tunes.css).
//
// A game marked `cucumber: true` brings the dressed-up Cucumber: while one of
// its songs plays, she leans in beside the radio now and then. Songs from any
// other game never show her, even ones that share the same backdrop.

(() => {
  'use strict';

  const GROUPS = [
    {
      name: 'The Arcade',
      dance: 'arcade',
      art: 'art-arcade.webp',
      scene: 'arcade',
      songs: [
        { title: 'Press Start', where: 'Arcade main menu', src: '../audio/Press start.m4a', secs: 17.5, bpm: 110, beat1: 0.082, rotation: false },
      ],
    },
    {
      name: 'Astroid Dodger',
      dance: 'float',
      art: 'art-astroid.webp',
      scene: 'space',
      songs: [
        { title: 'Astroid Dodger Level 1', where: '', src: '../astroid-dodger/audio/zeeb_aoundtrack - level 1.m4a', secs: 43.7, bpm: 110, beat1: 0.453 },
        { title: 'Astroid Dodger Level 2', where: '', src: '../astroid-dodger/audio/Zeeb’s Astroid Dodger stage 2.m4a', secs: 43.7, bpm: 110, beat1: 0.087 },
        { title: 'Astroid Dodger Level 3', where: '', src: '../astroid-dodger/audio/level3music.m4a', secs: 26.3, bpm: 110, beat1: 0.082 },
        { title: 'Cucumber Battle Theme', where: 'Level 4', src: '../astroid-dodger/audio/Zeeb’s Astroid Dodger; Cucumber Battle Theme.m4a', secs: 91.7, bpm: 110, beat1: 1.074 },
      ],
    },
    {
      name: 'Zeeb Islands',
      dance: 'surf',
      art: 'art-islands.webp',
      scene: 'ocean',
      cucumber: true,
      songs: [
        { title: 'The Drums Of Tiki', where: 'Title screen, and in Zeeb Underwater', src: '../Islands/Audio/The Drums Of Tiki.m4a', secs: 43.7, bpm: 110, beat1: 0.082 },
        { title: 'Pick Your Surfboard', where: 'Surf shop, and in Zeeb Underwater', src: '../Islands/Audio/Zeeb Islands - Pick Your Surfboard.m4a', secs: 59.0, bpm: 110, beat1: 0.082 },
        { title: 'Zeeb Islands Level 1', where: 'Also in Zeeb Underwater', src: '../Islands/Audio/Zeeb Islands level 1.m4a', secs: 104.8, bpm: 110, beat1: 0.082 },
        { title: 'Zeeb Islands Level 2', where: '', src: '../Islands/Audio/Zeeb Islands level 2.m4a', secs: 61.2, bpm: 110, beat1: 0.076 },
        { title: 'Little Island of Zeeb', where: 'Coconut Island, and in Zeeb Underwater', src: '../Islands/Audio/Little Island of Zeeb.m4a', secs: 43.7, bpm: 110, beat1: 0.082 },
        { title: 'The Battle of the Octopus', where: 'Level 4 boss battle', src: '../Islands/Audio/Zeeb Islands The battle of the Octopus.m4a', secs: 53.6, bpm: 110, beat1: 1.947 },
      ],
    },
    {
      name: 'The Zeeb Show',
      dance: 'show',
      art: 'art-show.webp',
      songs: [
        { title: 'Underwater Living', where: '', src: '../zeeb-show/The Zeeb Show; Underwater Living.m4a', secs: 147.9, bpm: 80, beat1: 2.857 },
      ],
    },
  ];

  // Where things sit on the boombox photo, as fractions of its width and height.
  const SPEAKERS = [{ x: 0.205, y: 0.640 }, { x: 0.763, y: 0.622 }];

  // Grace's station line (needle.webp) slides along the dial to a station of
  // its own for each song, spread evenly from left to right in list order. In
  // her drawing's pixels: the middle of the line where she drew it, the width
  // of the needle picture, and the first and last stations. Those two leave
  // room for the little spring past the station (tunes.css) inside the white
  // dial window, which is about 1274 to 1603 at its narrowest. Redrawing the
  // radio or the line means measuring these again.
  const DIAL = { home: 1337, width: 67, first: 1314, last: 1564 };
  // Her left knob turns with the line: a turn and a half from the first
  // station to the last, pointing down the way she drew it at the line's home.
  const KNOB_TURN = 540;

  // Grace's own music notes, cut one by one out of her drawing: treble clef,
  // single note, pair, and triple. Shown in her colors, never recolored.
  const NOTE_ART = ['note-1.webp', 'note-2.webp', 'note-3.webp', 'note-4.webp'];
  const MAX_NOTES = 8;
  // One note leaves a speaker every this many beats, on the beat.
  const NOTE_BEATS = 2;

  // File names have spaces, a curly apostrophe and semicolons in them.
  const toUrl = (path) => path.split('/').map((part) => (part === '..' ? part : encodeURIComponent(part))).join('/');
  const clock = (secs) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
  const rand = (min, max) => min + Math.random() * (max - min);

  const SONGS = [];
  GROUPS.forEach((group) => group.songs.forEach((song) => {
    SONGS.push({ ...song, group: group.name, scene: group.scene || '', cucumber: Boolean(group.cucumber), rotation: song.rotation !== false, dance: group.dance || 'arcade', url: toUrl(song.src) });
  }));

  const stage = document.getElementById('stage');
  const boombox = document.getElementById('boombox');
  const notesEl = document.getElementById('notes');
  const nowState = document.getElementById('nowState');
  const nowTitle = document.getElementById('nowTitle');
  const playBtn = document.getElementById('playBtn');
  const bar = document.getElementById('bar');
  const popsEl = document.getElementById('pops');
  const songsEl = document.getElementById('songs');
  const zeeb = document.querySelector('.zeeb');
  const needle = document.getElementById('needle');
  const knobLine = document.getElementById('knobLine');
  const tuneKnob = document.getElementById('tuneKnob');
  const surpriseKnob = document.getElementById('surpriseKnob');
  // A PC with Windows "Animation effects" turned off, or a phone set to reduce
  // motion, reports this. Everything here moves only after someone presses
  // play, and pause stops it, so Zeeb, the radio and the notes dance for
  // everyone. Only the motion that fills the whole window is calmed for
  // them: the stars and the ocean waves only drift (CALM_STARS, CALM_WAVES),
  // and the arcade floor does not roll (tunes.css).
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // phase: off | tuning | playing | paused | error | blocked
  const state = { index: -1, on: false, phase: 'off', switching: false };
  const rows = [];
  let pops = 0;
  let noteTimer = 0;
  let noteCount = 0;

  // One audio element for the whole station. It is never put on the page, so
  // the browser has no player to show and nothing to right-click.
  const audio = new Audio();
  audio.preload = 'auto';

  /* ---------------------------------------------------------- song list */

  const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>';

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildList() {
    let i = 0;
    GROUPS.forEach((group) => {
      const section = el('section', 'group');
      const head = el('div', 'group-head');
      const art = el('img', 'group-art');
      art.src = toUrl(group.art);
      art.alt = '';
      art.draggable = false;
      art.loading = 'lazy';
      head.append(art, el('h2', 'group-name', group.name),
        el('span', 'group-count', group.songs.length === 1 ? '1 song' : `${group.songs.length} songs`));
      section.append(head);

      group.songs.forEach((song) => {
        const index = i++;
        const row = el('button', 'song');
        row.type = 'button';
        row.setAttribute('aria-pressed', 'false');
        const icon = el('span', 'song-icon');
        icon.innerHTML = PLAY_ICON;
        const text = el('span', 'song-text');
        text.append(el('span', 'song-title', song.title));
        if (song.where) text.append(el('span', 'song-where', song.where));
        row.append(icon, text, el('span', 'song-time', clock(song.secs)));
        row.addEventListener('click', () => {
          if (state.index === index && state.on) stop();
          else start(index);
        });
        rows.push(row);
        section.append(row);
      });
      songsEl.append(section);
    });
  }

  /* ------------------------------------------------------------ playback */

  function start(index) {
    // A song that failed to load gets a fresh try when it is picked again.
    if (index !== state.index || state.phase === 'error') {
      state.index = index;
      state.switching = true;
      audio.src = SONGS[index].url;
      bar.style.transform = 'scaleX(0)';
      setLockScreen(SONGS[index]);
    }
    state.on = true;
    state.phase = 'tuning';
    render();
    const attempt = audio.play();
    if (attempt && attempt.catch) {
      attempt.catch((err) => {
        // A newer tap replaced this one: not a failure.
        if (err && err.name === 'AbortError') return;
        if (state.index !== index || !state.on) return;
        fail(err && err.name === 'NotAllowedError' ? 'blocked' : 'error');
      });
    }
  }

  function stop() {
    state.on = false;
    if (state.index >= 0) state.phase = 'paused';
    audio.pause();
    render();
  }

  function fail(phase) {
    state.switching = false;
    state.on = false;
    state.phase = phase;
    render();
  }

  // Next and back, and the next song when one ends, go round the songs in
  // rotation. A song marked `rotation: false` plays only when picked.
  const step = (by) => {
    let i = state.index >= 0 ? state.index : (by > 0 ? -1 : 0);
    for (let n = 0; n < SONGS.length; n++) {
      i = (i + by + SONGS.length) % SONGS.length;
      if (SONGS[i].rotation) return start(i);
    }
    return start(Math.max(state.index, 0));
  };
  // Play with no song picked yet starts the rotation, not a skipped song.
  const firstPick = () => (state.index >= 0 ? state.index : Math.max(0, SONGS.findIndex((s) => s.rotation)));
  const toggle = () => (state.on ? stop() : start(firstPick()));

  audio.addEventListener('play', () => {
    state.switching = false;
    // Started from outside the page (headphone button, lock screen).
    if (!state.on && state.index >= 0) { state.on = true; state.phase = 'tuning'; render(); }
  });
  audio.addEventListener('playing', () => {
    if (!state.on) return;
    state.phase = 'playing';
    render();
  });
  audio.addEventListener('waiting', () => {
    if (!state.on) return;
    state.phase = 'tuning';
    render();
  });
  audio.addEventListener('pause', () => {
    // Not the pause that comes with a song ending or a song change.
    if (audio.ended || state.switching || !state.on) return;
    state.on = false;
    state.phase = 'paused';
    render();
  });
  // A radio station keeps going: the next song starts by itself.
  audio.addEventListener('ended', () => step(1));
  audio.addEventListener('error', () => {
    state.switching = false;
    if (state.index >= 0) fail('error');
  });
  audio.addEventListener('seeked', beatLock);
  audio.addEventListener('timeupdate', () => {
    beatLock();
    const total = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : (state.index >= 0 ? SONGS[state.index].secs : 0);
    if (total) bar.style.transform = `scaleX(${Math.min(1, audio.currentTime / total).toFixed(4)})`;
  });

  /* ------------------------------------------------------------- display */

  const WORDS = {
    off: ['The radio is off', 'Pick a song'],
    tuning: ['Tuning in', null],
    playing: ['On the air', null],
    paused: ['Paused', null],
    error: ['That song would not load', 'Try another one'],
    blocked: ['The radio is off', 'Tap a song to start'],
  };

  function render() {
    const song = state.index >= 0 ? SONGS[state.index] : null;
    const playing = state.phase === 'playing';
    // If the music is stopping right now, note Zeeb's dance pose first.
    const pose = !playing && stage.classList.contains('is-playing') ? zeebPose() : 'none';

    setBeat();
    syncDance();
    stage.classList.toggle('is-on', state.on);
    stage.classList.toggle('is-playing', playing);
    settleZeeb(pose, playing);

    const [stateWord, titleWord] = WORDS[state.phase];
    nowState.textContent = stateWord;
    setTitle(titleWord || (song ? song.title : 'Pick a song'));

    playBtn.setAttribute('aria-label', state.on ? 'Pause' : 'Play');

    rows.forEach((row, i) => {
      const current = i === state.index && state.phase !== 'error';
      row.classList.toggle('is-current', current);
      row.classList.toggle('is-playing', current && playing);
      row.setAttribute('aria-pressed', current && state.on ? 'true' : 'false');
    });

    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = state.on ? 'playing' : (song ? 'paused' : 'none');
    }
    tuneNeedle();
    beatTick();
    if (playing) requestAnimationFrame(beatLock);
    syncNotes();
    syncCuke();
    syncScene();
    // A longer or shorter song title can nudge the radio up or down; keep the
    // island under it.
    requestAnimationFrame(sizeScenes);
  }

  /* ---------------------------------------------------------- the beat */

  // Every animation that moves to the music, and how many beats one round of
  // it lasts (tunes.css sets each duration from --beat).
  const BEAT_CYCLES = {
    islandPulse: 2, bump: 1, sunPulse: 2, antSway: 2, waveOut: 2, floorRoll: 1,
    zeebArcade: 16, zeebFloat: 16, zeebSurf: 16, zeebShow: 16, zeebPulse: 1, zeebPulseSoft: 1,
  };
  // The three rings of Grace's radio waves go out a quarter beat apart.
  const RIPPLE = { w1: 0, w2: 0.25, w3: 0.5 };
  const beatOf = (song) => 60 / ((song && song.bpm) || 110);

  // Set the song's beat length, for the durations in tunes.css.
  function setBeat() {
    const song = state.index >= 0 ? SONGS[state.index] : null;
    stage.style.setProperty('--beat', `${beatOf(song).toFixed(4)}s`);
  }

  // Where the music is right now, in seconds, steadier than audio.currentTime.
  // Browsers update currentTime in small jumps (tens of milliseconds), so
  // reading it raw would make the dance twitch. Each reading can only be late,
  // never early, so the freshest of the recent readings is the true one: keep
  // the smallest gap between the page clock and the music clock, and tell the
  // time from the page clock.
  // Readings in the first quarter second after the music starts or resumes
  // are left out: the browser's clock can run ahead of the sound just then.
  const heard = { gaps: [], since: 0 };
  function hearClock() {
    if (audio.paused || audio.seeking) return;
    const now = performance.now();
    if (now - heard.since < 250) return;
    heard.gaps.push([now, now - audio.currentTime * 1000]);
    while (heard.gaps.length > 30 || (heard.gaps.length && now - heard.gaps[0][0] > 2500)) heard.gaps.shift();
  }
  const resetClock = () => { heard.gaps.length = 0; heard.since = performance.now(); };
  function musicTime() {
    if (!heard.gaps.length) return audio.currentTime;
    let gap = Infinity;
    for (const g of heard.gaps) if (g[1] < gap) gap = g[1];
    return (performance.now() - gap) / 1000;
  }
  ['seeking', 'seeked', 'pause', 'play', 'playing', 'waiting', 'emptied', 'ratechange'].forEach((type) => audio.addEventListener(type, resetClock));

  // Keep every beat animation on the song's beats. Each round starts on a
  // bar's first beat (the song's beat1, plus whole bars), so Zeeb's 16-beat
  // dance begins on a downbeat. Runs many times a second while the song plays
  // (beatTick) and nudges an animation that is more than 12 ms off.
  function beatLock() {
    if (state.phase !== 'playing' || state.index < 0) return;
    hearClock();
    const song = SONGS[state.index];
    const beat = beatOf(song);
    const beats = (musicTime() - (song.beat1 || 0)) / beat;
    for (const anim of stage.getAnimations({ subtree: true })) {
      const cycle = BEAT_CYCLES[anim.animationName];
      if (!cycle || anim.currentTime === null) continue;
      const el = anim.effect && anim.effect.target;
      const ring = el && el.classList ? [...el.classList].find((c) => c in RIPPLE) : null;
      const lag = ring ? RIPPLE[ring] : 0;
      const length = cycle * beat * 1000;
      const want = ((((beats - lag) % cycle) + cycle) % cycle) * beat * 1000;
      const now = ((anim.currentTime % length) + length) % length;
      let off = want - now;
      off -= Math.round(off / length) * length;
      if (Math.abs(off) > 12) anim.currentTime += off;
    }
  }

  // Check the beat ten times a second while a song plays.
  let beatTimer = 0;
  function beatTick() {
    const playing = state.phase === 'playing' && !document.hidden;
    if (playing && !beatTimer) beatTimer = setInterval(beatLock, 100);
    if (!playing && beatTimer) { clearInterval(beatTimer); beatTimer = 0; }
  }
  document.addEventListener('visibilitychange', () => { resetClock(); beatTick(); });

  // Zeeb does his section's dance (tunes.css picks it by data-dance).
  function syncDance() {
    const song = state.index >= 0 ? SONGS[state.index] : null;
    stage.dataset.dance = song ? song.dance : 'arcade';
  }

  // The right knob is the surprise knob: it spins the dial to a song picked
  // by chance from the rotation, never the one that is on now.
  function surpriseSong() {
    const picks = SONGS.map((song, i) => i).filter((i) => SONGS[i].rotation && i !== state.index);
    if (picks.length) start(picks[Math.floor(Math.random() * picks.length)]);
  }

  // The song title stays on one line, so nothing around it ever moves. A
  // title too long for its space slides slowly back and forth inside it, like
  // a car radio's display (tunes.css).
  // The whole title is always in the page, for screen readers and copying.
  let titleText = '';
  const titleSpan = document.createElement('span');
  nowTitle.replaceChildren(titleSpan);

  function setTitle(text) {
    if (text === titleText) return;
    titleText = text;
    // A fresh span starts the slide from the beginning.
    const fresh = titleSpan.cloneNode(false);
    fresh.textContent = text;
    nowTitle.replaceChildren(fresh);
    // Restart the fade on the line together with the new title's slide.
    nowTitle.classList.remove('is-long');
    void nowTitle.offsetWidth;
    fitTitle();
  }

  function fitTitle() {
    const span = nowTitle.firstElementChild;
    if (!span) return;
    const hidden = Math.ceil(span.getBoundingClientRect().width - nowTitle.clientWidth);
    const long = hidden > 1;
    nowTitle.classList.toggle('is-long', long);
    if (long) {
      nowTitle.style.setProperty('--title-shift', `${-hidden - 2}px`);
      // A steady reading pace: about 40 px a second, never rushed.
      nowTitle.style.setProperty('--title-time', `${Math.max(7, 4 + (hidden * 2) / 40).toFixed(1)}s`);
    }
  }

  if ('ResizeObserver' in window) new ResizeObserver(fitTitle).observe(nowTitle);
  if (document.fonts) document.fonts.ready.then(fitTitle);

  // Slide the station line to the current song's station and turn the knob. Before the first
  // song it stays where Grace drew it, and it stays put when the radio is off.
  function tuneNeedle() {
    if (!needle || state.index < 0) return;
    const share = SONGS.length > 1 ? state.index / (SONGS.length - 1) : 0;
    const at = DIAL.first + (DIAL.last - DIAL.first) * share;
    needle.style.setProperty('--station', `${(((at - DIAL.home) / DIAL.width) * 100).toFixed(1)}%`);
    if (knobLine) {
      const home = (DIAL.home - DIAL.first) / (DIAL.last - DIAL.first);
      knobLine.style.setProperty('--turn', `${((share - home) * KNOB_TURN).toFixed(1)}deg`);
    }
  }

  // Zeeb dances while a song is sounding (the dances are in tunes.css). When
  // the music stops, the dance is taken away, and on its own he would jump
  // straight back to standing from whatever pose he was in. So he eases back
  // down from that pose instead. When the music starts again, the dance begins
  // from standing, so he needs no help there.
  let zeebSettle = null;

  const zeebPose = () => (zeeb ? getComputedStyle(zeeb).transform : 'none');

  function settleZeeb(pose, playing) {
    if (!zeeb) return;
    if (playing && zeebSettle) {
      zeebSettle.cancel();
      zeebSettle = null;
    }
    if (pose === 'none') return;
    zeebSettle = zeeb.animate(
      [{ transform: pose }, { transform: 'none' }],
      { duration: 450, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' },
    );
    zeebSettle.onfinish = () => { zeebSettle = null; };
  }

  // Lock screen and headphone buttons.
  function setLockScreen(song) {
    if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: 'Zeeb Tunes',
      album: song.group,
      artwork: [{ src: new URL('zeeb.webp', location.href).href, sizes: '405x450', type: 'image/webp' }],
    });
  }

  if ('mediaSession' in navigator) {
    const handle = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch (_) {} };
    handle('play', () => start(firstPick()));
    handle('pause', stop);
    handle('previoustrack', () => step(-1));
    handle('nexttrack', () => step(1));
  }

  /* --------------------------------------------------------- music notes */

  function spawnNote() {
    const bw = boombox.offsetWidth;
    const bh = boombox.offsetHeight;
    if (!bw) return;

    const speaker = SPEAKERS[noteCount++ % SPEAKERS.length];
    const x = boombox.offsetLeft + bw * (speaker.x + rand(-0.03, 0.03));
    const y = boombox.offsetTop + bh * (speaker.y + rand(-0.04, 0.04));
    const size = Math.max(34, bw * rand(0.1, 0.15));
    const drift = bw * (rand(-0.2, 0.2) + (speaker.x < 0.5 ? -0.06 : 0.06));
    const rise = bh * rand(0.95, 1.45);
    const lean = rand(-22, 22);

    const note = el('div', 'note');
    const art = document.createElement('img');
    art.src = NOTE_ART[Math.floor(Math.random() * NOTE_ART.length)];
    art.alt = '';
    art.draggable = false;
    note.append(art);
    note.style.setProperty('--s', `${size.toFixed(1)}px`);
    note.style.setProperty('--sway', `${rand(1.0, 1.7).toFixed(2)}s`);
    notesEl.append(note);

    const at = (f, scale, turn) => `translate(${(x + drift * f).toFixed(1)}px, ${(y - rise * f).toFixed(1)}px) scale(${scale}) rotate(${turn.toFixed(1)}deg)`;
    const flight = note.animate([
      { transform: at(0, 0.2, lean), opacity: 0 },
      { transform: at(0.16, 1, lean), opacity: 1, offset: 0.14 },
      { transform: at(0.76, 1, lean * 0.4), opacity: 1, offset: 0.72 },
      { transform: at(1, 0.9, -lean), opacity: 0 },
    ], { duration: rand(2600, 3800), easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'forwards' });
    flight.onfinish = () => note.remove();

    note.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (note.dataset.popped) return;
      note.dataset.popped = '1';
      const here = getComputedStyle(note).transform;
      flight.cancel();
      const pop = note.animate([
        { transform: here, opacity: 1 },
        { transform: `${here} scale(1.9)`, opacity: 0 },
      ], { duration: 240, easing: 'ease-out', fill: 'forwards' });
      pop.onfinish = () => note.remove();
      pops += 1;
      popsEl.textContent = `Notes popped: ${pops}`;
      popsEl.classList.add('is-shown');
    });
  }

  function noteLoop() {
    noteTimer = 0;
    if (state.phase !== 'playing' || document.hidden) return;
    if (notesEl.childElementCount < MAX_NOTES) spawnNote();
    // The next note leaves on the next NOTE_BEATS-th beat of the song, so
    // notes come out with the radio's bump (about three in the air at once).
    const song = SONGS[state.index];
    const every = beatOf(song) * NOTE_BEATS;
    const into = (((audio.currentTime - (song.beat1 || 0)) % every) + every) % every;
    let wait = every - into;
    if (wait < every * 0.4) wait += every;
    noteTimer = setTimeout(noteLoop, wait * 1000);
  }

  function syncNotes() {
    if (state.phase === 'playing') {
      if (!noteTimer && !document.hidden) noteLoop();
    } else if (noteTimer) {
      clearTimeout(noteTimer);
      noteTimer = 0;
    }
  }

  document.addEventListener('visibilitychange', syncNotes);

  /* ------------------------------------------------------ Cucumber cameo */

  // While a Zeeb Islands song plays, the dressed-up Cucumber leans in beside
  // the radio for a few seconds, leaves, and comes back a while later. She
  // goes away as soon as the music stops or a song from another game comes on.
  const cuke = document.getElementById('cuke');
  let cukeTimer = 0;

  // Her songs are the ones from a game marked `cucumber` at the top.
  const cukeWanted = () => state.phase === 'playing' && state.index >= 0 && SONGS[state.index].cucumber;

  function cukeStep(show) {
    cukeTimer = 0;
    if (!cuke || !cukeWanted()) return;
    cuke.classList.toggle('is-here', show);
    cukeTimer = setTimeout(cukeStep, show ? 6000 : rand(16000, 28000), !show);
  }

  function syncCuke() {
    if (!cuke) return;
    if (cukeWanted()) {
      if (!cukeTimer && !cuke.classList.contains('is-here')) cukeTimer = setTimeout(cukeStep, 4000, true);
    } else {
      clearTimeout(cukeTimer);
      cukeTimer = 0;
      cuke.classList.remove('is-here');
    }
  }

  /* ----------------------------------------------------- game backdrops */

  // The backdrops are drawn by the games' own code, loaded beside this file:
  // Astroid Dodger's stars.js makes the starfield, and Zeeb Islands'
  // wave-system.js rolls the waves in front of a still of that game's daytime
  // sky, sun and islands (ocean-day.webp, saved from the game's own screen).
  // If either file is ever missing or changed, that backdrop goes still or
  // plain and the radio carries on.
  const root = document.documentElement;
  const sceneEl = document.getElementById('scene');
  const spaceCanvas = document.getElementById('spaceCanvas');
  const oceanBox = document.getElementById('oceanBox');
  const oceanCanvas = document.getElementById('oceanCanvas');
  const oceanIsland = document.getElementById('oceanIsland');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const SCENE_COLORS = { '': '#1b46d8', space: '#000000', ocean: '#0666f8', arcade: '#0a0612' };
  const OCEAN_W = 1200;            // Zeeb Islands draws its scene 1200 wide by 800 tall
  const OCEAN_H = 800;
  // Where the sky meets the sea in that picture, as a share of its height.
  const HORIZON = 0.619;
  // Grace's left island (Island Left.svg), as shares of the picture's own box:
  // the middle of its sand across, and the sand's top where the radio sits.
  // The sand runs the picture's whole width.
  const ISLAND = { x: 0.497, y: 0.8125 };
  const rig = document.getElementById('rig');
  const STAR_SCREEN = 900 * 600;   // Astroid Dodger: 120 stars on a 900 by 600 screen

  // Before any song is picked, the page shows the arcade hall, like the
  // homepage it was opened from. index.html sets the same name on <html>.
  const START_SCENE = 'arcade';
  const scene = { name: START_SCENE, frame: 0, last: 0, clock: 0, sized: [0, 0] };
  let stars = null;
  let spaceCtx = null;
  let waves = null;
  let oceanCtx = null;
  let oceanScale = 1;

  try {
    if (typeof GerstnerWaveSystem === 'function') {
      waves = new GerstnerWaveSystem();
      waves.init();
      oceanCtx = oceanCanvas.getContext('2d');
    }
  } catch (_) { waves = null; }

  function sizeScenes() {
    const w = sceneEl.clientWidth;
    const h = sceneEl.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Stars: the same count per patch of sky as the game, so a big screen gets
    // more of them. Small size changes keep the stars that are already out.
    const grew = Math.abs(w - scene.sized[0]) > 24 || Math.abs(h - scene.sized[1]) > 24;
    if (grew && typeof createStarfield === 'function') {
      try {
        const preset = typeof STAR_PRESETS !== 'undefined' && STAR_PRESETS.level1 ? STAR_PRESETS.level1 : {};
        spaceCanvas.width = Math.round(w * dpr);
        spaceCanvas.height = Math.round(h * dpr);
        spaceCtx = spaceCanvas.getContext('2d');
        spaceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(1400, Math.max(24, Math.round((preset.count || 120) * (w * h) / STAR_SCREEN)));
        stars = createStarfield(spaceCtx, w, h, { ...preset, count });
        scene.sized = [w, h];
      } catch (_) { stars = null; }
    }

    // Ocean: the game's picture (ocean-day.webp: sky, Grace's sun, clouds,
    // the right island; no left island and no waves) at the size that just
    // covers the scene, so all of it stays in view and sharp. It is centered
    // across, and moved up or down only as far as the cover allows, to put
    // the horizon a little above the radio's feet.
    const sceneBox = sceneEl.getBoundingClientRect();
    const rigBox = rig.getBoundingClientRect();
    const seatX = rigBox.left + rigBox.width / 2 - sceneBox.left;
    const seatY = rigBox.bottom - rigBox.height * 0.012 - sceneBox.top;
    // On a phone the radio is pinned to the top and the songs scroll under it.
    // There the ocean fills the whole window behind the title and the radio
    // (tunes.css, ":root.pinned"), and only the part from the top of the
    // screen down to the radio's buttons shows. So the picture is sized to
    // cover the title and radio together, which keeps Grace's sun and clouds
    // big behind the title, and it slides with the radio as the page scrolls.
    const pinned = getComputedStyle(stage).position === 'sticky';
    root.classList.toggle('pinned', pinned);
    let fit = Math.max(w / OCEAN_W, h / OCEAN_H);
    let showH = h;
    if (pinned && scene.name === 'ocean') {
      const head = document.querySelector('.masthead');
      const fullH = (head ? head.offsetHeight : 0) + stage.offsetHeight;
      fit = Math.max(w / OCEAN_W, fullH / OCEAN_H);
      showH = stage.getBoundingClientRect().bottom - sceneBox.top;
    }
    const bw = OCEAN_W * fit;
    const bh = OCEAN_H * fit;
    const wantTop = seatY - rigBox.height * 0.2 - HORIZON * bh;
    const top = Math.min(0, Math.max(showH - bh, wantTop));
    oceanBox.style.width = `${bw.toFixed(1)}px`;
    oceanBox.style.height = `${bh.toFixed(1)}px`;
    oceanBox.style.left = `${((w - bw) / 2).toFixed(1)}px`;
    oceanBox.style.top = `${top.toFixed(1)}px`;

    // Grace's left island, under the radio: its sand a little wider than the
    // radio, the radio's feet on the sand's top (her ask).
    if (oceanIsland) {
      const iw = rigBox.width * 1.12;
      const ih = iw * (134.69 / 231.63);
      oceanIsland.style.width = `${iw.toFixed(1)}px`;
      oceanIsland.style.left = `${(seatX - ISLAND.x * iw).toFixed(1)}px`;
      oceanIsland.style.top = `${(seatY - ISLAND.y * ih).toFixed(1)}px`;
    }
    const sharp = Math.min(2, Math.max(1, fit * dpr));
    if (Math.abs(sharp - oceanScale) > 0.05 || oceanCanvas.width !== Math.round(OCEAN_W * oceanScale)) {
      oceanScale = sharp;
      oceanCanvas.width = Math.round(OCEAN_W * sharp);
      oceanCanvas.height = Math.round(OCEAN_H * sharp);
    }
    drawScene(0);
  }

  function drawScene(dt) {
    try {
      if (scene.name === 'space' && stars) {
        stars.draw(dt, reducedMotion.matches ? CALM_STARS : 1);
      } else if (scene.name === 'ocean' && waves) {
        // 0.45 is the calm pace of the game's title screen. Layers 1 and 2
        // are the two waves the game shows (middle and front).
        const pace = reducedMotion.matches ? CALM_WAVES : 1;
        scene.clock += dt * pace;
        waves.update(dt * 0.45 * pace, scene.clock, 0);
        oceanCtx.setTransform(oceanScale, 0, 0, oceanScale, 0, 0);
        oceanCtx.clearRect(0, 0, OCEAN_W, OCEAN_H);
        waves.drawLayer(oceanCtx, 1, OCEAN_W, OCEAN_H);
        waves.drawLayer(oceanCtx, 2, OCEAN_W, OCEAN_H);
      }
    } catch (_) {
      if (scene.name === 'space') stars = null; else waves = null;
    }
  }

  // The backdrop moves only while the radio is on and the page is in view.
  // Where the device asks for reduced motion, the stars and the ocean waves
  // only drift: a quarter and about a third of the game's speed.
  const CALM_STARS = 0.25;
  const CALM_WAVES = 0.35;
  // The arcade hall moves by CSS alone, so it needs no drawing loop.
  const sceneMoving = () => state.on && !document.hidden && (scene.name === 'space' || scene.name === 'ocean');

  function sceneTick(now) {
    scene.frame = 0;
    const dt = Math.min(0.05, Math.max(0, (now - scene.last) / 1000));
    scene.last = now;
    drawScene(dt);
    if (sceneMoving()) scene.frame = requestAnimationFrame(sceneTick);
  }

  function syncScene() {
    const song = state.index >= 0 ? SONGS[state.index] : null;
    const name = song ? song.scene : START_SCENE;
    if (name !== scene.name) {
      scene.name = name;
      if (name) root.dataset.scene = name; else delete root.dataset.scene;
      if (themeMeta) themeMeta.content = SCENE_COLORS[name];
      drawScene(0);
    }
    if (sceneMoving()) {
      if (!scene.frame) { scene.last = performance.now(); scene.frame = requestAnimationFrame(sceneTick); }
    } else if (scene.frame) {
      cancelAnimationFrame(scene.frame);
      scene.frame = 0;
    }
  }

  if ('ResizeObserver' in window) {
    const watch = new ResizeObserver(sizeScenes);
    watch.observe(sceneEl);
    watch.observe(rig);
  }
  // The radio can move without changing size (a wider window, a turned phone).
  window.addEventListener('resize', sizeScenes);
  document.addEventListener('visibilitychange', syncScene);

  // Phone ocean: keep the horizon by the radio while the page scrolls.
  let scrollFrame = 0;
  window.addEventListener('scroll', () => {
    if (scrollFrame || scene.name !== 'ocean' || !root.classList.contains('pinned')) return;
    scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; sizeScenes(); });
  }, { passive: true });

  /* ------------------------------------------------------------ controls */

  playBtn.addEventListener('click', toggle);

  // Grace's keys sink when pressed. iPhones do not show :active on a quick
  // tap and keyboard presses never do, so the pressed look is a class too.
  // A tap held for less than a frame still shows the press for a moment.
  tuneKnob.addEventListener('click', () => step(1));
  surpriseKnob.addEventListener('click', surpriseSong);

  document.querySelectorAll('.key, .knob').forEach((key) => {
    let downAt = 0;
    const press = () => { downAt = performance.now(); key.classList.add('is-pressed'); };
    const release = () => {
      const held = performance.now() - downAt;
      setTimeout(() => key.classList.remove('is-pressed'), Math.max(0, 90 - held));
    };
    key.addEventListener('pointerdown', press);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => key.addEventListener(type, release));
    key.addEventListener('keydown', (event) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) press();
    });
    key.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Enter') release();
    });
    key.addEventListener('blur', () => key.classList.remove('is-pressed'));
  });
  document.getElementById('prevBtn').addEventListener('click', () => step(-1));
  document.getElementById('nextBtn').addEventListener('click', () => step(1));

  // Space bar plays and pauses, unless a button already has the keyboard.
  document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' || event.target.closest('button, a, input')) return;
    event.preventDefault();
    toggle();
  });

  // Songs are for listening here, not saving: no right-click menu, no dragging
  // pictures off the page.
  document.addEventListener('contextmenu', (event) => event.preventDefault());
  document.addEventListener('dragstart', (event) => event.preventDefault());

  buildList();
  render();
})();
