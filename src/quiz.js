import { QUESTION_BANK } from './data.js';

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

export class ChallengeSession {
  constructor(onChange) {
    this.onChange = onChange;
    this.phase = 'idle';
  }

  start(config) {
    this.config = config;
    const allowed = QUESTION_BANK.filter((question) => {
      const difficultyMatches = config.difficulty === question.difficulty;
      const lineupMatches = question.lineup === config.lineup || question.lineup === 'bonus' || config.lineup === 'mixed';
      return difficultyMatches && lineupMatches;
    });
    const fallback = QUESTION_BANK.filter((question) => question.difficulty === config.difficulty);
    this.questions = shuffle(allowed.length >= 5 ? allowed : fallback).slice(0, 5);
    this.index = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correctCount = 0;
    this.attempts = 0;
    this.selected = null;
    this.phase = 'question';
    this.emit();
  }

  get question() {
    return this.questions?.[this.index] ?? null;
  }

  snapshot() {
    return {
      phase: this.phase,
      config: this.config,
      questions: this.questions ?? [],
      question: this.question,
      index: this.index ?? 0,
      total: this.questions?.length ?? 0,
      score: this.score ?? 0,
      streak: this.streak ?? 0,
      bestStreak: this.bestStreak ?? 0,
      correctCount: this.correctCount ?? 0,
      attempts: this.attempts ?? 0,
      selected: this.selected,
    };
  }

  emit() {
    this.onChange?.(this.snapshot());
  }

  answer(choice) {
    if (this.phase !== 'question' || !this.question) return null;
    this.selected = choice;
    this.attempts += 1;
    const correct = choice === this.question.answer;
    this.phase = correct ? 'correct' : 'incorrect';
    if (correct) {
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.score += 100 + Math.max(0, this.streak - 1) * 25;
    } else {
      this.streak = 0;
    }
    this.emit();
    return correct;
  }

  retry() {
    if (this.phase !== 'incorrect') return;
    this.phase = 'question';
    this.selected = null;
    this.emit();
  }

  next() {
    if (this.phase !== 'correct') return;
    if (this.index >= this.questions.length - 1) {
      this.phase = 'complete';
    } else {
      this.index += 1;
      this.selected = null;
      this.phase = 'question';
    }
    this.emit();
  }

  finish() {
    this.phase = 'complete';
    this.emit();
  }
}
