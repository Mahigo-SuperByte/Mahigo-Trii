import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TriiStore } from '../services/trii-store';

@Component({
  selector: 'app-utilities-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.utilitiesOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="utilities-modal-title"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        (click)="onBackdropClick($event)"
        (keydown.escape)="store.closeUtilities()"
      >
        <div
          class="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
                <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">download</mat-icon>
              </div>
              <div>
                <h2 id="utilities-modal-title" class="font-display text-base font-bold text-slate-900">
                  Mii Quick Utilities
                </h2>
                <p class="text-xs text-slate-500">1-Button Downloads, Full Body &amp; Face Exports, TTS Audio (.wav)</p>
              </div>
            </div>

            <button
              type="button"
              (click)="store.closeUtilities()"
              aria-label="Close Utilities"
              class="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </button>
          </div>

          <!-- Quick Action Buttons -->
          <div class="p-5 flex flex-col gap-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- One-Button Full Body Download -->
              <button
                type="button"
                data-testid="download-fullbody-btn"
                (click)="store.downloadFullBodyPng()"
                class="group flex flex-col items-start p-4 rounded-2xl border-2 border-slate-200 hover:border-sky-500 bg-slate-50/60 hover:bg-sky-50/40 text-left transition-all cursor-pointer"
              >
                <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">accessibility_new</mat-icon>
                </div>
                <div class="font-display font-bold text-slate-900 text-sm">Download Full Body</div>
                <div class="text-[11px] text-slate-500 mt-0.5">High-res PNG with standing pose &amp; soft shadow</div>
              </button>

              <!-- One-Button Face Portrait Download -->
              <button
                type="button"
                data-testid="download-face-btn"
                (click)="store.downloadFacePng()"
                class="group flex flex-col items-start p-4 rounded-2xl border-2 border-slate-200 hover:border-emerald-500 bg-slate-50/60 hover:bg-emerald-50/40 text-left transition-all cursor-pointer"
              >
                <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">account_circle</mat-icon>
                </div>
                <div class="font-display font-bold text-slate-900 text-sm">Download Face Avatar</div>
                <div class="text-[11px] text-slate-500 mt-0.5">Square 512x512 portrait icon for profile pics</div>
              </button>
            </div>

            <!-- One-Button Speak TTS and Download TTS (.wav) -->
            <button
              type="button"
              data-testid="speak-download-tts-btn"
              (click)="store.speakAndDownloadCurrentVoice()"
              class="group flex items-center justify-between p-4 rounded-2xl border-2 border-purple-200 hover:border-purple-500 bg-purple-50/50 hover:bg-purple-50 text-left transition-all cursor-pointer"
            >
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <mat-icon class="!text-[22px] !w-[22px] !h-[22px]">record_voice_over</mat-icon>
                </div>
                <div>
                  <div class="font-display font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <span>Speak &amp; Download Voice</span>
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-200 text-purple-800">.WAV</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5">
                    Synthesize speech with Web Audio API &amp; save standard 16-bit PCM .wav
                  </div>
                </div>
              </div>
              <mat-icon class="text-purple-600 !text-[20px]">download</mat-icon>
            </button>

            <!-- Other File Formats -->
            <div class="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                (click)="store.downloadCarryTriiBinary()"
                class="py-2.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">inventory_2</mat-icon>
                <span>CarryTrii (.cti)</span>
              </button>

              <button
                type="button"
                (click)="store.downloadRigFile()"
                class="py-2.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">animation</mat-icon>
                <span>Skeleton (.rig)</span>
              </button>

              <button
                type="button"
                (click)="store.downloadMiiInstructions()"
                class="py-2.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">description</mat-icon>
                <span>Guide (.txt)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class UtilitiesModal {
  protected readonly store = inject(TriiStore);

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeUtilities();
    }
  }
}
