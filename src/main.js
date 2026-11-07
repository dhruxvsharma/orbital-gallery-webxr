import './styles.css';
import { AppController } from './app.js';
import { GalleryAudio } from './audio.js';
import { ChallengeSession } from './quiz.js';
import { MuseumScene } from './scene.js';
import { GalleryStorage } from './storage.js';
import { MuseumUI } from './ui.js';
import { WebXRBridge } from './xr.js';

const canvas = document.querySelector('#experience');
const storage = new GalleryStorage();
const audio = new GalleryAudio(storage.data.settings);
let app;

const ui = new MuseumUI({
  onAction: (action, payload) => app?.action(action, payload),
  onFocus: (key) => {
    if (!app) return;
    app.scene.focusObject(key);
    app.state.focusedKey = key;
  },
});

const scene = new MuseumScene(canvas, {
  onSelect: (key) => app?.selectObject(key),
  onFocus: (key) => {
    if (!app) return;
    app.state.focusedKey = key;
  },
  onHover: (key, position) => ui.showHover(key, position),
  onInspect: (key) => app?.onInspect(key),
  onInspectClose: () => app?.onInspectionClose(),
  onGrab: () => audio.playSfx('grab'),
});

const challenge = new ChallengeSession((snapshot) => app?.onChallengeChange(snapshot));
const xr = new WebXRBridge(scene, document.body, (active) => app?.onXRChange(active), (action) => app?.handleXRAction(action));

app = new AppController({ scene, ui, audio, storage, challenge, xr });
audio.onStatus = (status) => app?.onAudioStatus(status);

app.boot().catch((error) => {
  console.error(error);
  ui.notify('The gallery could not finish loading. Refresh to try again.');
});
