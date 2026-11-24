import { ACHIEVEMENTS, ANSWER_LABELS, ECLIPSE_SIMULATIONS, EXPLORER_DATA, EXPLORER_LENSES, EXPLORER_OVERLAYS, getTourPulse, LAB_MISSIONS, OBJECTS, OBJECT_KEYS, TOUR_ROUTES } from './data.js';

const button = (label, action, classes = 'button primary', data = '') =>
  '<button type="button" class="' + classes + '" data-action="' + action + '" ' + data + '>' + label + '</button>';

export class MuseumUI {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.root = document.querySelector('#ui');
    this.loadingScreen = document.querySelector('#loading-screen');
    this.loadingProgress = document.querySelector('#loading-progress');
    this.loadingLabel = document.querySelector('#loading-label');
    this.hoverLabel = document.querySelector('#hover-label');
    this.toast = document.querySelector('#toast');
    this.state = null;
    this.bind();
  }

  bind() {
    this.root.addEventListener('click', (event) => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      if (target.matches('input[type="checkbox"]')) {
        this.callbacks.onAction?.(target.dataset.action, { ...target.dataset, value: target.checked });
        return;
      }
      if (target.matches('input, select')) return;
      this.callbacks.onAction?.(target.dataset.action, { ...target.dataset });
    });
    this.root.addEventListener('change', (event) => {
      const target = event.target;
      if (!target.dataset.action) return;
      this.callbacks.onAction?.(target.dataset.action, { ...target.dataset, value: target.type === 'checkbox' ? target.checked : target.value });
    });
    this.root.addEventListener('input', (event) => {
      const target = event.target;
      if (!target.dataset.action) return;
      this.callbacks.onAction?.(target.dataset.action, { ...target.dataset, value: target.value });
    });
    this.root.addEventListener('pointerover', (event) => {
      const object = event.target.closest('[data-object]');
      if (object) this.callbacks.onFocus?.(object.dataset.object);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.callbacks.onAction?.('escape', {});
    });
  }

  render(state) {
    this.state = state;
    this.root.dataset.view = state.view;
    this.root.innerHTML = this.header(state) +
      '<main class="view-shell">' + this.view(state) + '</main>' +
      this.objectDock(state) +
      this.factDrawer(state) +
      this.overlay(state);
  }

  updateEclipseRuntime(state) {
    const eclipse = state.lab?.eclipse;
    if (!eclipse) return;
    const simulation = ECLIPSE_SIMULATIONS[eclipse.type];
    const phase = simulation.phases[eclipse.phaseIndex] ?? simulation.phases[0];
    const intensity = eclipseIntensity(eclipse.progress);
    const progress = Math.round(eclipse.progress * 1000);
    const range = this.root.querySelector('[data-eclipse-progress]');
    if (range) range.value = String(progress);
    const time = this.root.querySelector('[data-eclipse-time]');
    if (time) time.textContent = eclipseTimeLabel(simulation, eclipse.progress);
    const phaseName = this.root.querySelector('[data-eclipse-phase]');
    if (phaseName) phaseName.textContent = phase.name;
    const strength = this.root.querySelector('[data-eclipse-strength]');
    if (strength) strength.textContent = Math.round(intensity * 100) + '%';
    const meter = this.root.querySelector('[data-eclipse-meter]');
    if (meter) meter.style.setProperty('--strength', (intensity * 100) + '%');
  }

  header(state) {
    const modeName = {
      menu: 'Mission Control', 'tour-select': 'Guided Tour', tour: 'Guided Tour',
      lab: 'Solar System Explorer', 'challenge-setup': 'Challenge Run', challenge: 'Challenge Run', results: 'Mission Report',
    }[state.view] || 'Orbital Gallery';
    return '<header class="topbar">' +
      '<button class="brand" type="button" data-action="home" aria-label="Return to Mission Control"><span class="brand-mark"></span><span><b>Orbital Gallery</b><small>' + modeName + '</small></span></button>' +
      '<div class="topbar-actions">' +
      (state.view !== 'menu' ? button('Pause', 'pause', 'icon-button') : '') +
      button('Passport', 'passport', 'icon-button') +
      button(state.xrActive ? 'Exit VR' : 'Enter VR', 'toggle-xr', 'icon-button') +
      button('Settings', 'settings', 'icon-button') +
      '</div></header>';
  }

  view(state) {
    if (state.view === 'menu') return this.menu(state);
    if (state.view === 'tour-select') return this.tourSelect();
    if (state.view === 'tour') return this.tour(state);
    if (state.view === 'lab') return this.lab(state);
    if (state.view === 'challenge-setup') return this.challengeSetup();
    if (state.view === 'challenge') return this.challenge(state);
    if (state.view === 'results') return this.results(state);
    return '';
  }

  menu(state) {
    const discoveries = state.storage.inspected.length;
    return '<section class="mission-control">' +
      '<div class="menu-heading"><h1>Explore our Solar System</h1><p>Select a world, or begin with one of the three experiences.</p></div>' +
      '<nav class="mode-rail" aria-label="Experience modes">' +
      this.modeCard('Guided Tour', 'A narrated route through selected worlds.', '10–12 min', 'open-tour', 'tour', 'Narrated') +
      this.modeCard('Solar System Explorer', 'Travel through a living orrery and investigate every world.', 'Open play', 'start-lab', 'lab', 'Explore') +
      this.modeCard('Challenge Run', 'Answer by pointing to planets in the room.', '5 questions', 'open-challenge', 'challenge', 'Quiz') +
      '</nav>' +
      '<div class="menu-footer"><span><strong>' + discoveries + '/10</strong> discoveries</span><span>Drag a planet to rotate it</span>' + button('How to play', 'help', 'text-button') + '</div></section>';
  }

  modeCard(title, copy, meta, action, kind, label) {
    return '<button type="button" class="mode-card mode-' + kind + '" data-action="' + action + '"><span class="mode-index"></span><span class="mode-card-text"><small>' + label + '</small><b>' + title + '</b><span>' + copy + '</span></span><em>' + meta + '</em></button>';
  }

  tourSelect() {
    return '<section class="route-select"><div class="section-heading"><p class="kicker">Guided Tour</p><h1>Which worlds call to you?</h1><p>The planets in the room are the preview. Choose a route to begin at the Sun.</p></div>' +
      '<div class="route-grid">' +
      this.routeCard('rocky', 'Rocky Worlds', 'Mercury · Venus · Earth · Moon · Mars', TOUR_ROUTES.rocky.promise) +
      this.routeCard('giant', 'Giant Worlds', 'Jupiter · Saturn · Uranus · Neptune', TOUR_ROUTES.giant.promise) +
      '</div></section>';
  }

  routeCard(id, title, list, copy) {
    return '<button type="button" class="route-card route-' + id + '" data-action="start-tour" data-route="' + id + '"><span class="route-worlds" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="route-copy"><small>' + list + '</small><b>' + title + '</b><span>' + copy + '</span></span><em>Begin route</em></button>';
  }

  tour(state) {
    const tour = state.tour;
    const route = TOUR_ROUTES[tour.routeId];
    const key = route.keys[Math.min(tour.index, route.keys.length - 1)];
    const object = OBJECTS[key];
    const voice = state.audioStatus || { status: 'idle' };
    const isPlaying = voice.status === 'playing' || voice.status === 'loading';
    const voiceLabel = voice.muted ? 'Sound is muted' : voice.status === 'error' ? 'Playback needs attention' : voice.status === 'loading' ? 'Loading narration' : voice.status === 'playing' ? 'Narration playing' : voice.status === 'paused' ? 'Narration paused' : voice.status === 'ended' ? 'Segment complete' : 'Narration ready';
    const hotspotFacts = [EXPLORER_DATA[key].surprise, EXPLORER_DATA[key].study];
    const pulse = getTourPulse(key);
    const pulseMarkup = tour.pulseOpen && pulse ? '<section class="tour-pulse"><small>Knowledge pulse</small><b>' + pulse.prompt + '</b><div>' + pulse.choices.map((choice) => '<button type="button" data-action="tour-pulse-answer" data-choice="' + choice + '" class="' + (tour.pulseAnswer === choice ? 'is-selected' : '') + '" ' + (tour.pulseAnswer ? 'disabled' : '') + '>' + (ANSWER_LABELS[choice] || choice) + '</button>').join('') + '</div>' + (tour.pulseAnswer ? '<p class="' + (tour.pulseCorrect ? 'correct' : 'incorrect') + '">' + (tour.pulseCorrect ? 'Correct. ' + pulse.fact : 'Not quite. ' + pulse.hint) + '</p>' : '') + '</section>' : '';
    return '<section class="tour-experience">' +
      '<aside class="tour-voice-console">' +
      '<div class="step-label"><span>' + String(tour.index + 1).padStart(2, '0') + '</span><i></i><span>' + String(route.keys.length).padStart(2, '0') + '</span></div>' +
      '<p class="kicker">Voiceover</p><div class="voice-visual ' + (isPlaying ? 'is-playing' : '') + '"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<h2>' + voiceLabel + '</h2><p>Now discussing ' + object.name + '.</p>' +
      (voice.status === 'error' ? '<div class="audio-error">' + voice.detail + '<br>Use Replay to try again.</div>' : '') +
      '<div class="voice-controls">' + button(isPlaying ? 'Pause' : 'Play', 'toggle-narration', 'button secondary compact') + button('Replay', 'tour-replay', 'text-button') + '</div>' +
      '<small>The narration changes automatically with each world.</small></aside>' +
      '<div class="tour-hotspots" aria-label="Scientific discoveries">' + [0,1].map((index) => '<button type="button" class="tour-hotspot hotspot-' + index + ' ' + (tour.hotspotsFound.includes(index) ? 'is-found' : '') + '" data-action="tour-hotspot" data-index="' + index + '" aria-label="Discover ' + object.name + ' fact ' + (index + 1) + '"><i></i><span>' + (index + 1) + '</span></button>').join('') + '</div>' +
      '<button type="button" class="tour-stage-label" data-action="inspect-focused"><b>' + object.name + '</b><span>Drag to rotate · open a quick fact</span></button>' +
      '<div class="tour-interaction-dock">' + button(tour.pulled ? 'Pulled closer' : 'Pull closer', 'tour-pull', 'button secondary compact') + button('Reset view', 'tour-reset-view', 'text-button') + button('Knowledge check', 'tour-open-pulse', 'text-button') + '<span>' + tour.hotspotsFound.length + '/2 discoveries</span></div>' +
      (tour.hotspotFact !== null ? '<aside class="tour-discovery-card"><button type="button" data-action="tour-hotspot" data-index="' + tour.hotspotFact + '" aria-label="Keep discovery open">×</button><small>Discovery ' + (tour.hotspotFact + 1) + '</small><b>' + object.name + '</b><p>' + hotspotFacts[tour.hotspotFact] + '</p></aside>' : '') +
      '<aside class="tour-facts-rail" style="--accent:' + object.accent + '"><div class="rail-heading"><i></i><span><p class="kicker">' + route.name + '</p><h1>' + object.name + '</h1><small>' + object.type + '</small></span></div>' +
      '<p class="tour-summary">' + object.summary + '</p><dl>' +
      '<div><dt>Diameter</dt><dd>' + object.diameter + '</dd></div>' +
      '<div><dt>Length of day</dt><dd>' + object.day + '</dd></div>' +
      '<div><dt>Orbit</dt><dd>' + object.year + '</dd></div>' +
      '<div><dt>Atmosphere</dt><dd>' + object.atmosphere + '</dd></div>' +
      '<div><dt>Moons</dt><dd>' + object.moons + '</dd></div></dl>' + pulseMarkup +
      button(tour.index === route.keys.length - 1 ? 'Finish route' : 'Next world', 'tour-next', 'button compact wide') + '</aside>' +
      '</section>';
  }

  lab(state) {
    if (state.lab.phase === 'eclipse' && state.lab.eclipse) return this.eclipseLab(state);
    const mission = LAB_MISSIONS.find((item) => item.id === state.lab.missionId);
    const speedLabels = { 0: 'Paused', 0.28: 'Calm', 0.75: 'Active', 1.5: 'Fast' };
    return '<section class="explorer-shell">' +
      (state.lab.phase === 'overview' ? '<aside class="explorer-hud"><p class="kicker">Open-space model</p><h1>Solar System Explorer</h1><p>Navigate a compressed, collision-safe model of our planetary system.</p>' +
      '<div class="explorer-control"><span>View</span><div class="lens-row">' + Object.entries(EXPLORER_LENSES).map(([id, item]) => '<button type="button" class="lens-button ' + (state.lab.lens === id ? 'is-active' : '') + '" data-action="explorer-lens" data-lens="' + id + '" title="' + item.copy + '">' + item.name + '</button>').join('') + '</div></div>' +
      '<div class="explorer-control"><span>Layers <b>Combine freely</b></span><div class="overlay-grid">' + Object.entries(EXPLORER_OVERLAYS).map(([id, item]) => '<label class="overlay-toggle" title="' + item.copy + '"><input type="checkbox" data-action="explorer-overlay" data-overlay="' + id + '" ' + (state.lab.overlays[id] ? 'checked' : '') + '><i></i><b>' + item.name + '</b></label>').join('') + '</div>' + (state.lab.overlays.distances ? '<small class="distance-hint">Hover a world to measure from Earth.</small>' : '') + '</div>' +
      '<div class="explorer-control time-control"><span>Orbital motion <b>' + speedLabels[state.lab.timeScale] + '</b></span><div>' +
      [['0','Pause'],['0.28','Calm'],['0.75','Active'],['1.5','Fast']].map(([value, label]) => '<button type="button" class="' + (String(state.lab.timeScale) === value ? 'is-active' : '') + '" data-action="explorer-speed" data-speed="' + value + '" aria-label="' + label + ' orbital motion">' + label + '</button>').join('') +
      '</div></div>' +
      '<div class="explorer-control phenomenon-control"><span>Earth phenomena <b>Interactive</b></span><div>' +
      Object.entries(ECLIPSE_SIMULATIONS).map(([type, simulation]) => '<button type="button" data-action="start-eclipse" data-type="' + type + '" style="--accent:' + simulation.accent + '"><i></i><span><b>' + simulation.name + '</b><small>' + simulation.promise + '</small></span></button>').join('') +
      '</div></div>' +
      (state.lab.pinnedKey ? '<div class="pinned-world"><i style="--accent:' + OBJECTS[state.lab.pinnedKey].accent + '"></i><span><b>' + OBJECTS[state.lab.pinnedKey].name + ' pinned</b><small>Select another world to compare.</small></span></div>' : '') +
      '</aside>' : '') +
      (state.lab.phase === 'overview' ? '<div class="explorer-gesture-hint"><b>Drag empty space</b> to orbit · <b>Scroll</b> to zoom · <b>Select a world</b> to approach</div>' : '') +
      (state.lab.phase === 'overview' && state.lab.promptVisible && mission ? '<aside class="discovery-prompt"><button type="button" data-action="dismiss-explorer-prompt" aria-label="Dismiss discovery">×</button><small>Optional discovery</small><b>' + mission.title + '</b><p>' + mission.copy + '</p></aside>' : '') +
      '</section>';
  }

  eclipseLab(state) {
    const eclipse = state.lab.eclipse;
    const simulation = ECLIPSE_SIMULATIONS[eclipse.type];
    const phase = simulation.phases[eclipse.phaseIndex] ?? simulation.phases[0];
    const impact = simulation.impacts[eclipse.impact];
    const intensity = eclipseIntensity(eclipse.progress);
    return '<section class="eclipse-shell" style="--eclipse-accent:' + simulation.accent + '">' +
      '<aside class="eclipse-console"><button type="button" class="eclipse-back" data-action="eclipse-exit">‹ Earth dossier</button><p class="kicker">Earth phenomenon</p><h1>' + simulation.name + '</h1><p>' + simulation.promise + '</p>' +
      '<div class="eclipse-phase"><span>Current phase</span><b data-eclipse-phase>' + phase.name + '</b><p>' + phase.detail + '</p></div>' +
      '<ol class="phase-track">' + simulation.phases.map((item, index) => '<li class="' + (index === eclipse.phaseIndex ? 'is-active' : index < eclipse.phaseIndex ? 'is-past' : '') + '"><i></i><span>' + item.name + '</span></li>').join('') + '</ol>' +
      '<div class="eclipse-playback"><button type="button" class="eclipse-play" data-action="eclipse-toggle">' + (eclipse.playing ? 'Pause' : eclipse.progress >= 1 ? 'Play again' : 'Play') + '</button><button type="button" data-action="eclipse-replay">Replay</button></div>' +
      '<div class="eclipse-speed" aria-label="Simulation speed">' + [0.5,1,2,4].map((speed) => '<button type="button" class="' + (eclipse.speed === speed ? 'is-active' : '') + '" data-action="eclipse-speed" data-speed="' + speed + '">' + speed + '×</button>').join('') + '</div></aside>' +
      '<aside class="eclipse-impact"><p class="kicker">Observed impacts</p><h2>What changes?</h2><nav>' + Object.entries(simulation.impacts).map(([id,item]) => '<button type="button" class="' + (eclipse.impact === id ? 'is-active' : '') + '" data-action="eclipse-impact" data-impact="' + id + '">' + item.name + '</button>').join('') + '</nav>' +
      '<div class="impact-reading"><small>' + impact.metric + '</small><b>' + impact.peak + '</b><div class="impact-meter" data-eclipse-meter style="--strength:' + (intensity * 100) + '%"><i></i></div><span>Modeled effect strength <b data-eclipse-strength>' + Math.round(intensity * 100) + '%</b></span><p>' + impact.copy + '</p></div>' +
      '<div class="eclipse-safety"><i></i><p>' + simulation.safety + '</p></div><small class="model-note">Compressed educational model · not a date or location predictor</small></aside>' +
      '<div class="eclipse-timeline"><span>Start</span><input type="range" min="0" max="1000" step="1" value="' + Math.round(eclipse.progress * 1000) + '" data-action="eclipse-seek" data-eclipse-progress aria-label="Eclipse simulation timeline"><span>End</span><b data-eclipse-time>' + eclipseTimeLabel(simulation, eclipse.progress) + '</b><button type="button" data-action="eclipse-return-system">Return to Solar System</button></div></section>';
  }

  comparison(objects) {
    return '<div class="comparison-table"><div></div><b>' + objects[0].name + '</b><b>' + objects[1].name + '</b>' +
      '<span>Diameter</span><span>' + objects[0].diameter + '</span><span>' + objects[1].diameter + '</span>' +
      '<span>Day</span><span>' + objects[0].day + '</span><span>' + objects[1].day + '</span>' +
      '<span>Atmosphere</span><span>' + objects[0].atmosphere + '</span><span>' + objects[1].atmosphere + '</span></div>';
  }

  challengeSetup() {
    return '<section class="challenge-setup"><div class="section-heading"><p class="kicker">Challenge Run</p><h1>Set the challenge.</h1><p>Five questions. Four planets. Optional time pressure.</p></div>' +
      '<div class="setup-grid"><fieldset><legend>Difficulty</legend>' +
      this.radio('difficulty', 'easy', 'Easy', 'Recognition and foundational facts', true) +
      this.radio('difficulty', 'medium', 'Medium', 'Comparison and cause-and-effect') +
      this.radio('difficulty', 'hard', 'Hard', 'Rotation, orbit, and deeper reasoning') + '</fieldset>' +
      '<fieldset><legend>Planet lineup</legend>' +
      this.radio('lineup', 'rocky', 'Rocky Worlds', 'Mercury, Venus, Earth, Mars', true) +
      this.radio('lineup', 'giant', 'Giant Worlds', 'Jupiter, Saturn, Uranus, Neptune') +
      this.radio('lineup', 'mixed', 'Mixed Worlds', 'A changing selection across the system') + '</fieldset></div>' +
      '<label class="timer-toggle"><input type="checkbox" id="timer-setting"><span></span><b>Enable 30-second question timer</b></label>' +
      button('Start Challenge Run', 'start-challenge', 'button primary wide') + '</section>';
  }

  radio(name, value, title, copy, checked = false) {
    return '<label class="choice-tile"><input type="radio" name="' + name + '" value="' + value + '" ' + (checked ? 'checked' : '') + '><span><b>' + title + '</b><small>' + copy + '</small></span></label>';
  }

  challenge(state) {
    const challenge = state.challenge;
    const question = challenge.question;
    if (!question) return '';
    const feedback = challenge.phase === 'correct'
      ? '<div class="feedback correct"><b>Correct.</b><span>' + question.fact + '</span></div>'
      : challenge.phase === 'incorrect'
        ? '<div class="feedback incorrect"><b>Not yet.</b><span>' + question.hint + '</span></div>' : '';
    const spatial = question.choices.every((choice) => OBJECTS[choice]);
    return '<section class="challenge-panel compact-hud ' + (spatial ? 'is-spatial-question' : '') + '">' +
      '<header><span>Question ' + (challenge.index + 1) + ' of ' + challenge.total + '</span><div class="score"><b>' + challenge.score + '</b> points</div>' + (state.challengeTime !== null ? '<div class="timer">' + state.challengeTime + 's</div>' : '') + '</header>' +
      '<p class="difficulty">' + challenge.config.difficulty + ' · ' + challenge.config.lineup + '</p><h1>' + question.prompt + '</h1>' +
      (spatial ? '<p class="interaction-cue"><i></i>Point to or click the answer in the room.</p>' : '') +
      '<div class="answers">' + question.choices.map((choice, index) => '<button type="button" data-action="answer" data-choice="' + choice + '" class="' + (challenge.selected === choice ? 'is-selected' : '') + '" ' + (challenge.phase !== 'question' ? 'disabled' : '') + '><span>' + String.fromCharCode(65 + index) + '</span><b>' + (ANSWER_LABELS[choice] || choice) + '</b></button>').join('') + '</div>' +
      feedback +
      (challenge.phase === 'incorrect' ? button('Try again', 'challenge-retry') : challenge.phase === 'correct' ? button(challenge.index === challenge.total - 1 ? 'See mission report' : 'Next question', 'challenge-next') : '') +
      '<div class="streak">Current streak <b>' + challenge.streak + '</b></div></section>';
  }

  results(state) {
    const result = state.result;
    if (result.type === 'challenge') {
      return '<section class="results"><p class="kicker">Mission report</p><h1>' + result.score + ' points</h1><p>' + result.message + '</p><div class="result-metrics"><div><b>' + result.accuracy + '%</b><span>Accuracy</span></div><div><b>' + result.streak + '</b><span>Best streak</span></div><div><b>' + result.difficulty + '</b><span>Difficulty</span></div></div><div class="panel-actions">' + button('Run it again', 'open-challenge') + button('Review Passport', 'passport', 'button secondary') + button('Mission Control', 'home', 'text-button') + '</div></section>';
    }
    return '<section class="results"><p class="kicker">Tour complete</p><h1>' + result.title + '</h1><p>You explored a route through the solar system and recorded new discoveries.</p><div class="panel-actions">' + button('Open Solar System Explorer', 'start-lab') + button('Try Challenge Run', 'open-challenge', 'button secondary') + button('Mission Control', 'home', 'text-button') + '</div></section>';
  }

  objectDock(state) {
    if (!['challenge'].includes(state.view)) return '';
    const keys = state.activeKeys || [];
    return '<nav class="object-dock" aria-label="Celestial objects">' + keys.map((key) => {
      const object = OBJECTS[key];
      const selected = state.focusedKey === key ? ' is-focused' : '';
      const compare = state.view === 'lab' ? '<span class="dock-plus" data-action="compare-add" data-key="' + key + '" title="Add to comparison">+</span>' : '';
      return '<div class="dock-item' + selected + '" style="--accent:' + object.accent + '"><button type="button" data-action="select-object" data-key="' + key + '" data-object="' + key + '"><i></i><span>' + object.name + '</span></button>' + compare + '</div>';
    }).join('') + '</nav>';
  }

  factDrawer(state) {
    if (!state.inspectedKey) return '';
    const object = OBJECTS[state.inspectedKey];
    if (state.view === 'challenge') return this.challengeFactRail(state, object);
    if (state.view === 'lab' && state.lab) return state.lab.phase === 'compare' ? this.explorerComparison(state) : this.explorerDossier(state, object);
    if (state.view === 'tour') {
      return '<aside class="quick-fact-popover" style="--accent:' + object.accent + '"><button class="quick-fact-close" type="button" data-action="close-inspection" aria-label="Close quick fact">×</button><small>Quick fact</small><b>' + object.name + '</b><p>' + object.year + '. ' + object.atmosphere + ' shapes this world.</p></aside>';
    }
    return '<aside class="fact-drawer is-open" style="--accent:' + object.accent + '"><button class="drawer-close" type="button" data-action="close-inspection" aria-label="Return ' + object.name + '">×</button><div class="drawer-heading"><i></i><span><small>' + object.type + '</small><h2>' + object.name + '</h2></span></div><p>' + object.summary + '</p><dl><div><dt>Diameter</dt><dd>' + object.diameter + '</dd></div><div><dt>Day</dt><dd>' + object.day + '</dd></div><div><dt>Atmosphere</dt><dd>' + object.atmosphere + '</dd></div><div><dt>Moons</dt><dd>' + object.moons + '</dd></div></dl><p class="rotate-cue">Drag the planet to examine it from every angle.</p><div class="drawer-actions">' + (state.view === 'lab' ? button('Add to comparison', 'compare-add', 'button secondary compact', 'data-key="' + state.inspectedKey + '"') : '') + button('Return to room', 'close-inspection', 'text-button') + '</div></aside>';
  }

  challengeFactRail(state, object) {
    const challenge = state.challenge;
    const selectedCorrectly = challenge?.selected === challenge?.question?.answer;
    return '<aside class="challenge-fact-rail" style="--accent:' + object.accent + '"><button class="drawer-close" type="button" data-action="close-inspection" aria-label="Close selected planet information">×</button><div class="drawer-heading"><i></i><span><small>' + (selectedCorrectly ? 'Correct world' : 'Selected world') + '</small><h2>' + object.name + '</h2></span></div><p>' + object.summary + '</p><dl><div><dt>Day</dt><dd>' + object.day + '</dd></div><div><dt>Moons</dt><dd>' + object.moons + '</dd></div></dl><small class="challenge-rail-note">The question remains on the left. Select Try again or Next when ready.</small></aside>';
  }

  explorerDossier(state, object) {
    const data = EXPLORER_DATA[state.inspectedKey];
    const tab = state.lab.dossierTab;
    const content = tab === 'overview'
      ? '<p>' + object.summary + '</p><dl><div><dt>Distance</dt><dd>' + data.distance + '</dd></div><div><dt>Diameter</dt><dd>' + object.diameter + '</dd></div><div><dt>Day</dt><dd>' + object.day + '</dd></div><div><dt>Year</dt><dd>' + object.year + '</dd></div><div><dt>Gravity</dt><dd>' + data.gravity + '</dd></div></dl>'
      : tab === 'environment'
        ? '<div class="dossier-story"><small>Environment</small><p>' + object.atmosphere + '</p><dl><div><dt>Temperature</dt><dd>' + data.temperature + '</dd></div><div><dt>Atmosphere</dt><dd>' + object.atmosphere + '</dd></div></dl><blockquote>' + data.surprise + '</blockquote></div>'
        : tab === 'moons'
          ? '<div class="dossier-story"><small>Moon system</small><h3>' + object.moons + ' known</h3>' + (data.majorMoons.length ? '<p>Major examples</p><div class="moon-list">' + data.majorMoons.map((moon) => '<span>' + moon + '</span>').join('') + '</div>' : '<p>This world has no known natural satellites.</p>') + '</div>'
          : '<div class="dossier-story"><small>Related study</small><p>' + data.study + '</p><blockquote>' + data.surprise + '</blockquote></div>';
    const phenomena = state.inspectedKey === 'earth' ? '<section class="earth-phenomena"><small>Simulate an Earth phenomenon</small><div>' + Object.entries(ECLIPSE_SIMULATIONS).map(([type, simulation]) => '<button type="button" data-action="start-eclipse" data-type="' + type + '" style="--accent:' + simulation.accent + '"><i></i><span><b>' + simulation.name + '</b><small>' + simulation.shortName + ' alignment lab</small></span></button>').join('') + '</div></section>' : '';
    return '<aside class="explorer-dossier" style="--accent:' + object.accent + '"><button class="drawer-close" type="button" data-action="explorer-return" aria-label="Return to Solar System">×</button><div class="drawer-heading"><i></i><span><small>' + object.type + '</small><h2>' + object.name + '</h2></span></div><nav class="dossier-tabs">' +
      [['overview','Overview'],['environment','Environment'],['moons','Moons'],['study','Study']].map(([id,label]) => '<button type="button" class="' + (tab === id ? 'is-active' : '') + '" data-action="explorer-tab" data-tab="' + id + '">' + label + '</button>').join('') + '</nav><div class="dossier-content">' + content + '</div>' + phenomena + '<div class="dossier-actions">' + button('Pin for comparison', 'explorer-pin', 'button secondary compact') + button('Return to system', 'explorer-return', 'text-button') + '</div></aside>';
  }

  explorerComparison(state) {
    const [firstKey, secondKey] = state.lab.compare;
    const first = OBJECTS[firstKey];
    const second = OBJECTS[secondKey];
    const firstData = EXPLORER_DATA[firstKey];
    const secondData = EXPLORER_DATA[secondKey];
    return '<aside class="explorer-dossier comparison-dossier"><button class="drawer-close" type="button" data-action="explorer-clear-compare" aria-label="Close comparison">×</button><p class="kicker">Spatial comparison</p><h2>' + first.name + ' <span>and</span> ' + second.name + '</h2><div class="comparison-grid"><div></div><b>' + first.name + '</b><b>' + second.name + '</b>' +
      '<span>Diameter</span><span>' + first.diameter + '</span><span>' + second.diameter + '</span>' +
      '<span>Gravity</span><span>' + firstData.gravity + '</span><span>' + secondData.gravity + '</span>' +
      '<span>Day</span><span>' + first.day + '</span><span>' + second.day + '</span>' +
      '<span>Temperature</span><span>' + firstData.temperature + '</span><span>' + secondData.temperature + '</span>' +
      '<span>Moons</span><span>' + first.moons + '</span><span>' + second.moons + '</span></div>' + button('Return to Solar System', 'explorer-clear-compare', 'button compact wide') + '</aside>';
  }

  overlay(state) {
    if (!state.overlay) return '';
    let content = '';
    if (state.overlay === 'onboarding') content = this.onboarding(state);
    if (state.overlay === 'settings') content = this.settings(state);
    if (state.overlay === 'passport') content = this.passport(state);
    if (state.overlay === 'help') content = this.help();
    if (state.overlay === 'pause') content = this.pause();
    if (state.overlay === 'xr-setup') content = this.xrSetup(state);
    return '<div class="modal-backdrop"><section class="modal">' + content + '</section></div>';
  }

  xrSetup(state) {
    const status = state.xrStatus || {};
    const launchMode = state.view === 'menu' || state.view === 'loading' ? 'lab' : state.view === 'tour-select' ? 'tour' : 'current';
    const ready = status.immersiveVR;
    const title = ready ? 'Your headset is ready.' : !status.secureContext ? 'VR needs a secure link.' : !status.api ? 'Open this experience in a VR browser.' : 'No immersive headset was detected.';
    const copy = ready
      ? 'Start from a stationary seated or standing position. Move your head to look, point and trigger or pinch to select, and use grip to advance during the Guided Tour.'
      : !status.secureContext
        ? 'Host the prototype on HTTPS before opening it on a headset. A Vercel deployment is the recommended path.'
        : 'Open the same hosted URL in Meta Quest Browser or another browser that exposes an immersive WebXR runtime.';
    return '<div class="modal-card xr-preflight"><button class="modal-close" type="button" data-action="close-overlay" aria-label="Close VR setup">×</button><p class="kicker">VR setup</p><h2>' + title + '</h2><p>' + copy + '</p><div class="xr-status-grid"><div class="' + (status.secureContext ? 'is-ready' : '') + '"><i></i><span><b>Secure connection</b><small>' + (status.secureContext ? 'Ready' : 'HTTPS required') + '</small></span></div><div class="' + (status.api ? 'is-ready' : '') + '"><i></i><span><b>WebXR browser</b><small>' + (status.api ? 'Detected' : 'Not detected') + '</small></span></div><div class="' + (status.immersiveVR ? 'is-ready' : '') + '"><i></i><span><b>Immersive headset</b><small>' + (status.immersiveVR ? 'Ready' : 'Connect or open on headset') + '</small></span></div></div><div class="xr-control-guide"><span><b>Look</b><small>Move your head naturally</small></span><span><b>Select</b><small>Trigger or point-and-pinch</small></span><span><b>Advance</b><small>Grip button or visible controls</small></span><span><b>Exit</b><small>Headset system menu</small></span></div><div class="panel-actions">' + (ready ? button(state.view === 'menu' ? 'Open Explorer in VR' : 'Launch current mode', 'launch-xr', 'button primary', 'data-mode="' + launchMode + '"') : '') + button('Continue in browser', 'close-overlay', ready ? 'text-button' : 'button secondary') + '</div><small class="xr-url">' + escapeHtml(window.location.href) + '</small></div>';
  }

  onboarding(state) {
    const cards = [
      ['Point to a world', 'Point, gaze, or move your cursor over a world to reveal its label.'],
      ['Pull it closer', 'Use a pinch or double-click to bring a world into focus.'],
      ['Turn the world', 'Twist with two hands in VR, or drag with your pointer in browser mode.'],
      ['Read the evidence', 'Open the fact panel to reveal measurements and scientific context.'],
    ];
    const card = cards[state.onboardingIndex];
    return '<div class="modal-card onboarding"><div class="gesture-demo gesture-' + state.onboardingIndex + '"><span></span></div><p>How to play · ' + (state.onboardingIndex + 1) + '/4</p><h2>' + card[0] + '</h2><div>' + card[1] + '</div><footer>' + button('Skip', 'finish-onboarding', 'text-button') + button(state.onboardingIndex === 3 ? 'Start exploring' : 'Next', state.onboardingIndex === 3 ? 'finish-onboarding' : 'onboarding-next') + '</footer></div>';
  }

  settings(state) {
    const settings = state.storage.settings;
    return '<div class="modal-card"><button class="modal-close" data-action="close-overlay">×</button><p class="kicker">Preferences</p><h2>Settings</h2><label class="setting-row"><span><b>Sound</b><small>Music, narration, and interaction feedback</small></span><input type="checkbox" data-action="set-muted" ' + (!settings.muted ? 'checked' : '') + '></label><label class="setting-row"><span><b>Volume</b></span><input type="range" min="0" max="1" step="0.05" value="' + settings.volume + '" data-action="set-volume"></label><label class="setting-row"><span><b>Reduced motion</b><small>Limit floating and interface movement</small></span><input type="checkbox" data-action="set-motion" ' + (settings.reducedMotion ? 'checked' : '') + '></label></div>';
  }

  passport(state) {
    const storage = state.storage;
    return '<div class="modal-card passport"><button class="modal-close" data-action="close-overlay">×</button><p class="kicker">Local progress</p><h2>Your Planet Passport</h2><p>Every discovery is a step farther from home.</p><div class="passport-metrics"><div><b>' + storage.inspected.length + '/10</b><span>Objects</span></div><div><b>' + storage.routesCompleted.length + '/2</b><span>Routes</span></div><div><b>' + storage.challenge.bestScore + '</b><span>Best score</span></div></div><div class="achievement-grid">' +
      ACHIEVEMENTS.map((item) => '<article class="' + (storage.achievements.includes(item.id) ? 'is-unlocked' : '') + '"><i></i><b>' + item.name + '</b><span>' + item.description + '</span></article>').join('') + '</div></div>';
  }

  help() {
    return '<div class="modal-card"><button class="modal-close" data-action="close-overlay">×</button><p class="kicker">Controls</p><h2>How to play</h2><div class="help-list"><div><b>Select</b><span>Click, tap, point, or pinch.</span></div><div><b>Inspect</b><span>Double-click an object or use the visible Inspect button.</span></div><div><b>Rotate</b><span>Drag an object, or twist it with two hands in VR.</span></div><div><b>Look around</b><span>Drag empty space to orbit the museum camera.</span></div></div>' + button('Replay onboarding', 'replay-onboarding', 'button secondary') + '</div>';
  }

  pause() {
    return '<div class="modal-card pause-card"><p class="kicker">Experience paused</p><h2>Take a breath.</h2><div class="pause-actions">' + button('Resume', 'close-overlay') + button('Restart mode', 'restart-mode', 'button secondary') + button('Mission Control', 'home', 'text-button') + '</div></div>';
  }

  setLoading(progress) {
    const percent = Math.round(progress * 100);
    this.loadingProgress.style.width = percent + '%';
    this.loadingLabel.textContent = 'Loading celestial objects · ' + percent + '%';
  }

  finishLoading() {
    this.loadingProgress.style.width = '100%';
    window.setTimeout(() => this.loadingScreen.classList.add('is-hidden'), 300);
    window.setTimeout(() => this.loadingScreen.remove(), 1100);
  }

  showHover(key, position) {
    if (!key) {
      this.hoverLabel.classList.remove('is-visible');
      return;
    }
    this.hoverLabel.textContent = OBJECTS[key].name;
    this.hoverLabel.style.transform = 'translate(' + (position.x + 14) + 'px,' + (position.y + 14) + 'px)';
    this.hoverLabel.classList.add('is-visible');
  }

  notify(message) {
    this.toast.textContent = message;
    this.toast.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toast.classList.remove('is-visible'), 2600);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

function eclipseIntensity(progress) {
  return Math.max(0, 1 - Math.min(1, Math.abs(progress - 0.5) / 0.38));
}

function eclipseTimeLabel(simulation, progress) {
  const minutes = Math.round((progress - 0.5) * simulation.durationMinutes);
  if (minutes === 0) return 'Maximum alignment';
  const sign = minutes < 0 ? '−' : '+';
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const remainder = absolute % 60;
  return sign + (hours ? hours + 'h ' : '') + remainder + 'm';
}
