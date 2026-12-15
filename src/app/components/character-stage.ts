import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { encodeCarryTriiBinary } from '../core/trii-binary';
import {
  applyBoneDragDelta,
  getFavoriteColorSwatch,
  normalizeAngleDelta,
} from '../core/trii-logic';
import { TriiBoneKey, TriiCharacter, TriiExpression, TriiReaction } from '../core/trii-types';
import { TriiStore } from '../services/trii-store';
import { TriiAvatar } from './trii-avatar';

@Component({
  selector: 'app-character-stage',
  imports: [TriiAvatar, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Interactive character stage"
      class="relative flex flex-col items-center justify-between h-full min-h-[460px] select-none"
      (dragover)="onDragOver($event)"
      (dragenter)="onDragEnter($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <!-- Top Floating Stage Controls -->
      <div class="flex flex-wrap items-center justify-center gap-1.5 z-10">
        <button
          type="button"
          (click)="store.toggleZoom()"
          [attr.aria-pressed]="store.zoomMode() === 'portrait'"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/85 backdrop-blur-xs text-xs font-semibold text-slate-700 border border-slate-200/80 shadow-xs hover:bg-white transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">
            {{ store.zoomMode() === 'portrait' ? 'zoom_out' : 'zoom_in' }}
          </mat-icon>
          <span>{{ store.zoomMode() === 'portrait' ? 'Full Body' : 'Face Zoom' }}</span>
        </button>

        <button
          type="button"
          (click)="store.toggleEyeTracking()"
          [attr.aria-pressed]="store.eyeTrackingEnabled()"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
          [class.bg-sky-50]="store.eyeTrackingEnabled()"
          [class.text-sky-800]="store.eyeTrackingEnabled()"
          [class.border-sky-300]="store.eyeTrackingEnabled()"
          [class.bg-white/85]="!store.eyeTrackingEnabled()"
          [class.text-slate-600]="!store.eyeTrackingEnabled()"
          [class.border-slate-200/80]="!store.eyeTrackingEnabled()"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">visibility</mat-icon>
          <span>Eye Track</span>
        </button>

        <button
          type="button"
          (click)="store.toggleSkeleton()"
          [attr.aria-pressed]="store.showSkeleton()"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
          [class.bg-amber-50]="store.showSkeleton()"
          [class.text-amber-800]="store.showSkeleton()"
          [class.border-amber-300]="store.showSkeleton()"
          [class.bg-white/85]="!store.showSkeleton()"
          [class.text-slate-600]="!store.showSkeleton()"
          [class.border-slate-200/80]="!store.showSkeleton()"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">accessibility_new</mat-icon>
          <span>Bones</span>
        </button>

        <button
          type="button"
          (click)="store.speakCurrentGreeting()"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/85 text-xs font-semibold text-slate-700 border border-slate-200/80 shadow-xs hover:bg-emerald-50 hover:text-emerald-800 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">record_voice_over</mat-icon>
          <span>Speak</span>
        </button>

        <button
          type="button"
          (click)="store.speakAndDownloadCurrentVoice()"
          data-testid="stage-speak-download-btn"
          title="Speak and download voice as standard .wav"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 text-xs font-semibold text-purple-800 border border-purple-200 shadow-xs hover:bg-purple-100 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">volume_up</mat-icon>
          <span>Speak &amp; .WAV</span>
        </button>

        <button
          type="button"
          (click)="store.openUtilities()"
          data-testid="stage-utilities-btn"
          title="1-Button Full Body, Face PNG, and File Exports"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/85 text-xs font-semibold text-sky-800 border border-sky-200 shadow-xs hover:bg-sky-50 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">file_download</mat-icon>
          <span>Utilities</span>
        </button>

        <div
          draggable="true"
          role="button"
          tabindex="0"
          (dragstart)="onCtiDragStart($event)"
          (dragend)="onCtiDragEnd()"
          (click)="store.downloadCarryTriiBinary()"
          (keydown.enter)="store.downloadCarryTriiBinary()"
          data-testid="drag-cti-chip"
          title="Bidirectional CTI: Drag out to your desktop or folder to export, or drop any .cti file here to load"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-xs font-bold text-white shadow-xs cursor-grab active:cursor-grabbing border border-amber-600 transition-all whitespace-nowrap shrink-0 select-none"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">sim_card_download</mat-icon>
          <span>Drag .cti Out</span>
        </div>

        <button
          type="button"
          (click)="store.openBooth()"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">photo_camera</mat-icon>
          <span>Booth</span>
        </button>

        @if (store.dragYaw() !== 0) {
          <button
            type="button"
            (click)="store.setDragYaw(0)"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/85 text-xs font-semibold text-slate-700 border border-slate-200/80 shadow-xs hover:bg-white transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">center_focus_strong</mat-icon>
            <span>Center</span>
          </button>
        }
      </div>

      <!-- Rigging Drag Banner Indicator -->
      @if (store.activeCategory() === 'rigging') {
        <div class="z-20 -mb-1 px-3 py-1 rounded-xl bg-amber-500 text-white text-[11px] font-bold shadow-xs anim-bubble-pop flex items-center gap-1.5">
          <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">touch_app</mat-icon>
          <span>Rigging Mode: Drag joints or body parts directly on your Mii!</span>
        </div>
      }

      <!-- Speech Bubble -->
      @if (store.speechBubble()) {
        <div
          role="status"
          aria-live="polite"
          class="anim-bubble-pop relative z-20 mt-2 max-w-[270px] bg-white px-4 py-2.5 rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.12)] border border-slate-200 text-center text-sm font-medium text-slate-800"
        >
          {{ store.speechBubble() }}
          <span
            class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-r border-b border-slate-200 rotate-45"
            aria-hidden="true"
          ></span>
        </div>
      }

      <!-- Drop Target Overlay when dragging a .cti file into Mii Maker -->
      @if (isDragOver()) {
        <div class="pointer-events-none absolute inset-2 z-50 rounded-3xl border-4 border-dashed border-emerald-500 bg-emerald-500/20 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center animate-pulse">
          <div class="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg mb-3">
            <mat-icon class="!text-[36px] !w-[36px] !h-[36px]">sim_card_download</mat-icon>
          </div>
          <div class="text-base font-display font-bold text-slate-900">
            Drop CarryTrii (.cti) to Load Mii! 📦
          </div>
          <div class="text-xs font-medium text-slate-600 mt-1">
            Release here to import directly into Mii Maker
          </div>
        </div>
      }

      <!-- Character Interactive Stage Area -->
      <div
        #stageRef
        (pointermove)="onPointerMove($event)"
        (pointerdown)="onPointerDown($event)"
        (pointerup)="onPointerUp($event)"
        (pointerleave)="onPointerLeave()"
        class="relative flex-1 w-full flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden py-2"
        data-testid="character-stage"
      >
        <div
          class="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div
            class="w-[340px] h-[340px] rounded-full opacity-55 blur-2xl transition-colors duration-300"
            [style.background]="'radial-gradient(circle, ' + auraHex() + '22 0%, rgba(255,255,255,0.85) 55%, transparent 75%)'"
          ></div>
        </div>

        <div
          class="relative w-[270px] sm:w-[300px] h-[385px] sm:h-[420px] transition-transform duration-300 ease-out"
          [style.transform]="stageTransform()"
        >
          <app-trii-avatar
            [character]="store.character()"
            [reaction]="store.activeReaction()"
            [expression]="store.expressionOverride()"
            [cursorLook]="store.cursorLook()"
            [dragYaw]="store.dragYaw()"
            [showSkeleton]="store.showSkeleton()"
            [interactiveRigging]="store.activeCategory() === 'rigging'"
            [selectedBone]="store.selectedBone()"
            [isSpeaking]="store.isSpeaking()"
            [talkingMouthOpen]="store.speakingMouthOpen()"
            (bonePointerDown)="onBonePointerDown($event)"
            svgId="main-trii-avatar-svg"
          />
        </div>
      </div>

      <!-- Bottom Interactive Toybox Bar -->
      <div class="w-full max-w-lg flex flex-col items-center gap-2 z-10 pb-1">
        <div class="flex flex-wrap items-center justify-center gap-1.5">
          @for (item of reactionButtons; track item.id) {
            <button
              type="button"
              (click)="triggerReaction(item.id)"
              [attr.aria-pressed]="store.activeReaction() === item.id"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0"
              [class.bg-sky-600]="store.activeReaction() === item.id"
              [class.text-white]="store.activeReaction() === item.id"
              [class.border-sky-600]="store.activeReaction() === item.id"
              [class.bg-white/95]="store.activeReaction() !== item.id"
              [class.text-slate-700]="store.activeReaction() !== item.id"
              [class.border-slate-200]="store.activeReaction() !== item.id"
              [class.hover:bg-sky-50]="store.activeReaction() !== item.id"
            >
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>

        <!-- Expression Switcher -->
        <div
          role="group"
          aria-label="Face expression preview"
          class="flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 bg-white/80 backdrop-blur-xs p-1 rounded-xl border border-slate-200/80 shadow-xs"
        >
          @for (exp of expressionOptions; track exp.id) {
            <button
              type="button"
              (click)="store.setExpression(exp.id)"
              class="px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              [class.bg-slate-900]="store.expressionOverride() === exp.id"
              [class.text-white]="store.expressionOverride() === exp.id"
              [class.text-slate-600]="store.expressionOverride() !== exp.id"
              [class.hover:text-slate-900]="store.expressionOverride() !== exp.id"
            >
              {{ exp.label }}
            </button>
          }
        </div>

        <p class="text-[11px] text-slate-400 font-medium text-center">
          Click character to talk · Drag left/right to rotate 2.5D · Drag .cti out or Drop .cti in
        </p>
      </div>
    </section>
  `,
})
export class CharacterStage {
  protected readonly store = inject(TriiStore);
  private readonly stageRef = viewChild<ElementRef<HTMLElement>>('stageRef');

  private isDragging = false;
  private dragStartX = 0;
  private dragStartYaw = 0;
  private didMove = signal(false);

  protected readonly reactionButtons: { id: TriiReaction; label: string; icon: string }[] = [
    { id: 'wave', label: 'Wave', icon: 'waving_hand' },
    { id: 'jump', label: 'Jump', icon: 'arrow_upward' },
    { id: 'dance', label: 'Dance', icon: 'music_note' },
    { id: 'spin', label: 'Spin', icon: '360' },
    { id: 'wink', label: 'Wink', icon: 'mood' },
  ];

  protected readonly expressionOptions: { id: TriiExpression; label: string }[] = [
    { id: 'auto', label: 'Auto' },
    { id: 'happy', label: 'Happy' },
    { id: 'talking', label: 'Talking' },
    { id: 'anger', label: 'Anger' },
    { id: 'sorrow', label: 'Sorrow' },
    { id: 'surprised', label: 'Surprised' },
    { id: 'sleepy', label: 'Sleepy' },
    { id: 'faceless', label: 'Faceless' },
    { id: 'wink', label: 'Wink' },
  ];

  private activeBoneDrag: {
    bone: TriiBoneKey;
    startVal: number;
    startAngle: number;
    startClientX: number;
    startClientY: number;
    pivotScreenX: number;
    pivotScreenY: number;
    snapshot: TriiCharacter;
  } | null = null;

  protected readonly auraHex = computed(
    () => getFavoriteColorSwatch(this.store.character().favoriteColorId).hex
  );

  protected readonly stageTransform = computed(() => {
    const zoom = this.store.zoomMode() === 'portrait' ? 'scale(1.66) translateY(74px)' : 'scale(1)';
    const yaw = this.store.dragYaw();
    return `${zoom} perspective(900px) rotateY(${yaw}deg)`;
  });

  protected triggerReaction(reaction: TriiReaction): void {
    this.store.triggerReaction(reaction);
  }

  protected onBonePointerDown(payload: {
    bone: TriiBoneKey;
    pivotX: number;
    pivotY: number;
    pivotEl: Element;
    event: PointerEvent;
  }): void {
    const { bone, pivotX, pivotY, pivotEl, event } = payload;
    event.stopPropagation();
    this.isDragging = false; // Prevent background stage yaw rotation

    this.store.selectBone(bone);
    const char = this.store.character();
    const startVal = char.rig[bone];

    const svg = (event.target as Element | null)?.closest('svg');
    let pivotScreenX = event.clientX;
    let pivotScreenY = event.clientY;

    if (svg) {
      const rect = svg.getBoundingClientRect();
      pivotScreenX = rect.left + (pivotX / 300) * rect.width;
      pivotScreenY = rect.top + (pivotY / 420) * rect.height;
    } else if (pivotEl) {
      const rect = pivotEl.getBoundingClientRect();
      pivotScreenX = rect.left + rect.width / 2;
      pivotScreenY = rect.top + rect.height / 2;
    }

    const startAngle = Math.atan2(event.clientY - pivotScreenY, event.clientX - pivotScreenX) * (180 / Math.PI);

    this.activeBoneDrag = {
      bone,
      startVal,
      startAngle,
      startClientX: event.clientX,
      startClientY: event.clientY,
      pivotScreenX,
      pivotScreenY,
      snapshot: { ...char, rig: { ...char.rig } },
    };
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.activeBoneDrag) return;
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartYaw = this.store.dragYaw();
    this.didMove.set(false);
  }

  protected onPointerMove(event: PointerEvent): void {
    // 1. If dragging a bone, compute interactive delta and preview rig
    if (this.activeBoneDrag) {
      const { bone, startVal, startAngle, startClientY, pivotScreenX, pivotScreenY, snapshot } = this.activeBoneDrag;
      if (bone === 'hipY') {
        const dy = (event.clientY - startClientY) * 0.35;
        const updatedRig = applyBoneDragDelta(snapshot.rig, bone, startVal, dy);
        this.store.previewRig(updatedRig);
      } else {
        const curAngle = Math.atan2(event.clientY - pivotScreenY, event.clientX - pivotScreenX) * (180 / Math.PI);
        const deltaAngle = normalizeAngleDelta(curAngle - startAngle);
        const updatedRig = applyBoneDragDelta(snapshot.rig, bone, startVal, deltaAngle);
        this.store.previewRig(updatedRig);
      }
      return;
    }

    const el = this.stageRef()?.nativeElement;
    if (el) {
      const rect = el.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      this.store.setCursorLook(
        Math.max(-1, Math.min(1, nx)),
        Math.max(-1, Math.min(1, ny))
      );
    }

    if (this.isDragging) {
      const dx = event.clientX - this.dragStartX;
      if (Math.abs(dx) > 6) {
        this.didMove.set(true);
      }
      this.store.setDragYaw(this.dragStartYaw + dx * 0.25);
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.activeBoneDrag) {
      this.store.commitRigFromSnapshot(this.activeBoneDrag.snapshot);
      this.activeBoneDrag = null;
      return;
    }

    if (!this.isDragging) return;
    this.isDragging = false;
    if (!this.didMove()) {
      this.store.triggerReaction('poke');
    } else if (Math.abs(event.clientX - this.dragStartX) > 10 && Math.abs(this.store.dragYaw()) < 6) {
      this.store.setDragYaw(0);
    }
  }

  protected onPointerLeave(): void {
    if (this.activeBoneDrag) {
      this.store.commitRigFromSnapshot(this.activeBoneDrag.snapshot);
      this.activeBoneDrag = null;
    }
    this.isDragging = false;
    this.store.setCursorLook(0, 0);
  }

  // --- BIDIRECTIONAL CTI DRAG & DROP ---
  protected readonly isDragOver = signal<boolean>(false);
  private activeDragBlobUrl: string | null = null;

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  protected onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const related = event.relatedTarget as Node | null;
    const current = event.currentTarget as Node | null;
    if (!current || !related || !current.contains(related)) {
      this.isDragOver.set(false);
    }
  }

  protected async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      await this.store.importCarryTriiFile(file);
    }
  }

  protected onCtiDragStart(event: DragEvent): void {
    const char = this.store.character();
    const bytes = encodeCarryTriiBinary(char);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    this.activeDragBlobUrl = url;

    const safeName = (char.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `${safeName}.cti`;

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData('DownloadURL', `application/octet-stream:${filename}:${url}`);
      event.dataTransfer.setData('text/plain', filename);
      event.dataTransfer.setData('application/x-carrytrii', JSON.stringify(char));
    }

    this.store.showBanner(`Dragging ${filename}... Drop on desktop or folder to export! 📦`);
  }

  protected onCtiDragEnd(): void {
    if (this.activeDragBlobUrl) {
      const u = this.activeDragBlobUrl;
      setTimeout(() => URL.revokeObjectURL(u), 3000);
      this.activeDragBlobUrl = null;
    }
  }
}
