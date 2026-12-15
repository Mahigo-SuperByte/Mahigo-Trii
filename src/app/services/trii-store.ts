import { Injectable, computed, inject, signal } from '@angular/core';
import {
  decodeCarryTriiBinary,
  decodeTriiRigFile,
  encodeCarryTriiBinary,
  encodeTriiRigFile,
  generateMiiInstructionsText,
} from '../core/trii-binary';
import { idbDeleteMii, idbLoadAllMiis, idbSaveMii } from '../core/trii-idb';
import {
  exportAvatarFacePng,
  exportAvatarFullBodyPng,
} from '../core/trii-export';
import {
  InfiniteNameStyle,
  assignPlazaHouses,
  clampBoneRig,
  confessLove,
  createBabyMii,
  createHistoryState,
  createRandomTrii,
  createRandomVoice,
  dischargeBabyFromNicu,
  generateInfiniteCatchphrase,
  generateInfiniteName,
  getReactionGreeting,
  linkMiiFriends,
  marryMiis,
  pushHistory,
  redoHistory,
  removeFromPlazaRoster,
  undoHistory,
  upsertPlazaRoster,
} from '../core/trii-logic';
import {
  DEFAULT_NUSRAT,
  DEFAULT_RIG,
  DEFAULT_TANVIR,
  TRII_REGIONS,
} from '../core/trii-presets';
import {
  OstTrackId,
  TriiBoneKey,
  TriiBoneRig,
  TriiCategoryId,
  TriiCharacter,
  TriiExpression,
  TriiHistoryState,
  TriiReaction,
  TriiRegionCode,
  TriiVoiceSettings,
} from '../core/trii-types';
import { TriiAudio } from './trii-audio';
import { ControllerButtonId, TriiGamepad } from './trii-gamepad';

const FACE_ZOOM_CATEGORIES = new Set<TriiCategoryId>([
  'faceShape',
  'hair',
  'eyebrows',
  'eyes',
  'nose',
  'mouth',
  'ear',
  'facialHair',
  'glasses',
  'facePaint',
]);

const CATEGORY_ORDER: TriiCategoryId[] = [
  'faceShape',
  'hair',
  'eyebrows',
  'eyes',
  'nose',
  'mouth',
  'ear',
  'facialHair',
  'glasses',
  'facePaint',
  'body',
  'rigging',
  'favoriteColor',
  'profile',
];

const EXPRESSION_CYCLE: TriiExpression[] = [
  'auto',
  'happy',
  'anger',
  'sorrow',
  'surprised',
  'sleepy',
  'faceless',
  'laugh',
  'wink',
  'cool',
  'shy',
  'talking',
];

@Injectable({ providedIn: 'root' })
export class TriiStore {
  private readonly audio = inject(TriiAudio);
  private readonly gamepad = inject(TriiGamepad);

  private readonly historyState = signal<TriiHistoryState>(
    createHistoryState({ ...DEFAULT_NUSRAT })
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
  readonly isSpeaking = signal<boolean>(false);
  readonly speakingMouthOpen = signal<boolean>(false);

  readonly cursorLook = signal<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly eyeTrackingEnabled = signal<boolean>(true);
  readonly dragYaw = signal<number>(0);

  readonly soundEnabled = signal<boolean>(true);
  readonly ostTrack = signal<OstTrackId>('off');
  readonly ostVolume = signal<number>(0.28);

  readonly cursorEnabled = signal<boolean>(true);
  readonly cursorTrailsEnabled = signal<boolean>(true);

  readonly showSkeleton = signal<boolean>(false);
  readonly selectedBone = signal<TriiBoneKey | null>(null);
  readonly customRigs = signal<TriiBoneRig[]>([]);

  readonly plazaOpen = signal<boolean>(this.resolveInitialPlazaOpen());
  readonly showCreateChooser = signal<boolean>(false);
  readonly plazaPartyMode = signal<boolean>(false);
  readonly plazaHydrated = signal<boolean>(false);

  readonly utcTime = signal<string>(typeof window !== 'undefined' ? new Date().toUTCString().slice(17, 25) : '00:00:00');
  readonly plazaHour = signal<number>(typeof window !== 'undefined' ? new Date().getUTCHours() : 12);
  readonly forcedNightMode = signal<boolean | null>(null);
  readonly isNight = computed(() => {
    const f = this.forcedNightMode();
    if (f !== null) return f;
    const h = this.plazaHour();
    return h < 6 || h >= 20;
  });

  readonly boothOpen = signal<boolean>(false);
  readonly settingsOpen = signal<boolean>(false);
  readonly utilitiesOpen = signal<boolean>(false);
  readonly hospitalOpen = signal<boolean>(false);
  readonly houseModalResident = signal<TriiCharacter | null>(null);
  readonly statusBanner = signal<string | null>(null);

  // Empty on startup — hydrated from IndexedDB on client!
  readonly plazaRoster = signal<TriiCharacter[]>([]);

  private reactionTimer: ReturnType<typeof setTimeout> | null = null;
  private speechTimer: ReturnType<typeof setTimeout> | null = null;
  private talkInterval: ReturnType<typeof setInterval> | null = null;
  private talkStopTimer: ReturnType<typeof setTimeout> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private timeTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.gamepad.registerActionListener((btn) => this.handleGamepadAction(btn));
    if (typeof window !== 'undefined') {
      void this.hydrateFromIndexedDb();
      this.timeTimer = setInterval(() => {
        const now = new Date();
        this.utcTime.set(now.toUTCString().slice(17, 25));
        this.plazaHour.set(now.getUTCHours());
      }, 1000);
    }
  }

  private resolveInitialPlazaOpen(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') !== '1';
    } catch {
      return true;
    }
  }

  private async hydrateFromIndexedDb(): Promise<void> {
    const savedMiis = await idbLoadAllMiis();
    if (savedMiis.length > 0) {
      this.plazaRoster.set(savedMiis);
      this.historyState.set(createHistoryState({ ...savedMiis[0] }));
    }
    this.plazaHydrated.set(true);
  }

  openCreateChooser(): void {
    this.showCreateChooser.set(true);
    this.audio.playSelect(1.15);
  }

  closeCreateChooser(): void {
    this.showCreateChooser.set(false);
    this.audio.playSelect(0.95);
  }

  createStarterMii(choice: 'male' | 'female'): void {
    const base = choice === 'male' ? DEFAULT_TANVIR : DEFAULT_NUSRAT;
    const starter: TriiCharacter = {
      ...base,
      id: `trii-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
      voice: { ...base.voice },
      rig: { ...base.rig },
    };
    this.historyState.set(createHistoryState(starter));
    this.activeCategory.set('hair');
    this.expressionOverride.set('auto');
    this.dragYaw.set(0);
    this.showCreateChooser.set(false);
    this.plazaOpen.set(false);
    this.audio.playChime();
    this.triggerReaction('wave', getReactionGreeting(starter));
    this.speakCurrentGreeting();
  }

  selectCategory(category: TriiCategoryId): void {
    this.activeCategory.set(category);
    this.audio.playSelect(1.06);
    if (category === 'rigging') {
      this.showSkeleton.set(true);
      this.zoomMode.set('full');
    } else if (this.autoZoomEnabled()) {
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

  toggleSkeleton(): void {
    const next = !this.showSkeleton();
    this.showSkeleton.set(next);
    this.audio.playSelect(next ? 1.18 : 0.94);
  }

  toggleSound(): void {
    const next = !this.soundEnabled();
    this.soundEnabled.set(next);
    this.audio.setEnabled(next);
    if (next) {
      this.audio.playSelect(1.2);
    }
  }

  setOstTrack(track: OstTrackId): void {
    this.ostTrack.set(track);
    this.audio.setOstTrack(track);
    if (track !== 'off') {
      this.showBanner(`OST: ${track.replace('-', ' ')} — Claude Fable Style`);
    }
  }

  cycleOstTrack(): void {
    const order: OstTrackId[] = ['fable-breeze', 'plaza-waltz', 'studio-groove', 'off'];
    const idx = order.indexOf(this.ostTrack());
    const next = order[(idx + 1) % order.length];
    this.setOstTrack(next);
  }

  setOstVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.ostVolume.set(clamped);
    this.audio.setOstVolume(clamped);
  }

  toggleCursorEnabled(): void {
    this.cursorEnabled.update((v) => !v);
    this.audio.playSelect(1.05);
  }

  toggleCursorTrails(): void {
    this.cursorTrailsEnabled.update((v) => !v);
    this.audio.playSelect(1.05);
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
    if (withSound) {
      this.audio.playSelect(1.02);
    }
  }

  patchVoice(patch: Partial<TriiVoiceSettings>): void {
    const cur = this.character();
    this.patchCharacter(
      {
        voice: {
          ...cur.voice,
          ...patch,
        },
      },
      false
    );
    this.audio.playTick();
  }

  selectBone(bone: TriiBoneKey | null): void {
    this.selectedBone.set(bone);
  }

  patchRig(patch: Partial<TriiBoneRig>, withSound = false): void {
    const cur = this.character();
    const merged = clampBoneRig({ ...cur.rig, ...patch });
    this.patchCharacter({ rig: merged }, withSound);
    if (!withSound) {
      this.audio.playTick();
    }
  }

  previewRig(patch: Partial<TriiBoneRig>): void {
    const cur = this.character();
    const merged = clampBoneRig({ ...cur.rig, ...patch });
    this.historyState.update((h) => ({
      ...h,
      present: { ...h.present, rig: merged },
    }));
  }

  commitRigFromSnapshot(before: TriiCharacter): void {
    const after = this.character();
    if (JSON.stringify(before.rig) === JSON.stringify(after.rig)) {
      return;
    }
    this.historyState.update((h) => ({
      past: [...h.past.slice(-39), before],
      present: after,
      future: [],
    }));
    this.audio.playTick();
  }

  applyRigPreset(rig: TriiBoneRig): void {
    this.patchCharacter({ rig: clampBoneRig(rig) }, true);
    this.showBanner(`Applied pose "${rig.name}"`);
  }

  saveCustomRig(): void {
    const currentRig = clampBoneRig(this.character().rig);
    const label = currentRig.name || `Pose ${this.customRigs().length + 1}`;
    const saved: TriiBoneRig = { ...currentRig, name: label };
    this.customRigs.update((list) => [saved, ...list.filter((r) => r.name !== saved.name)]);
    this.audio.playChime();
    this.showBanner(`Saved pose "${saved.name}" to library`);
  }

  resetRig(): void {
    this.applyRigPreset({ ...DEFAULT_RIG });
  }

  updateSlider(field: keyof TriiCharacter, value: number): void {
    const next: TriiCharacter = {
      ...this.character(),
      [field]: value,
    };
    this.historyState.update((h) => pushHistory(h, next));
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

  generateNewName(style: InfiniteNameStyle = 'all'): void {
    const name = generateInfiniteName(
      Date.now() ^ Math.floor(Math.random() * 0xffffff),
      style
    );
    this.patchCharacter({ name });
    this.speakText(name);
  }

  private startTalkLipSync(totalDurationMs: number, stepMs: number): void {
    if (this.talkInterval) clearInterval(this.talkInterval);
    if (this.talkStopTimer) clearTimeout(this.talkStopTimer);
    if (totalDurationMs <= 0) {
      this.isSpeaking.set(false);
      this.speakingMouthOpen.set(false);
      return;
    }

    this.isSpeaking.set(true);
    this.speakingMouthOpen.set(true);

    const halfStep = Math.max(65, Math.round(stepMs * 0.52));
    this.talkInterval = setInterval(() => {
      this.speakingMouthOpen.update((v) => !v);
    }, halfStep);

    this.talkStopTimer = setTimeout(() => {
      if (this.talkInterval) {
        clearInterval(this.talkInterval);
        this.talkInterval = null;
      }
      this.isSpeaking.set(false);
      this.speakingMouthOpen.set(false);
    }, totalDurationMs);
  }

  speakText(
    text: string,
    voiceOverride?: TriiVoiceSettings,
    animateStageMouth = true
  ): { syllableCount: number; stepMs: number; totalDurationMs: number } {
    const char = this.character();
    const timing = this.audio.speakText(text || char.name, voiceOverride ?? char.voice);
    if (animateStageMouth) {
      this.startTalkLipSync(timing.totalDurationMs, timing.stepMs);
    }
    return timing;
  }

  speakCurrentGreeting(): void {
    const char = this.character();
    const line = getReactionGreeting(char);
    this.triggerReaction('wave', line);
    this.speakText(line, char.voice, true);
  }

  undo(): void {
    if (!this.canUndo()) return;
    this.historyState.update((h) => undoHistory(h));
    this.audio.playSelect(0.85);
  }

  redo(): void {
    if (!this.canRedo()) return;
    this.historyState.update((h) => redoHistory(h));
    this.audio.playSelect(1.18);
  }

  randomize(): void {
    const next = createRandomTrii(Date.now() + Math.floor(Math.random() * 10000));
    this.historyState.update((h) => pushHistory(h, next));
    this.audio.playChime();
    this.triggerReaction('jump', `Ta-da! Meet ${next.name}!`);
    this.speakText(`Meet ${next.name}!`, next.voice, true);
  }

  resetToNusrat(): void {
    const next = { ...DEFAULT_NUSRAT, voice: { ...DEFAULT_NUSRAT.voice }, rig: { ...DEFAULT_NUSRAT.rig } };
    this.historyState.update((h) => pushHistory(h, next));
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
      if (reaction === 'poke' && !customLine) {
        this.speakText(line, this.character().voice, true);
      }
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
    void idbSaveMii(current);
    this.audio.playChime();
    this.showBanner(`Saved "${current.name}" to IndexedDB Trii Plaza`);
  }

  saveAsNewToPlaza(): void {
    const current: TriiCharacter = {
      ...this.character(),
      id: `trii-${Date.now().toString(36)}`,
    };
    this.historyState.update((h) => pushHistory(h, current));
    const updated = upsertPlazaRoster(this.plazaRoster(), current);
    this.plazaRoster.set(updated);
    void idbSaveMii(current);
    this.audio.playChime();
    this.showBanner(`Added "${current.name}" to Trii Plaza`);
  }

  spawnVisitorToPlaza(): void {
    const seed = Date.now() ^ Math.floor(Math.random() * 0xffffff);
    const visitor = createRandomTrii(seed);
    // Thoroughly randomize voice details and infinite country catchphrase for each visitor
    visitor.voice = createRandomVoice(visitor.gender);
    visitor.catchphrase = generateInfiniteCatchphrase(
      visitor.regionCode,
      seed ^ 0xa5a5a5a5,
      visitor.name
    );
    const withHouses = assignPlazaHouses([...this.plazaRoster(), visitor]);
    this.plazaRoster.set(withHouses);
    void idbSaveMii(visitor);
    this.audio.playChime();
    this.showBanner(`${visitor.name} arrived in Trii Plaza!`);
  }

  loadFromPlaza(char: TriiCharacter): void {
    const copy = { ...char, voice: { ...char.voice }, rig: { ...char.rig } };
    this.historyState.update((h) => pushHistory(h, copy));
    this.plazaOpen.set(false);
    this.showCreateChooser.set(false);
    this.audio.playChime();
    const greeting = getReactionGreeting(copy);
    this.triggerReaction('wave', greeting);
    this.speakText(greeting, copy.voice, true);
  }

  makePlazaFriends(idA: string, idB: string): boolean {
    const { roster, newlyFriended } = linkMiiFriends(this.plazaRoster(), idA, idB);
    this.plazaRoster.set(roster);
    const a = roster.find((m) => m.id === idA);
    const b = roster.find((m) => m.id === idB);
    if (a) void idbSaveMii(a);
    if (b) void idbSaveMii(b);

    const cur = this.character();
    const updatedActive = roster.find((m) => m.id === cur.id);
    if (updatedActive) {
      this.historyState.update((h) => ({ ...h, present: { ...updatedActive } }));
    }

    this.audio.playChime();
    if (a && b) {
      this.showBanner(
        newlyFriended
          ? `${a.name} & ${b.name} are now Friends!`
          : `${a.name} & ${b.name} hung out together!`
      );
    }
    return newlyFriended;
  }

  deleteFromPlaza(id: string): void {
    const updated = removeFromPlazaRoster(this.plazaRoster(), id);
    this.plazaRoster.set(updated);
    void idbDeleteMii(id);
    this.audio.playSelect(0.8);
  }

  openPlaza(): void {
    this.plazaOpen.set(true);
    this.audio.playSelect(1.12);
  }

  closePlaza(): void {
    this.plazaOpen.set(false);
    this.showCreateChooser.set(false);
    this.plazaPartyMode.set(false);
    this.audio.playSelect(0.95);
  }

  togglePlazaParty(): void {
    const next = !this.plazaPartyMode();
    this.plazaPartyMode.set(next);
    if (next) this.audio.playChime();
  }

  openBooth(): void {
    this.boothOpen.set(true);
    this.audio.playSelect(1.15);
  }

  closeBooth(): void {
    this.boothOpen.set(false);
    this.audio.playSelect(0.95);
  }

  openSettings(): void {
    this.settingsOpen.set(true);
    this.audio.playSelect(1.1);
  }

  closeSettings(): void {
    this.settingsOpen.set(false);
    this.audio.playSelect(0.95);
  }

  downloadCarryTriiBinary(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const char = this.character();
    const bytes = encodeCarryTriiBinary(char);
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (char.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${safeName}.cti`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    this.audio.playChime();
    this.showBanner(`Downloaded CarryTrii (.cti) for ${char.name}`);
  }

  async importCarryTriiFile(file: File): Promise<boolean> {
    try {
      const buf = await file.arrayBuffer();
      const res = decodeCarryTriiBinary(buf);
      if (!res.ok) {
        this.showBanner(res.error);
        return false;
      }
      this.historyState.update((h) => pushHistory(h, res.character));
      const updated = upsertPlazaRoster(this.plazaRoster(), res.character);
      this.plazaRoster.set(updated);
      void idbSaveMii(res.character);
      this.audio.playChime();
      this.triggerReaction('jump', `Imported ${res.character.name} (CRC ${res.checksumHex})`);
      this.showBanner(`Loaded ${res.character.name} from .cti (CRC ${res.checksumHex})`);
      return true;
    } catch {
      this.showBanner('Unable to read .cti CarryTrii file.');
      return false;
    }
  }

  downloadRigFile(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const char = this.character();
    const text = encodeTriiRigFile(char.rig, char.creator || 'GeminiiTrii');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safePose = (char.rig.name || 'pose').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${safePose}.rig`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    this.audio.playChime();
    this.showBanner(`Exported ${safePose}.rig`);
  }

  async importRigFile(file: File): Promise<boolean> {
    try {
      const text = await file.text();
      const res = decodeTriiRigFile(text);
      if (!res.ok) {
        this.showBanner(res.error);
        return false;
      }
      this.applyRigPreset(res.rig);
      this.showSkeleton.set(true);
      this.activeCategory.set('rigging');
      this.audio.playChime();
      this.showBanner(`Imported pose "${res.rig.name}" (.rig)`);
      return true;
    } catch {
      this.showBanner('Unable to parse .rig file.');
      return false;
    }
  }

  downloadMiiInstructions(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const text = generateMiiInstructionsText(this.character());
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'geminii-trii-instructions.txt';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    this.audio.playChime();
    this.showBanner('Downloaded Geminii Trii Instructions (.txt)');
  }

  openUtilities(): void {
    this.utilitiesOpen.set(true);
    this.audio.playSelect();
  }

  closeUtilities(): void {
    this.utilitiesOpen.set(false);
  }

  openHospital(): void {
    this.hospitalOpen.set(true);
    this.audio.playChime();
  }

  closeHospital(): void {
    this.hospitalOpen.set(false);
  }

  openHouse(resident: TriiCharacter): void {
    this.houseModalResident.set(resident);
    this.audio.playSelect();
  }

  closeHouse(): void {
    this.houseModalResident.set(null);
  }

  toggleNightMode(): void {
    const next = !this.isNight();
    this.forcedNightMode.set(next);
    this.audio.playSelect(0.9);
    this.showBanner(next ? 'Night Mode: All Miis go home to sleep under the moon! 🌙' : 'Day Mode: Sun is shining in Trii Plaza! ☀️');
  }

  playBabyCryAudio(): void {
    if (this.soundEnabled()) {
      this.audio.playBabyCry();
    }
  }

  playChimeAudio(): void {
    if (this.soundEnabled()) {
      this.audio.playChime();
    }
  }

  async eraseAllSaveData(): Promise<void> {
    if (typeof window === 'undefined') return;
    const ok = window.confirm('Are you sure you want to erase all Mii save data from IndexedDB? This cannot be undone.');
    if (!ok) return;

    try {
      const all = await idbLoadAllMiis();
      for (const m of all) {
        await idbDeleteMii(m.id);
      }
      this.plazaRoster.set([]);
      this.historyState.set(createHistoryState({ ...DEFAULT_NUSRAT }));
      this.audio.playChime();
      this.showBanner('All Mii save data erased successfully.');
      this.closeSettings();
    } catch {
      this.showBanner('Failed to erase save data.');
    }
  }

  async downloadFullBodyPng(): Promise<void> {
    this.audio.playShutter();
    const ok = await exportAvatarFullBodyPng(this.character());
    if (ok) this.showBanner(`Downloaded full-body PNG for "${this.character().name}"!`);
  }

  async downloadFacePng(): Promise<void> {
    this.audio.playShutter();
    const ok = await exportAvatarFacePng(this.character());
    if (ok) this.showBanner(`Downloaded face portrait PNG for "${this.character().name}"!`);
  }

  async speakAndDownloadCurrentVoice(): Promise<void> {
    const char = this.character();
    const line = getReactionGreeting(char);
    this.triggerReaction('wave', line);
    const safeName = (char.name || 'mii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await this.audio.speakAndDownloadWav(line, char.voice, `${safeName}-voice.wav`);
    this.showBanner(`Spoke & downloaded "${char.name}" voice audio (.wav)!`);
  }

  triggerLoveConfession(fromId: string, toId: string): boolean {
    const { roster, success, message } = confessLove(this.plazaRoster(), fromId, toId);
    if (success) {
      this.plazaRoster.set(roster);
      const a = roster.find((m) => m.id === fromId);
      const b = roster.find((m) => m.id === toId);
      if (a) void idbSaveMii(a);
      if (b) void idbSaveMii(b);
      this.audio.playChime();
      this.showBanner(message);
      return true;
    }
    this.showBanner(message);
    return false;
  }

  triggerMarriage(idA: string, idB: string): boolean {
    const { roster, success, message } = marryMiis(this.plazaRoster(), idA, idB);
    if (success) {
      const housed = assignPlazaHouses(roster);
      this.plazaRoster.set(housed);
      const a = housed.find((m) => m.id === idA);
      const b = housed.find((m) => m.id === idB);
      if (a) void idbSaveMii(a);
      if (b) void idbSaveMii(b);
      this.audio.playChime();
      this.showBanner(message);
      return true;
    }
    this.showBanner(message);
    return false;
  }

  birthBabyInNicu(parentAId: string, parentBId: string, customName?: string): TriiCharacter | null {
    const roster = this.plazaRoster();
    const a = roster.find((m) => m.id === parentAId);
    const b = roster.find((m) => m.id === parentBId);
    if (!a || !b) return null;

    const baby = createBabyMii(a, b, customName);
    const updatedRoster = assignPlazaHouses([...roster, baby]);
    this.plazaRoster.set(updatedRoster);
    void idbSaveMii(baby);
    this.audio.playChime();
    this.showBanner(`Congratulations! Baby ${baby.name} was born in Plaza Hospital NICU! 🍼👶`);
    return baby;
  }

  dischargeBaby(babyId: string): void {
    const updated = dischargeBabyFromNicu(this.plazaRoster(), babyId);
    this.plazaRoster.set(updated);
    const baby = updated.find((m) => m.id === babyId);
    if (baby) void idbSaveMii(baby);
    this.audio.playChime();
    this.showBanner(`${baby?.name || 'Baby'} is healthy & discharged home from NICU! 🏡`);
  }

  private handleGamepadAction(btn: ControllerButtonId): void {
    const idx = CATEGORY_ORDER.indexOf(this.activeCategory());
    switch (btn) {
      case 'down':
        this.selectCategory(CATEGORY_ORDER[(idx + 1) % CATEGORY_ORDER.length]);
        break;
      case 'up':
        this.selectCategory(
          CATEGORY_ORDER[(idx - 1 + CATEGORY_ORDER.length) % CATEGORY_ORDER.length]
        );
        break;
      case 'left':
        this.setDragYaw(this.dragYaw() - 8);
        break;
      case 'right':
        this.setDragYaw(this.dragYaw() + 8);
        break;
      case 'a':
        this.speakCurrentGreeting();
        break;
      case 'b':
        if (this.boothOpen()) this.closeBooth();
        else if (this.settingsOpen()) this.closeSettings();
        else if (this.plazaOpen()) this.closePlaza();
        else this.undo();
        break;
      case 'x':
        this.randomize();
        break;
      case 'y':
        if (this.plazaOpen()) this.closePlaza();
        else this.openPlaza();
        break;
      case 'l': {
        const ei = EXPRESSION_CYCLE.indexOf(this.expressionOverride());
        this.setExpression(
          EXPRESSION_CYCLE[(ei - 1 + EXPRESSION_CYCLE.length) % EXPRESSION_CYCLE.length]
        );
        break;
      }
      case 'r': {
        const ei = EXPRESSION_CYCLE.indexOf(this.expressionOverride());
        this.setExpression(EXPRESSION_CYCLE[(ei + 1) % EXPRESSION_CYCLE.length]);
        break;
      }
      case 'plus':
        this.saveToPlaza();
        break;
    }
  }

  public showBanner(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.statusBanner.set(message);
    this.toastTimer = setTimeout(() => {
      this.statusBanner.set(null);
    }, 2800);
  }
}
