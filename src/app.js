import { ECLIPSE_SIMULATIONS, getTourPulse, LAB_MISSIONS, OBJECT_KEYS, OBJECTS, TOUR_ROUTES } from './data.js';

const CLIPS = {
  sun: '02-sun.mp3', mercury: '03-mercury.mp3', venus: '04-venus.mp3', earth: '05-earth.mp3',
  moon: '06-moon.mp3', mars: '07-mars.mp3', jupiter: '09-jupiter.mp3', saturn: '10-saturn.mp3',
  uranus: '11-uranus.mp3', neptune: '12-neptune.mp3',
};

export class AppController {
  constructor({ scene, ui, audio, storage, challenge, xr }) {
    this.scene = scene;
    this.ui = ui;
    this.audio = audio;
    this.storage = storage;
    this.challengeMachine = challenge;
    this.xr = xr;
    this.eclipseTimer = null;
    this.eclipseLastTick = 0;
    this.state = {
      view: 'loading',
      overlay: null,
      focusedKey: 'earth',
      inspectedKey: null,
      activeKeys: [],
      onboardingIndex: 0,
      tour: null,
      tourDetailsOpen: false,
      lab: null,
      challenge: null,
      challengeTime: null,
      result: null,
      xrSupported: false,
      xrStatus: { secureContext: window.isSecureContext, api: false, immersiveVR: false, reason: 'checking' },
      xrActive: false,
      audioStatus: { status: 'idle', detail: null, muted: this.storage.data.settings.muted },
    };
    this.pendingAfterOnboarding = null;
  }

  async boot() {
    this.scene.start();
    await this.scene.loadAssets((progress) => this.ui.setLoading(progress));
    this.state.xrStatus = await this.xr.checkSupport();
    this.state.xrSupported = this.state.xrStatus.immersiveVR;
    this.goHome();
    this.ui.finishLoading();
  }

  snapshot() {
    return { ...this.state, storage: this.storage.snapshot() };
  }

  render() {
    this.ui.render(this.snapshot());
    document.documentElement.classList.toggle('reduced-motion', this.storage.data.settings.reducedMotion);
  }

  unlockAudio() {
    this.audio.unlock();
  }

  action(action, payload = {}) {
    this.unlockAudio();
    const silentActions = ['set-volume', 'set-muted', 'set-motion', 'eclipse-seek'];
    if (!silentActions.includes(action)) this.audio.playSfx('select');
    const actions = {
      home: () => this.goHome(),
      'open-tour': () => this.openTour(),
      'start-tour': () => this.startTour(payload.route),
      'tour-next': () => this.nextTourStep(),
      'tour-replay': () => this.playTourStep(),
      'tour-pull': () => this.setTourPull(true),
      'tour-reset-view': () => this.setTourPull(false),
      'tour-hotspot': () => this.discoverTourHotspot(Number(payload.index)),
      'tour-open-pulse': () => this.openTourPulse(),
      'tour-pulse-answer': () => this.answerTourPulse(payload.choice),
      'toggle-narration': () => this.audio.toggleVoice(),
      'toggle-tour-details': () => this.toggleTourDetails(),
      'start-lab': () => this.startLab(),
      'explorer-return': () => this.returnToExplorer(),
      'explorer-lens': () => this.setExplorerLens(payload.lens),
      'explorer-overlay': () => this.setExplorerOverlay(payload.overlay, payload.value),
      'explorer-speed': () => this.setExplorerSpeed(payload.speed),
      'explorer-tab': () => this.setExplorerTab(payload.tab),
      'explorer-pin': () => this.pinExplorerObject(),
      'explorer-clear-compare': () => this.clearExplorerComparison(),
      'dismiss-explorer-prompt': () => this.dismissExplorerPrompt(),
      'start-eclipse': () => this.startEclipse(payload.type),
      'eclipse-toggle': () => this.toggleEclipsePlayback(),
      'eclipse-replay': () => this.replayEclipse(),
      'eclipse-seek': () => this.seekEclipse(payload.value),
      'eclipse-speed': () => this.setEclipseSpeed(payload.speed),
      'eclipse-impact': () => this.setEclipseImpact(payload.impact),
      'eclipse-exit': () => this.exitEclipse(),
      'eclipse-return-system': () => this.returnToExplorer(),
      'open-challenge': () => this.openChallenge(),
      'start-challenge': () => this.startChallengeFromForm(),
      answer: () => this.answer(payload.choice),
      'challenge-retry': () => this.challengeMachine.retry(),
      'challenge-next': () => this.challengeMachine.next(),
      'select-object': () => this.selectObject(payload.key),
      'inspect-focused': () => this.scene.inspectFocused(),
      'close-inspection': () => this.closeInspection(),
      'compare-add': () => this.addCompare(payload.key),
      'select-mission': () => this.selectMission(payload.mission),
      passport: () => this.openOverlay('passport'),
      settings: () => this.openOverlay('settings'),
      help: () => this.openOverlay('help'),
      pause: () => this.openOverlay('pause'),
      'close-overlay': () => this.closeOverlay(),
      'onboarding-next': () => this.nextOnboarding(),
      'finish-onboarding': () => this.finishOnboarding(),
      'replay-onboarding': () => this.replayOnboarding(),
      'restart-mode': () => this.restartMode(),
      'toggle-xr': () => this.toggleXR(),
      'launch-xr': () => this.launchXR(payload.mode),
      'set-muted': () => this.setMuted(payload.value),
      'set-volume': () => this.setVolume(payload.value),
      'set-motion': () => this.setMotion(payload.value),
      escape: () => this.handleEscape(),
    };
    actions[action]?.();
  }

  goHome() {
    this.stopTimer();
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.audio.stopVoice();
    this.scene.closeInspection(false);
    this.scene.setFeedback(null, null);
    this.scene.setMenuCollection(['sun', 'earth', 'mars', 'jupiter', 'saturn', 'neptune']);
    this.state = { ...this.state, view: 'menu', overlay: null, tour: null, tourDetailsOpen: false, lab: null, challenge: null, result: null, inspectedKey: null, activeKeys: ['sun', 'earth', 'mars', 'jupiter', 'saturn', 'neptune'] };
    this.audio.setMode('menu');
    this.render();
  }

  openTour() {
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.state.view = 'tour-select';
    this.state.overlay = null;
    this.state.inspectedKey = null;
    this.scene.setCollection(['sun', 'mercury', 'earth', 'mars', 'jupiter', 'saturn'], { offsetX: 1.5 });
    this.state.activeKeys = ['sun', 'mercury', 'earth', 'mars', 'jupiter', 'saturn'];
    this.render();
  }

  startTour(routeId) {
    const route = TOUR_ROUTES[routeId];
    if (!route) return;
    this.audio.setMode('experience');
    this.scene.setCollection([route.keys[0]]);
    this.state.view = 'tour';
    this.state.activeKeys = [route.keys[0]];
    this.state.inspectedKey = null;
    this.state.tour = { routeId, index: 0, pulled: false, hotspotsFound: [], hotspotFact: null, pulseOpen: false, pulseAnswer: null, pulseCorrect: null };
    this.state.tourDetailsOpen = false;
    this.state.focusedKey = route.keys[0];
    this.scene.presentObject(route.keys[0]);
    const begin = () => {
      this.audio.playTourClip('01-opening.mp3', () => this.playTourStep());
      this.render();
    };
    this.maybeOnboard(begin);
  }

  playTourStep() {
    const tour = this.state.tour;
    if (!tour) return;
    const key = TOUR_ROUTES[tour.routeId].keys[tour.index];
    this.audio.playTourClip(CLIPS[key]);
  }

  toggleTourDetails() {
    this.state.tourDetailsOpen = !this.state.tourDetailsOpen;
    this.render();
  }

  setTourPull(pulled) {
    if (!this.state.tour) return;
    const key = TOUR_ROUTES[this.state.tour.routeId].keys[this.state.tour.index];
    this.state.tour.pulled = pulled;
    this.scene.setTourPull(key, pulled);
    this.render();
  }

  discoverTourHotspot(index) {
    if (!this.state.tour || !Number.isInteger(index) || index < 0 || index > 1) return;
    if (!this.state.tour.hotspotsFound.includes(index)) this.state.tour.hotspotsFound.push(index);
    this.state.tour.hotspotFact = this.state.tour.hotspotFact === index ? null : index;
    this.audio.playSfx('select');
    this.render();
  }

  openTourPulse() {
    if (!this.state.tour) return;
    this.state.tour.pulseOpen = true;
    this.render();
  }

  answerTourPulse(choice) {
    if (!this.state.tour || !choice) return;
    const key = TOUR_ROUTES[this.state.tour.routeId].keys[this.state.tour.index];
    const question = getTourPulse(key);
    if (!question) return;
    this.state.tour.pulseAnswer = choice;
    this.state.tour.pulseCorrect = choice === question.answer;
    this.audio.playSfx(this.state.tour.pulseCorrect ? 'correct' : 'wrong');
    this.render();
  }

  nextTourStep() {
    const tour = this.state.tour;
    if (!tour) return;
    const route = TOUR_ROUTES[tour.routeId];
    this.scene.closeInspection(false);
    const current = route.keys[tour.index];
    this.storage.inspect(current);
    if (tour.index >= route.keys.length - 1) {
      const ending = tour.routeId === 'rocky' ? '08-rocky-worlds-conclusion.mp3' : '13-tour-ending.mp3';
      this.audio.playTourClip(ending);
      this.storage.completeRoute(tour.routeId);
      this.state.result = { type: 'tour', title: route.name + ' complete' };
      this.state.view = 'results';
      this.state.inspectedKey = null;
      this.render();
      return;
    }
    tour.index += 1;
    Object.assign(tour, { pulled: false, hotspotsFound: [], hotspotFact: null, pulseOpen: false, pulseAnswer: null, pulseCorrect: null });
    this.state.tourDetailsOpen = false;
    const next = route.keys[tour.index];
    this.scene.setCollection([next]);
    this.state.activeKeys = [next];
    this.state.focusedKey = next;
    this.scene.presentObject(next);
    this.playTourStep();
    this.render();
  }

  startLab() {
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.audio.setMode('experience');
    this.state.view = 'lab';
    this.state.activeKeys = OBJECT_KEYS;
    const nextMission = LAB_MISSIONS.find((item) => !this.storage.data.missionsCompleted.includes(item.id));
    this.state.lab = {
      phase: 'overview',
      lens: 'natural',
      overlays: { orbits: true, labels: false, moons: false, distances: false },
      timeScale: 0.28,
      dossierTab: 'overview',
      missionId: nextMission?.id ?? null,
      promptVisible: Boolean(nextMission),
      touched: [],
      compare: [],
      pinnedKey: null,
    };
    this.state.inspectedKey = null;
    this.scene.setExplorerOverview({ lens: 'natural', overlays: this.state.lab.overlays, timeScale: 0.28 });
    this.maybeOnboard(() => this.render());
  }

  selectMission(id) {
    if (!this.state.lab) return;
    this.state.lab.missionId = id;
    this.state.lab.touched = [];
    this.render();
  }

  selectObject(key) {
    if (!OBJECTS[key]) return;
    this.scene.focusObject(key);
    this.state.focusedKey = key;
    if (this.state.view === 'lab' && this.state.lab) {
      if (this.state.lab.phase === 'overview') {
        if (this.state.lab.pinnedKey && this.state.lab.pinnedKey !== key) this.compareExplorerObject(key);
        else this.focusExplorerObject(key);
      }
      return;
    }
    if (this.state.view === 'tour') {
      const current = this.state.tour ? TOUR_ROUTES[this.state.tour.routeId].keys[this.state.tour.index] : null;
      if (key !== current) return;
      this.state.inspectedKey = key;
      this.storage.inspect(key);
      this.audio.playSfx('grab');
      this.render();
      return;
    }
    if (this.state.view === 'challenge') {
      const choices = this.state.challenge?.question?.choices ?? [];
      this.state.inspectedKey = key;
      this.state.focusedKey = key;
      this.storage.inspect(key);
      if (choices.includes(key) && this.state.challenge.phase === 'question') this.answer(key);
      else {
        this.audio.playSfx('grab');
        this.render();
      }
      return;
    }
    this.scene.inspectObject(key);
  }

  onInspect(key) {
    if (this.state.view === 'lab' && this.state.lab) {
      this.focusExplorerObject(key);
      return;
    }
    if (this.state.view === 'challenge') {
      const choices = this.state.challenge?.question?.choices ?? [];
      this.state.inspectedKey = key;
      this.state.focusedKey = key;
      this.storage.inspect(key);
      if (choices.includes(key) && this.state.challenge.phase === 'question') this.answer(key);
      else {
        this.audio.playSfx('grab');
        this.render();
      }
      return;
    }
    if (this.state.view === 'tour') {
      this.scene.presentObject(key);
      this.state.inspectedKey = key;
      this.state.focusedKey = key;
      this.storage.inspect(key);
      this.audio.playSfx('grab');
      this.render();
      return;
    }
    this.state.inspectedKey = key;
    this.state.focusedKey = key;
    this.storage.inspect(key);
    if (this.state.lab) {
      if (!this.state.lab.touched.includes(key)) this.state.lab.touched.push(key);
      this.checkMission();
    }
    this.audio.playSfx('grab');
    this.render();
  }

  onInspectionClose() {
    this.state.inspectedKey = null;
    this.render();
  }

  closeInspection() {
    if (this.state.view === 'lab' && this.state.lab) {
      this.returnToExplorer();
      return;
    }
    if (this.state.view === 'tour' && this.state.tour) {
      const key = TOUR_ROUTES[this.state.tour.routeId].keys[this.state.tour.index];
      this.state.inspectedKey = null;
      this.scene.presentObject(key);
      this.render();
      return;
    }
    this.scene.closeInspection();
  }

  addCompare(key) {
    if (!this.state.lab || !OBJECTS[key]) return;
    const compare = this.state.lab.compare;
    if (compare.includes(key)) {
      this.state.lab.compare = compare.filter((item) => item !== key);
    } else {
      this.state.lab.compare = [...compare.slice(-1), key];
    }
    this.checkMission();
    this.render();
  }

  focusExplorerObject(key) {
    if (!this.state.lab || !OBJECTS[key]) return;
    this.state.lab.phase = 'focused';
    this.state.lab.dossierTab = 'overview';
    this.state.inspectedKey = key;
    this.state.focusedKey = key;
    if (!this.state.lab.touched.includes(key)) this.state.lab.touched.push(key);
    this.storage.inspect(key);
    this.scene.focusExplorerObject(key);
    this.audio.playSfx('grab');
    this.checkMission();
    this.render();
  }

  returnToExplorer() {
    if (!this.state.lab) return;
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.state.lab.phase = 'overview';
    this.state.lab.eclipse = null;
    this.state.lab.compare = [];
    this.state.inspectedKey = null;
    this.scene.setExplorerOverview({ lens: this.state.lab.lens, overlays: this.state.lab.overlays, timeScale: this.state.lab.timeScale });
    this.render();
  }

  setExplorerLens(lens) {
    if (!this.state.lab || !lens) return;
    this.state.lab.lens = lens;
    this.scene.setExplorerLens(lens);
    this.render();
  }

  setExplorerOverlay(name, value) {
    if (!this.state.lab || !Object.prototype.hasOwnProperty.call(this.state.lab.overlays, name)) return;
    const enabled = value === true || value === 'true';
    this.state.lab.overlays[name] = enabled;
    this.scene.setExplorerOverlay(name, enabled);
    this.render();
  }

  setExplorerSpeed(value) {
    if (!this.state.lab) return;
    const speed = Number(value);
    this.state.lab.timeScale = Number.isFinite(speed) ? speed : 0.28;
    this.scene.setExplorerTimeScale(this.state.lab.timeScale);
    this.render();
  }

  setExplorerTab(tab) {
    if (!this.state.lab || !['overview', 'environment', 'moons', 'study'].includes(tab)) return;
    this.state.lab.dossierTab = tab;
    this.render();
  }

  pinExplorerObject() {
    if (!this.state.lab || !this.state.inspectedKey) return;
    this.state.lab.pinnedKey = this.state.inspectedKey;
    this.ui.notify(OBJECTS[this.state.inspectedKey].name + ' pinned. Choose another world to compare.');
    this.returnToExplorer();
  }

  compareExplorerObject(key) {
    const first = this.state.lab?.pinnedKey;
    if (!first || !OBJECTS[key]) return;
    this.state.lab.phase = 'compare';
    this.state.lab.compare = [first, key];
    this.state.lab.pinnedKey = null;
    this.state.inspectedKey = key;
    this.scene.compareExplorerObjects(first, key);
    this.checkMission();
    this.render();
  }

  clearExplorerComparison() {
    if (!this.state.lab) return;
    this.state.lab.pinnedKey = null;
    this.returnToExplorer();
  }

  dismissExplorerPrompt() {
    if (!this.state.lab) return;
    this.state.lab.promptVisible = false;
    this.render();
  }

  startEclipse(type) {
    const simulation = ECLIPSE_SIMULATIONS[type];
    if (!this.state.lab || !simulation) return;
    this.stopEclipseTimer();
    this.state.lab.phase = 'eclipse';
    this.state.lab.eclipse = {
      type,
      progress: 0,
      playing: true,
      speed: 1,
      impact: 'geometry',
      phaseIndex: 0,
    };
    this.state.inspectedKey = null;
    this.state.focusedKey = 'earth';
    this.scene.startEclipse(type);
    this.scene.setEclipseProgress(type, 0);
    this.startEclipseTimer();
    this.render();
  }

  toggleEclipsePlayback() {
    const eclipse = this.state.lab?.eclipse;
    if (!eclipse) return;
    if (eclipse.progress >= 1) eclipse.progress = 0;
    eclipse.playing = !eclipse.playing;
    this.eclipseLastTick = performance.now();
    this.scene.setEclipseProgress(eclipse.type, eclipse.progress);
    this.render();
  }

  replayEclipse() {
    const eclipse = this.state.lab?.eclipse;
    if (!eclipse) return;
    Object.assign(eclipse, { progress: 0, playing: true, phaseIndex: 0 });
    this.eclipseLastTick = performance.now();
    this.scene.setEclipseProgress(eclipse.type, 0);
    this.render();
  }

  seekEclipse(value) {
    const eclipse = this.state.lab?.eclipse;
    if (!eclipse) return;
    eclipse.progress = Math.max(0, Math.min(1, Number(value) / 1000));
    eclipse.playing = false;
    eclipse.phaseIndex = this.getEclipsePhaseIndex(eclipse.type, eclipse.progress);
    this.scene.setEclipseProgress(eclipse.type, eclipse.progress);
    this.render();
  }

  setEclipseSpeed(value) {
    const eclipse = this.state.lab?.eclipse;
    if (!eclipse) return;
    const speed = Number(value);
    eclipse.speed = [0.5, 1, 2, 4].includes(speed) ? speed : 1;
    this.eclipseLastTick = performance.now();
    this.render();
  }

  setEclipseImpact(impact) {
    const eclipse = this.state.lab?.eclipse;
    const impacts = eclipse ? ECLIPSE_SIMULATIONS[eclipse.type].impacts : null;
    if (!eclipse || !impacts?.[impact]) return;
    eclipse.impact = impact;
    this.render();
  }

  exitEclipse() {
    if (!this.state.lab?.eclipse) return;
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.state.lab.eclipse = null;
    this.focusExplorerObject('earth');
  }

  startEclipseTimer() {
    this.stopEclipseTimer();
    this.eclipseLastTick = performance.now();
    this.eclipseTimer = window.setInterval(() => {
      const eclipse = this.state.lab?.eclipse;
      if (!eclipse || !eclipse.playing) return;
      const now = performance.now();
      const elapsed = Math.min(250, now - this.eclipseLastTick);
      this.eclipseLastTick = now;
      eclipse.progress = Math.min(1, eclipse.progress + (elapsed / 100000) * eclipse.speed);
      const phaseIndex = this.getEclipsePhaseIndex(eclipse.type, eclipse.progress);
      const phaseChanged = phaseIndex !== eclipse.phaseIndex;
      eclipse.phaseIndex = phaseIndex;
      if (eclipse.progress >= 1) eclipse.playing = false;
      this.scene.setEclipseProgress(eclipse.type, eclipse.progress);
      if (phaseChanged || eclipse.progress >= 1) this.render();
      else this.ui.updateEclipseRuntime?.(this.snapshot());
    }, 80);
  }

  stopEclipseTimer() {
    if (this.eclipseTimer) window.clearInterval(this.eclipseTimer);
    this.eclipseTimer = null;
  }

  getEclipsePhaseIndex(type, progress) {
    const phases = ECLIPSE_SIMULATIONS[type]?.phases ?? [];
    const index = phases.findIndex((phase) => progress >= phase.from && progress < phase.to);
    return index < 0 ? Math.max(0, phases.length - 1) : index;
  }

  checkMission() {
    const lab = this.state.lab;
    const mission = LAB_MISSIONS.find((item) => item.id === lab?.missionId);
    if (!mission || this.storage.data.missionsCompleted.includes(mission.id)) return;
    const touched = new Set(lab.touched);
    const compared = new Set(lab.compare);
    let complete = false;
    if (mission.type === 'inspect') complete = mission.required.every((key) => touched.has(key));
    if (mission.type === 'compare') complete = mission.required.every((key) => compared.has(key));
    if (mission.type === 'compare-any') complete = compared.has('sun') && lab.compare.some((key) => OBJECTS[key].category === 'rocky' || OBJECTS[key].category === 'giant');
    if (complete) {
      this.storage.completeMission(mission.id);
      this.ui.notify('Mission complete. Discovery added to your Passport.');
      const next = LAB_MISSIONS.find((item) => !this.storage.data.missionsCompleted.includes(item.id));
      lab.missionId = next?.id ?? null;
      lab.promptVisible = Boolean(next);
    }
  }

  openChallenge() {
    this.stopEclipseTimer();
    this.scene.endEclipse?.();
    this.state.view = 'challenge-setup';
    this.state.overlay = null;
    this.state.inspectedKey = null;
    this.scene.setCollection(['earth', 'mars', 'jupiter', 'saturn']);
    this.state.activeKeys = ['earth', 'mars', 'jupiter', 'saturn'];
    this.audio.setMode('experience');
    this.render();
  }

  startChallengeFromForm() {
    const difficulty = document.querySelector('input[name="difficulty"]:checked')?.value || 'easy';
    const lineup = document.querySelector('input[name="lineup"]:checked')?.value || 'rocky';
    const timed = document.querySelector('#timer-setting')?.checked || false;
    const keys = lineup === 'rocky' ? ['mercury', 'venus', 'earth', 'mars'] : lineup === 'giant' ? ['jupiter', 'saturn', 'uranus', 'neptune'] : ['venus', 'earth', 'jupiter', 'neptune'];
    this.scene.setCollection(keys, { offsetX: 0.7 });
    this.state.activeKeys = keys;
    this.state.view = 'challenge';
    this.state.inspectedKey = null;
    this.challengeMachine.start({ difficulty, lineup, timed });
    this.maybeOnboard(() => this.render());
  }

  onChallengeChange(snapshot) {
    this.state.challenge = snapshot;
    if (snapshot.phase === 'question') {
      this.state.inspectedKey = null;
      this.scene.setFeedback(null, null);
      const spatialChoices = snapshot.question?.choices?.filter((choice) => OBJECTS[choice]) ?? [];
      if (spatialChoices.length === snapshot.question?.choices?.length) {
        this.scene.setCollection(spatialChoices, { offsetX: 0.7 });
        this.state.activeKeys = spatialChoices;
      } else {
        const lineup = snapshot.config.lineup;
        const lineupKeys = lineup === 'rocky' ? ['mercury', 'venus', 'earth', 'mars'] : lineup === 'giant' ? ['jupiter', 'saturn', 'uranus', 'neptune'] : ['venus', 'earth', 'jupiter', 'neptune'];
        this.scene.setCollection(lineupKeys, { offsetX: 0.7 });
        this.state.activeKeys = lineupKeys;
      }
      this.resetQuestionTimer();
    }
    if (snapshot.phase === 'complete') {
      this.finishChallenge(snapshot);
      return;
    }
    this.render();
  }

  answer(choice) {
    this.state.inspectedKey = OBJECTS[choice] ? choice : null;
    const correct = this.challengeMachine.answer(choice);
    if (correct === null) return;
    this.stopTimer();
    this.audio.playSfx(correct ? 'correct' : 'wrong');
    const question = this.state.challenge.question;
    const objectAnswer = OBJECTS[question.answer] ? question.answer : null;
    const objectChoice = OBJECTS[choice] ? choice : null;
    this.scene.setFeedback(correct ? objectAnswer : null, !correct ? objectChoice : null);
    this.render();
  }

  resetQuestionTimer() {
    this.stopTimer();
    if (!this.state.challenge?.config?.timed) {
      this.state.challengeTime = null;
      return;
    }
    this.state.challengeTime = 30;
    this.timer = window.setInterval(() => {
      this.state.challengeTime -= 1;
      if (this.state.challengeTime <= 0) {
        this.stopTimer();
        this.challengeMachine.finish();
      } else {
        this.render();
      }
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timer);
    this.timer = null;
    this.state.challengeTime = null;
  }

  finishChallenge(snapshot) {
    this.stopTimer();
    const accuracy = snapshot.attempts ? Math.round((snapshot.correctCount / snapshot.attempts) * 100) : 0;
    const perfect = snapshot.correctCount === snapshot.total && snapshot.attempts === snapshot.total;
    this.storage.recordChallenge({ score: snapshot.score, accuracy, streak: snapshot.bestStreak, perfect });
    this.state.result = {
      type: 'challenge',
      score: snapshot.score,
      accuracy,
      streak: snapshot.bestStreak,
      difficulty: snapshot.config.difficulty,
      message: accuracy >= 80 ? 'Excellent orbit. You connected facts across multiple worlds.' : accuracy >= 50 ? 'Good progress. A second run will reveal a new lineup.' : 'Every wrong answer is a useful measurement. Try another run.',
    };
    this.state.view = 'results';
    this.render();
  }

  maybeOnboard(after) {
    if (this.storage.data.onboardingSeen) {
      after();
      return;
    }
    this.pendingAfterOnboarding = after;
    this.state.onboardingIndex = 0;
    this.state.overlay = 'onboarding';
    this.render();
  }

  nextOnboarding() {
    this.state.onboardingIndex = Math.min(3, this.state.onboardingIndex + 1);
    this.render();
  }

  finishOnboarding() {
    this.storage.markOnboardingSeen();
    this.state.overlay = null;
    const after = this.pendingAfterOnboarding;
    this.pendingAfterOnboarding = null;
    after?.();
    this.render();
  }

  replayOnboarding() {
    this.state.overlay = 'onboarding';
    this.state.onboardingIndex = 0;
    this.pendingAfterOnboarding = () => {};
    this.render();
  }

  openOverlay(name) {
    this.state.overlay = name;
    this.render();
  }

  closeOverlay() {
    this.state.overlay = null;
    this.render();
  }

  restartMode() {
    this.state.overlay = null;
    if (this.state.view === 'tour') this.startTour(this.state.tour.routeId);
    else if (this.state.view === 'lab') this.startLab();
    else if (this.state.view === 'challenge') this.openChallenge();
  }

  handleEscape() {
    if (this.state.view === 'lab' && this.state.lab?.phase === 'eclipse') this.exitEclipse();
    else if (this.state.inspectedKey) this.closeInspection();
    else if (this.state.overlay) this.closeOverlay();
    else if (this.state.view !== 'menu') this.openOverlay('pause');
  }

  async toggleXR() {
    if (this.state.xrActive) {
      await this.xr.exit();
      return;
    }
    this.state.xrStatus = await this.xr.checkSupport();
    this.state.xrSupported = this.state.xrStatus.immersiveVR;
    this.state.overlay = 'xr-setup';
    this.render();
  }

  async launchXR(mode = 'current') {
    if (!this.state.xrStatus?.immersiveVR) return;
    this.state.overlay = null;
    if (mode === 'lab') this.startLab();
    if (mode === 'tour' && this.state.view !== 'tour') this.startTour('rocky');
    this.render();
    try {
      await this.xr.enter();
    } catch (error) {
      this.state.xrStatus = { ...this.state.xrStatus, immersiveVR: false, reason: error?.name || 'session-failed' };
      this.state.xrSupported = false;
      this.state.overlay = 'xr-setup';
      this.render();
      this.ui.notify('The headset declined the immersive session. Check browser permissions and try again.');
    }
  }

  handleXRAction(action) {
    if (action !== 'advance') return;
    if (this.state.view === 'tour' && this.state.tour) this.nextTourStep();
    else if (this.state.view === 'lab' && this.state.lab?.phase !== 'overview') this.returnToExplorer();
  }

  onXRChange(active) {
    this.state.xrActive = active;
    this.render();
  }

  onAudioStatus(status) {
    this.state.audioStatus = status;
    if (this.state.view === 'tour') {
      const tour = this.state.tour;
      const key = tour ? TOUR_ROUTES[tour.routeId].keys[tour.index] : null;
      if (tour && status.status === 'ended' && status.detail === CLIPS[key]) tour.pulseOpen = true;
      this.render();
    }
  }

  setMuted(soundEnabled) {
    const muted = !soundEnabled;
    this.storage.setSettings({ muted });
    this.audio.setSettings({ muted });
    this.render();
  }

  setVolume(value) {
    const volume = Number(value);
    this.storage.setSettings({ volume });
    this.audio.setSettings({ volume });
  }

  setMotion(value) {
    const reducedMotion = Boolean(value);
    this.storage.setSettings({ reducedMotion });
    this.render();
  }
}
