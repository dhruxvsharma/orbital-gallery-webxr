import { ACHIEVEMENTS, OBJECT_KEYS } from './data.js';

const STORAGE_KEY = 'orbital-gallery-v2';

const defaults = () => ({
  version: 2,
  settings: { muted: false, volume: 0.72, reducedMotion: false },
  onboardingSeen: false,
  inspected: [],
  routesCompleted: [],
  missionsCompleted: [],
  challenge: { bestScore: 0, bestAccuracy: 0, bestStreak: 0, runs: 0 },
  sessionsCompleted: 0,
  achievements: [],
});

export class GalleryStorage {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return { ...defaults(), ...saved, settings: { ...defaults().settings, ...saved?.settings }, challenge: { ...defaults().challenge, ...saved?.challenge } };
    } catch {
      return defaults();
    }
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  snapshot() {
    return structuredClone(this.data);
  }

  setSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.save();
  }

  markOnboardingSeen() {
    this.data.onboardingSeen = true;
    this.save();
  }

  inspect(key) {
    if (!this.data.inspected.includes(key)) this.data.inspected.push(key);
    this.refreshAchievements();
    this.save();
  }

  completeRoute(routeId) {
    if (!this.data.routesCompleted.includes(routeId)) this.data.routesCompleted.push(routeId);
    this.data.sessionsCompleted += 1;
    this.refreshAchievements();
    this.save();
  }

  completeMission(missionId) {
    if (!this.data.missionsCompleted.includes(missionId)) this.data.missionsCompleted.push(missionId);
    this.refreshAchievements();
    this.save();
  }

  recordChallenge({ score, accuracy, streak, perfect }) {
    const challenge = this.data.challenge;
    challenge.bestScore = Math.max(challenge.bestScore, score);
    challenge.bestAccuracy = Math.max(challenge.bestAccuracy, accuracy);
    challenge.bestStreak = Math.max(challenge.bestStreak, streak);
    challenge.runs += 1;
    this.data.sessionsCompleted += 1;
    if (perfect) this.unlock('perfect-run');
    this.refreshAchievements();
    this.save();
  }

  unlock(id) {
    if (!this.data.achievements.includes(id)) this.data.achievements.push(id);
  }

  refreshAchievements() {
    const seen = new Set(this.data.inspected);
    if (this.data.routesCompleted.length || seen.size) this.unlock('first-orbit');
    if (['mercury', 'venus', 'earth', 'mars'].every((key) => seen.has(key))) this.unlock('rock-collector');
    if (['jupiter', 'saturn', 'uranus', 'neptune'].every((key) => seen.has(key))) this.unlock('giant-steps');
    if (this.data.missionsCompleted.includes('earth-moon')) this.unlock('earth-system');
    if (this.data.missionsCompleted.includes('scale-energy')) this.unlock('scale-seeker');
    if (this.data.missionsCompleted.includes('ring-systems')) this.unlock('ring-specialist');
    if (OBJECT_KEYS.every((key) => seen.has(key))) this.unlock('deep-explorer');
    if (this.data.sessionsCompleted >= 3) this.unlock('return-visitor');
    this.data.achievements = this.data.achievements.filter((id) => ACHIEVEMENTS.some((achievement) => achievement.id === id));
  }
}
