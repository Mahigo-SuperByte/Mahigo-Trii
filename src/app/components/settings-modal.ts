import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { OstTrackId, TriiCharacter } from '../core/trii-types';
import { ControllerButtonId, TriiGamepad } from '../services/trii-gamepad';
import { TriiStore } from '../services/trii-store';
import { TriiFlag } from './trii-flag';

@Component({
  selector: 'app-settings-modal',
  imports: [MatIconModule, TriiFlag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.settingsOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
        (click)="onBackdropClick($event)"
        (keydown.escape)="store.closeSettings()"
      >
        <div
          class="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-white/70 overflow-hidden"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-slate-50/70">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">tune</mat-icon>
              </div>
              <div>
                <h2 id="settings-modal-title" class="font-display text-lg font-bold text-slate-900">
                  Studio Settings, OST &amp; Controller
                </h2>
                <p class="text-xs text-slate-500">
                  OST by Claude Fable · Gamepad Input · Cursor Trails · Portable Files
                </p>
              </div>
            </div>

            <button
              type="button"
              (click)="store.closeSettings()"
              aria-label="Close Settings"
              class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">close</mat-icon>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
            <!-- Section 1: Claude Fable OST -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col gap-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-amber-600">music_note</mat-icon>
                    <span>Original Soundtrack — Created by Claude Fable</span>
                  </h3>
                  <p class="text-[11px] text-slate-500">Real-time Web Audio synthesizer · Zero external MP3s</p>
                </div>

                <button
                  type="button"
                  (click)="store.toggleSound()"
                  class="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  [class.bg-emerald-700]="store.soundEnabled()"
                  [class.text-white]="store.soundEnabled()"
                  [class.border-emerald-700]="store.soundEnabled()"
                  [class.bg-white]="!store.soundEnabled()"
                  [class.text-slate-600]="!store.soundEnabled()"
                  [class.border-slate-300]="!store.soundEnabled()"
                >
                  {{ store.soundEnabled() ? 'Audio Enabled' : 'Audio Muted' }}
                </button>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                @for (track of ostTracks; track track.id) {
                  <button
                    type="button"
                    (click)="store.setOstTrack(track.id)"
                    class="py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
                    [class.bg-slate-900]="store.ostTrack() === track.id"
                    [class.text-white]="store.ostTrack() === track.id"
                    [class.border-slate-900]="store.ostTrack() === track.id"
                    [class.bg-white]="store.ostTrack() !== track.id"
                    [class.text-slate-700]="store.ostTrack() !== track.id"
                    [class.border-slate-200]="store.ostTrack() !== track.id"
                  >
                    {{ track.label }}
                  </button>
                }
              </div>

              <label class="flex items-center gap-3">
                <span class="text-xs font-semibold text-slate-600 w-24 shrink-0">OST Volume</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  [value]="store.ostVolume()"
                  (input)="onVolumeInput($event)"
                  class="trii-slider"
                />
                <span class="text-xs font-mono text-slate-500 w-10 text-right">
                  {{ Math.round(store.ostVolume() * 100) }}%
                </span>
              </label>
            </section>

            <!-- Section 2: Dynamic Modern Cursor & Trails -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-sky-600">ads_click</mat-icon>
                  <span>Dynamic Modern Cursor &amp; Trails</span>
                </h3>
                <p class="text-[11px] text-slate-500">Adaptive reticle with smooth motion trails</p>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="store.toggleCursorEnabled()"
                  [attr.aria-pressed]="store.cursorEnabled()"
                  class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                  [class.bg-sky-600]="store.cursorEnabled()"
                  [class.text-white]="store.cursorEnabled()"
                  [class.border-sky-600]="store.cursorEnabled()"
                  [class.bg-white]="!store.cursorEnabled()"
                  [class.text-slate-600]="!store.cursorEnabled()"
                  [class.border-slate-200]="!store.cursorEnabled()"
                >
                  Modern Cursor: {{ store.cursorEnabled() ? 'ON' : 'OFF' }}
                </button>
                <button
                  type="button"
                  (click)="store.toggleCursorTrails()"
                  [attr.aria-pressed]="store.cursorTrailsEnabled()"
                  class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                  [class.bg-sky-600]="store.cursorTrailsEnabled()"
                  [class.text-white]="store.cursorTrailsEnabled()"
                  [class.border-sky-600]="store.cursorTrailsEnabled()"
                  [class.bg-white]="!store.cursorTrailsEnabled()"
                  [class.text-slate-600]="!store.cursorTrailsEnabled()"
                  [class.border-slate-200]="!store.cursorTrailsEnabled()"
                >
                  Motion Trails: {{ store.cursorTrailsEnabled() ? 'ON' : 'OFF' }}
                </button>
              </div>
            </section>

            <!-- Section 3: Gamepad Controller Support -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col gap-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-emerald-700">sports_esports</mat-icon>
                    <span>Gamepad Controller Support</span>
                  </h3>
                  <p class="text-[11px] text-slate-500">
                    Connect USB or Bluetooth controller (Pro Controller, Joy-Con pair, Xbox, DualSense)
                  </p>
                </div>

                <div class="flex items-center gap-2">
                  <span
                    class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border"
                    [class.bg-emerald-50]="gamepad.isConnected()"
                    [class.text-emerald-800]="gamepad.isConnected()"
                    [class.border-emerald-300]="gamepad.isConnected()"
                    [class.bg-white]="!gamepad.isConnected()"
                    [class.text-slate-500]="!gamepad.isConnected()"
                    [class.border-slate-200]="!gamepad.isConnected()"
                  >
                    {{ gamepad.isConnected() ? gamepad.connectedName() : 'Waiting for controller press...' }}
                  </span>

                  <button
                    type="button"
                    (click)="gamepad.setGamepadEnabled(!gamepad.gamepadEnabled())"
                    class="px-3 py-1 rounded-xl text-xs font-semibold border cursor-pointer"
                    [class.bg-slate-900]="gamepad.gamepadEnabled()"
                    [class.text-white]="gamepad.gamepadEnabled()"
                    [class.border-slate-900]="gamepad.gamepadEnabled()"
                    [class.bg-white]="!gamepad.gamepadEnabled()"
                    [class.text-slate-600]="!gamepad.gamepadEnabled()"
                    [class.border-slate-200]="!gamepad.gamepadEnabled()"
                  >
                    {{ gamepad.gamepadEnabled() ? 'Input Active' : 'Paused' }}
                  </button>
                </div>
              </div>

              <!-- Live Stick Monitors & Virtual Button Tester -->
              <div class="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-center">
                <div class="flex items-center justify-around bg-white rounded-xl p-3 border border-slate-200">
                  <div class="flex flex-col items-center gap-1">
                    <div class="relative w-14 h-14 rounded-full bg-slate-100 border border-slate-300">
                      <div
                        class="absolute top-1/2 left-1/2 w-5 h-5 -ml-2.5 -mt-2.5 rounded-full bg-slate-800"
                        [style.transform]="'translate(' + (gamepad.leftStick().x * 16) + 'px,' + (gamepad.leftStick().y * 16) + 'px)'"
                      ></div>
                    </div>
                    <span class="text-[10px] font-bold text-slate-500">L-STICK</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="relative w-14 h-14 rounded-full bg-slate-100 border border-slate-300">
                      <div
                        class="absolute top-1/2 left-1/2 w-5 h-5 -ml-2.5 -mt-2.5 rounded-full bg-slate-800"
                        [style.transform]="'translate(' + (gamepad.rightStick().x * 16) + 'px,' + (gamepad.rightStick().y * 16) + 'px)'"
                      ></div>
                    </div>
                    <span class="text-[10px] font-bold text-slate-500">R-STICK</span>
                  </div>
                </div>

                <div class="flex flex-col gap-2">
                  <div class="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Test Controller Bindings (Last Pressed: {{ gamepad.lastButton() }})</span>
                  </div>
                  <div class="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    @for (btn of virtualButtons; track btn.id) {
                      <button
                        type="button"
                        (click)="gamepad.triggerVirtualButton(btn.id)"
                        class="py-1.5 px-2 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 text-[11px] font-bold text-slate-800 cursor-pointer"
                      >
                        {{ btn.label }}
                      </button>
                    }
                  </div>
                  <p class="text-[11px] text-slate-500">
                    D-Pad: Switch Category &amp; Rotate · A: Speak · B: Back/Undo · X: Randomize · Y: Trii Plaza · L/R: Expression · +: Save
                  </p>
                </div>
              </div>
            </section>

            <!-- Section 4: Portable CarryTrii (.cti), .rig & Instructions -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="store.downloadCarryTriiBinary()"
                  class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">sim_card_download</mat-icon>
                  <span>Download .cti (CarryTrii)</span>
                </button>

                <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-100 cursor-pointer">
                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">upload</mat-icon>
                  <span>Import .cti</span>
                  <input type="file" accept=".cti" (change)="onImportCti($event)" class="sr-only" />
                </label>

                <button
                  type="button"
                  (click)="store.downloadMiiInstructions()"
                  class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">menu_book</mat-icon>
                  <span>Download Mii Instructions (.txt)</span>
                </button>

                <button
                  type="button"
                  (click)="eraseSaveDataPrompt()"
                  class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                >
                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">delete_forever</mat-icon>
                  <span>Erase Save Data</span>
                </button>
              </div>
            </section>

            <!-- Section 5: Manage Plaza Residents (Delete any Mii) -->
            <section class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-emerald-700">people</mat-icon>
                    <span>Manage Plaza Residents ({{ store.plazaRoster().length }})</span>
                  </h3>
                  <p class="text-[11px] text-slate-500">Delete any Mii from your plaza roster and IndexedDB storage</p>
                </div>
              </div>

              @if (store.plazaRoster().length === 0) {
                <p class="text-xs text-slate-500 italic py-2">No Miis currently saved in Plaza.</p>
              } @else {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  @for (m of store.plazaRoster(); track m.id) {
                    <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div class="flex items-center gap-2 min-w-0">
                        <app-trii-flag [code]="m.regionCode" sizeClass="w-5 h-3.5" />
                        <div class="min-w-0">
                          <div class="text-xs font-bold text-slate-900 truncate">{{ m.name }}</div>
                          <div class="text-[10px] text-slate-500 truncate">{{ m.gender }} · House #{{ m.houseNumber || 1 }}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        (click)="deleteMiiFromSettings(m)"
                        [attr.aria-label]="'Delete ' + m.name"
                        class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">delete</mat-icon>
                        <span>Delete</span>
                      </button>
                    </div>
                  }
                </div>
              }
            </section>
          </div>
        </div>
      </div>

        <!-- CUSTOM DELETE MII DIALOG -->
        @if (confirmDeleteMii; as target) {
          <div class="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center gap-4 animate-scale-up">
              <div class="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <mat-icon class="!text-[28px] !w-[28px] !h-[28px]">warning</mat-icon>
              </div>
              <div>
                <h3 class="font-display text-lg font-bold text-slate-900 dark:text-white">Delete Mii?</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Are you sure you want to delete "{{ target.name }}" from Trii Plaza? This cannot be undone.
                </p>
              </div>
              <div class="flex items-center gap-2.5 w-full mt-2">
                <button
                  type="button"
                  (click)="confirmDeleteMii = null"
                  class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  (click)="executeDeleteMiiSettings()"
                  class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shadow-md cursor-pointer"
                >
                  Delete Mii
                </button>
              </div>
            </div>
          </div>
        }

        <!-- CUSTOM ERASE SAVE DATA DIALOG -->
        @if (confirmEraseAll) {
          <div class="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center gap-4 animate-scale-up">
              <div class="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <mat-icon class="!text-[28px] !w-[28px] !h-[28px]">delete_forever</mat-icon>
              </div>
              <div>
                <h3 class="font-display text-lg font-bold text-slate-900 dark:text-white">Erase All Save Data?</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Are you sure you want to erase all Mii save data from IndexedDB? This action cannot be undone.
                </p>
              </div>
              <div class="flex items-center gap-2.5 w-full mt-2">
                <button
                  type="button"
                  (click)="confirmEraseAll = false"
                  class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  (click)="executeEraseAll()"
                  class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shadow-md cursor-pointer"
                >
                  Erase All
                </button>
              </div>
            </div>
          </div>
        }
    }
  `,
})
export class SettingsModal {
  protected readonly store = inject(TriiStore);
  protected readonly gamepad = inject(TriiGamepad);
  protected readonly Math = Math;

  protected confirmDeleteMii: TriiCharacter | null = null;
  protected confirmEraseAll = false;

  protected readonly ostTracks: { id: OstTrackId; label: string }[] = [
    { id: 'fable-breeze', label: 'Fable Breeze' },
    { id: 'plaza-waltz', label: 'Plaza Waltz' },
    { id: 'studio-groove', label: 'Studio Groove' },
    { id: 'off', label: 'OST Off' },
  ];

  protected readonly virtualButtons: { id: ControllerButtonId; label: string }[] = [
    { id: 'up', label: '▲ Cat' },
    { id: 'down', label: '▼ Cat' },
    { id: 'left', label: '◀ Yaw' },
    { id: 'right', label: '▶ Yaw' },
    { id: 'a', label: 'A Speak' },
    { id: 'b', label: 'B Undo' },
    { id: 'x', label: 'X Rand' },
    { id: 'y', label: 'Y Plaza' },
    { id: 'l', label: 'L Exp-' },
    { id: 'r', label: 'R Exp+' },
    { id: 'plus', label: '+ Save' },
  ];

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeSettings();
    }
  }

  protected onVolumeInput(event: Event): void {
    const val = Number.parseFloat((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) this.store.setOstVolume(val);
  }

  protected async onImportCti(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      await this.store.importCarryTriiFile(file);
      input.value = '';
    }
  }

  protected deleteMiiFromSettings(m: TriiCharacter): void {
    this.confirmDeleteMii = m;
  }

  protected executeDeleteMiiSettings(): void {
    if (this.confirmDeleteMii) {
      const m = this.confirmDeleteMii;
      this.confirmDeleteMii = null;
      this.store.deleteFromPlaza(m.id);
      this.store.showBanner(`Deleted "${m.name}" from Trii Plaza.`);
    }
  }

  protected eraseSaveDataPrompt(): void {
    this.confirmEraseAll = true;
  }

  protected async executeEraseAll(): Promise<void> {
    this.confirmEraseAll = false;
    await this.store.eraseAllSaveDataConfirmed();
  }
}
