import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { exportBoothPhotoPng } from '../core/trii-export';
import { RIG_POSE_PRESETS } from '../core/trii-presets';
import { BoothBackdropId, TriiExpression } from '../core/trii-types';
import { TriiAudio } from '../services/trii-audio';
import { TriiStore } from '../services/trii-store';
import { TriiAvatar } from './trii-avatar';

@Component({
  selector: 'app-gemini-booth',
  imports: [TriiAvatar, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.boothOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booth-modal-title"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
        (click)="onBackdropClick($event)"
        (keydown.escape)="store.closeBooth()"
      >
        <div
          class="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-white/70 overflow-hidden"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-slate-50/70">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">photo_camera</mat-icon>
              </div>
              <div>
                <h2 id="booth-modal-title" class="font-display text-lg font-bold text-slate-900">
                  GeminiiBooth Photo Studio
                </h2>
                <p class="text-xs text-slate-500">
                  Pick expression, pose &amp; backdrop to snap a Polaroid PNG
                </p>
              </div>
            </div>

            <button
              type="button"
              (click)="store.closeBooth()"
              aria-label="Close GeminiiBooth"
              class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">close</mat-icon>
            </button>
          </div>

          <!-- Content -->
          <div class="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-[1fr_320px] gap-5 items-center">
            <!-- Polaroid Live Preview -->
            <div class="relative mx-auto w-full max-w-[360px] bg-slate-50 rounded-2xl p-4 border border-slate-200 shadow-lg">
              <div
                class="relative w-full h-[360px] rounded-2xl overflow-hidden flex items-center justify-center"
                [style.background]="backdropGradient()"
              >
                @if (flashActive()) {
                  <div class="absolute inset-0 bg-white z-30 opacity-90 pointer-events-none"></div>
                }
                <div class="w-[240px] h-[340px]">
                  <app-trii-avatar
                    [character]="store.character()"
                    [expression]="boothExpression()"
                    [dragYaw]="boothYaw()"
                    [animateIdle]="false"
                    svgId="booth-trii-avatar-svg"
                  />
                </div>
              </div>

              <div class="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <div class="font-display font-bold text-slate-900 text-base">
                    {{ store.character().name }}
                  </div>
                  <div class="text-xs text-slate-500 truncate max-w-[210px]">
                    {{ caption() || store.character().catchphrase }}
                  </div>
                </div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {{ boothExpression() }}
                </span>
              </div>
            </div>

            <!-- Controls Column -->
            <div class="flex flex-col gap-4">
              <!-- Expressions (Happy, Anger, Sorrow, Surprised, Sleepy, Faceless, etc.) -->
              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Mii Expressions
                </h3>
                <div class="grid grid-cols-3 gap-1.5">
                  @for (exp of expressions; track exp.id) {
                    <button
                      type="button"
                      (click)="boothExpression.set(exp.id)"
                      class="py-1.5 px-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
                      [class.bg-slate-900]="boothExpression() === exp.id"
                      [class.text-white]="boothExpression() === exp.id"
                      [class.border-slate-900]="boothExpression() === exp.id"
                      [class.bg-slate-50]="boothExpression() !== exp.id"
                      [class.text-slate-700]="boothExpression() !== exp.id"
                      [class.border-slate-200]="boothExpression() !== exp.id"
                    >
                      {{ exp.label }}
                    </button>
                  }
                </div>
              </div>

              <!-- Backdrops -->
              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Studio Backdrop
                </h3>
                <div class="grid grid-cols-2 gap-1.5">
                  @for (bg of backdrops; track bg.id) {
                    <button
                      type="button"
                      (click)="backdrop.set(bg.id)"
                      class="py-1.5 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer flex items-center gap-2"
                      [class.bg-[#E8F2FF]]="backdrop() === bg.id"
                      [class.border-[#4A90E2]]="backdrop() === bg.id"
                      [class.text-sky-900]="backdrop() === bg.id"
                      [class.bg-slate-50]="backdrop() !== bg.id"
                      [class.border-slate-200]="backdrop() !== bg.id"
                      [class.text-slate-700]="backdrop() !== bg.id"
                    >
                      <span class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10" [style.background]="bg.preview"></span>
                      <span class="truncate">{{ bg.label }}</span>
                    </button>
                  }
                </div>
              </div>

              <!-- Quick Pose & Angle -->
              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Quick Skeleton Pose
                </h3>
                <div class="grid grid-cols-3 gap-1.5">
                  @for (pose of posePresets; track pose.name) {
                    <button
                      type="button"
                      (click)="store.applyRigPreset(pose)"
                      class="py-1 px-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-[11px] font-semibold text-slate-700 truncate cursor-pointer"
                    >
                      {{ pose.name }}
                    </button>
                  }
                </div>
              </div>

              <label class="flex flex-col gap-1">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Photo Angle ({{ boothYaw() }}°)</span>
                <input
                  type="range"
                  min="-28"
                  max="28"
                  step="1"
                  [value]="boothYaw()"
                  (input)="onYawInput($event)"
                  class="trii-slider"
                />
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Photo Caption</span>
                <input
                  type="text"
                  maxlength="48"
                  [value]="caption()"
                  (input)="onCaptionInput($event)"
                  placeholder="Say cheese from Trii Plaza!"
                  class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>

              <button
                type="button"
                (click)="snapPhoto()"
                class="w-full py-3 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-display font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">camera</mat-icon>
                <span>Snap Photo!</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class GeminiBooth {
  protected readonly store = inject(TriiStore);
  private readonly audio = inject(TriiAudio);

  protected readonly boothExpression = signal<TriiExpression>('happy');
  protected readonly backdrop = signal<BoothBackdropId>('sunset-coral');
  protected readonly boothYaw = signal<number>(0);
  protected readonly caption = signal<string>('');
  protected readonly flashActive = signal<boolean>(false);

  protected readonly posePresets = RIG_POSE_PRESETS;

  protected readonly expressions: { id: TriiExpression; label: string }[] = [
    { id: 'happy', label: 'Happy' },
    { id: 'talking', label: 'Talking' },
    { id: 'anger', label: 'Anger' },
    { id: 'sorrow', label: 'Sorrow' },
    { id: 'surprised', label: 'Surprised' },
    { id: 'sleepy', label: 'Sleepy' },
    { id: 'faceless', label: 'Faceless' },
    { id: 'laugh', label: 'Laugh' },
    { id: 'wink', label: 'Wink' },
    { id: 'cool', label: 'Cool' },
    { id: 'shy', label: 'Shy' },
    { id: 'auto', label: 'Auto' },
  ];

  protected readonly backdrops: { id: BoothBackdropId; label: string; preview: string }[] = [
    { id: 'studio-light', label: 'Studio Light', preview: 'linear-gradient(135deg, #FFFFFF, #CBD5E1)' },
    { id: 'sunset-coral', label: 'Sunset Coral', preview: 'linear-gradient(135deg, #FDBA74, #FB7185, #7C3AED)' },
    { id: 'mint-meadow', label: 'Mint Meadow', preview: 'linear-gradient(135deg, #BAE6FD, #34D399)' },
    { id: 'starry-night', label: 'Starry Night', preview: 'linear-gradient(135deg, #0F172A, #312E81)' },
    { id: 'arcade-sky', label: 'Arcade Sky', preview: 'linear-gradient(135deg, #0EA5E9, #EC4899)' },
  ];

  protected readonly backdropGradient = computed(
    () => this.backdrops.find((b) => b.id === this.backdrop())?.preview ?? '#E2E8F0'
  );

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeBooth();
    }
  }

  protected onYawInput(event: Event): void {
    const val = Number.parseInt((event.target as HTMLInputElement).value, 10);
    if (Number.isFinite(val)) this.boothYaw.set(val);
  }

  protected onCaptionInput(event: Event): void {
    this.caption.set((event.target as HTMLInputElement).value);
  }

  protected async snapPhoto(): Promise<void> {
    this.audio.playShutter();
    this.flashActive.set(true);
    setTimeout(() => this.flashActive.set(false), 180);
    await exportBoothPhotoPng(
      this.store.character(),
      'booth-trii-avatar-svg',
      this.backdrop(),
      this.boothExpression(),
      this.caption() || this.store.character().catchphrase
    );
  }
}
