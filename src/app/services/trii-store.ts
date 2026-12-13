import { Injectable, computed, inject, signal } from '@angular/core';
import {
  createHistoryState,
  createRandomTrii,
  deserializeTrii,
  getReactionGreeting,
  pushHistory,
  redoHistory,
  removeFromPlazaRoster,
  undoHistory,
  upsertPlazaRoster,
} from '../core/trii-logic';
import { DEFAULT_NUSRAT, STARTER_PLAZA_TRIIS, TRII_REGIONS } from '../core/trii-presets';
import {
  TriiCategoryId,
  TriiCharacter,
  TriiExpression,
  TriiHistoryState,
  TriiReaction,
  TriiRegionCode,
} from '../core/trii-types';
import { TriiAudio } from './trii-audio';

const STORAGE_ROSTER_KEY = 'geminii_trii_plaza_v1';
const STORAGE_ACTIVE_KEY = 'geminii_trii_active_v1';

const FACE_ZOOM_CATEGORIES = new Set<TriiCategoryId>([
  'faceShape',
  'hair',
  'eyebrows',
  'eyes',
  'nose',
  'mouth',
  'facialHair',
  'glasses',
]);

@Injectable({ providedIn: 'root' })
export class TriiStore {
  private readonly audio = inject(TriiAudio);

  private readonly historyState = signal<TriiHistoryState>(
    createHistoryState(this.loadInitialCharacter())
  );

  readonly character = computed(() => this.historyState().present);
  readonly canUndo = computed(() => this.historyState().past.length > 0);
  readonly canRedo = computed(() => this.historyState().future.length > 0);

  readonly activeCategory = signal<TriiCategoryId>('hair');
  readonly zoomMode = signal<'full' | 'portrait'>('full');
  readonly autoZoomEnabled = signal<boolean>(false);

  readonly activeReaction = signal<TriiReaction | null>(null);
  readonly expressionOverride = signal<TriiExpression>('auto');
  readonly speechBubble = signal<string | null>(null);

  readonly cursorLook = signal<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly eyeTrackingEnabled = signal<boolean>(true);
  readonly dragYaw = signal<number>(0);

  readonly soundEnabled = signal<boolean>(true);
  readonly plazaOpen = signal<boolean>(false);
  readonly plazaPartyMode = signal<boolean>(false);
  readonly statusBanner = signal<string | null>(null);

  readonly plazaRoster = signal<TriiCharacter[]>(this.loadInitialRoster());

  private reactionTimer: ReturnType<typeof setTimeout> | null = null;
  private speechTimer: ReturnType<typeof setTimeout> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  private loadInitialCharacter(): TriiCharacter {
    if (typeof window === 'undefined') return { ...DEFAULT_NUSRAT };
    try {
      const saved = window.localStorage.getItem(STORAGE_ACTIVE_KEY);
      if (saved) {
        const parsed = deserializeTrii(saved);
        if (parsed) return parsed;
      }
    } catch {
      // ignore storage failures
    }
    return { ...DEFAULT_NUSRAT };
  }

  private loadInitialRoster(): TriiCharacter[] {
    if (typeof window === 'undefined') return [...STARTER_PLAZA_TRIIS];
    try {
      const raw = window.localStorage.getItem(STORAGE_ROSTER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed
            .map((item) => deserializeTrii(JSON.stringify(item)))
            .filter((item): item is TriiCharacter => item !== null);
          if (valid.length > 0) return valid;
        }
      }
    } catch {
      // ignore storage failures
    }
    return [...STARTER_PLAZA_TRIIS];
  }

  private persistActive(char: TriiCharacter): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(char));
    } catch {
      // ignore
    }
  }

  private persistRoster(roster: TriiCharacter[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_ROSTER_KEY, JSON.stringify(roster));
    } catch {
      // ignore
    }
  }

  selectCategory(category: TriiCategoryId): void {
    this.activeCategory.set(category);
    this.audio.playSelect(1.06);
    if (this.autoZoomEnabled()) {
      this.zoomMode.set(FACE_ZOOM_CATEGORIES.has(category) ? 'portrait' : 'full');
    }
  }

  toggleZoom(): void {
    const next = this.zoomMode() === 'full' ? 'portrait' : 'full';
    this.zoomMode.set(next);
    this.audio.playSelect(next === 'portrait' ? 1.15 : 0.92);
  }

  toggleEyeTracking(): void {
    const next = !this.eyeTrackingEnabled();
    this.eyeTrackingEnabled.set(next);
    if (!next) {
      this.cursorLook.set({ x: 0, y: 0 });
    }
    this.audio.playSelect(next ? 1.1 : 0.9);
  }

  toggleSound(): void {
    const next = !this.soundEnabled();
    this.soundEnabled.set(next);
    this.audio.setEnabled(next);
    if (next) {
      this.audio.playSelect(1.2);
    }
  }

  setCursorLook(x: number, y: number): void {
    if (!this.eyeTrackingEnabled()) return;
    this.cursorLook.set({ x, y });
  }

  setDragYaw(yaw: number): void {
    this.dragYaw.set(Math.max(-34, Math.min(34, yaw)));
  }

  patchCharacter(patch: Partial<TriiCharacter>, withSound = true): void {
    const next: TriiCharacter = {
      ...this.character(),
      ...patch,
    };
    this.historyState.update((h) => pushHistory(h, next));
    this.persistActive(next);
    if (withSound) {
      this.audio.playSelect(1.02);
    }
  }

  updateSlider(field: keyof TriiCharacter, value: number): void {
    const next: TriiCharacter = {
      ...this.character(),
      [field]: value,
    };
    this.historyState.update((h) => pushHistory(h, next));
    this.persistActive(next);
    this.audio.playTick();
  }

  setRegion(regionCode: TriiRegionCode): void {
    const info = TRII_REGIONS[regionCode];
    const current = this.character();
    const prevRegion = TRII_REGIONS[current.regionCode];
    const isDefaultGreeting =
      !current.catchphrase || current.catchphrase === prevRegion?.greeting;
    this.patchCharacter({
      regionCode,
      catchphrase: isDefaultGreeting ? info.greeting : current.catchphrase,
    });
  }

  undo(): void {
    if (!this.canUndo()) return;
    this.historyState.update((h) => undoHistory(h));
    this.persistActive(this.character());
    this.audio.playSelect(0.85);
  }

  redo(): void {
    if (!this.canRedo()) return;
    this.historyState.update((h) => redoHistory(h));
    this.persistActive(this.character());
    this.audio.playSelect(1.18);
  }

  randomize(): void {
    const next = createRandomTrii(Date.now() + Math.floor(Math.random() * 10000));
    this.historyState.update((h) => pushHistory(h, next));
    this.persistActive(next);
    this.audio.playChime();
    this.triggerReaction('jump', `Ta-da! Meet ${next.name}!`);
  }

  resetToNusrat(): void {
    const next = { ...DEFAULT_NUSRAT };
    this.historyState.update((h) => pushHistory(h, next));
    this.persistActive(next);
    this.expressionOverride.set('auto');
    this.dragYaw.set(0);
    this.audio.playChime();
    this.triggerReaction('wave', DEFAULT_NUSRAT.catchphrase);
  }

  triggerReaction(reaction: TriiReaction, customLine?: string): void {
    if (this.reactionTimer) clearTimeout(this.reactionTimer);
    if (this.speechTimer) clearTimeout(this.speechTimer);

    const toggleSameDance =
      reaction === 'dance' && this.activeReaction() === 'dance' && !customLine;
    if (toggleSameDance) {
      this.activeReaction.set(null);
      return;
    }

    this.activeReaction.set(reaction);

    if (reaction === 'jump') this.audio.playBoing();
    else if (reaction === 'poke') this.audio.playPop();
    else if (reaction === 'wave' || reaction === 'wink') this.audio.playChime();
    else this.audio.playSelect(1.15);

    if (customLine || reaction === 'wave' || reaction === 'poke') {
      const line = customLine ?? getReactionGreeting(this.character());
      this.speechBubble.set(line);
      this.speechTimer = setTimeout(() => {
        this.speechBubble.set(null);
      }, 3200);
    }

    if (reaction !== 'dance') {
      const duration = reaction === 'spin' ? 900 : reaction === 'wave' ? 1800 : 850;
      this.reactionTimer = setTimeout(() => {
        if (this.activeReaction() === reaction) {
          this.activeReaction.set(null);
        }
      }, duration);
    }
  }

  setExpression(exp: TriiExpression): void {
    this.expressionOverride.set(exp);
    this.audio.playSelect(1.1);
  }

  saveToPlaza(): void {
    const current = { ...this.character() };
    const updated = upsertPlazaRoster(this.plazaRoster(), current);
    this.plazaRoster.set(updated);
    this.persistRoster(updated);
    this.audio.playChime();
    this.showBanner(`Saved "${current.name}" to Trii Plaza`);
  }

  saveAsNewToPlaza(): void {
    const current: TriiCharacter = {
      ...this.character(),
      id: `trii-${Date.now().toString(36)}`,
    };
    this.historyState.update((h) => pushHistory(h, current));
    this.persistActive(current);
    const updated = upsertPlazaRoster(this.plazaRoster(), current);
    this.plazaRoster.set(updated);
    this.persistRoster(updated);
    this.audio.playChime();
    this.showBanner(`Added "${current.name}" as a new Trii`);
  }

  loadFromPlaza(char: TriiCharacter): void {
    const copy = { ...char };
    this.historyState.update((h) => pushHistory(h, copy));
    this.persistActive(copy);
    this.plazaOpen.set(false);
    this.audio.playChime();
    this.triggerReaction('wave', getReactionGreeting(copy));
  }

  deleteFromPlaza(id: string): void {
    const updated = removeFromPlazaRoster(this.plazaRoster(), id);
    this.plazaRoster.set(updated);
    this.persistRoster(updated);
    this.audio.playSelect(0.8);
  }

  openPlaza(): void {
    this.plazaOpen.set(true);
    this.audio.playSelect(1.12);
  }

  closePlaza(): void {
    this.plazaOpen.set(false);
    this.plazaPartyMode.set(false);
    this.audio.playSelect(0.95);
  }

  togglePlazaParty(): void {
    const next = !this.plazaPartyMode();
    this.plazaPartyMode.set(next);
    if (next) this.audio.playChime();
  }

  private showBanner(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.statusBanner.set(message);
    this.toastTimer = setTimeout(() => {
      this.statusBanner.set(null);
    }, 2600);
  }
}
