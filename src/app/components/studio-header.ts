import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TriiStore } from '../services/trii-store';

@Component({
  selector: 'app-studio-header',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="relative z-20 flex flex-wrap items-center justify-between gap-4 pr-4 md:pr-8">
      <!-- Top-Left Sloped Brand Tab (Matching Reference Mii Maker Corner) -->
      <div
        class="relative flex items-center gap-3.5 bg-white/95 backdrop-blur-sm pl-5 pr-8 py-3.5 rounded-br-[28px] shadow-[0_6px_22px_rgba(15,23,42,0.08)] border-b border-r border-slate-200/80"
      >
        <!-- Geminii Trii Geometric Emblem -->
        <svg viewBox="0 0 36 36" class="w-8 h-8 shrink-0" aria-hidden="true">
          <line x1="9" y1="11" x2="25" y2="9" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" />
          <line x1="9" y1="11" x2="14" y2="25" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" />
          <line x1="25" y1="9" x2="26" y2="25" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" />
          <circle cx="9" cy="10" r="3.5" fill="#E11D48" />
          <path d="M4,20 C4,15 14,15 14,20 Z" fill="#E11D48" />
          <circle cx="25" cy="9" r="3.2" fill="#3B82F6" />
          <path d="M21,17 C21,13 29,13 29,17 Z" fill="#3B82F6" />
          <circle cx="15" cy="24" r="3" fill="#F59E0B" />
          <circle cx="26" cy="25" r="3" fill="#10B981" />
        </svg>

        <div class="flex items-baseline gap-2.5 whitespace-nowrap shrink-0">
          <h1 class="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900">
            Geminii Trii
          </h1>
          <span class="text-xs font-medium text-slate-400 hidden sm:inline">
            Nano Binanas
          </span>
        </div>
      </div>

      <!-- Right Studio Action Controls -->
      <div class="flex flex-wrap items-center gap-2 py-2 pl-4 md:pl-0">
        <button
          type="button"
          (click)="store.undo()"
          [disabled]="!store.canUndo()"
          aria-label="Undo last change"
          title="Undo"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white/90 text-slate-700 border border-slate-200/90 shadow-xs hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">undo</mat-icon>
          <span class="hidden lg:inline">Undo</span>
        </button>

        <button
          type="button"
          (click)="store.redo()"
          [disabled]="!store.canRedo()"
          aria-label="Redo change"
          title="Redo"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white/90 text-slate-700 border border-slate-200/90 shadow-xs hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">redo</mat-icon>
          <span class="hidden lg:inline">Redo</span>
        </button>

        <button
          type="button"
          (click)="store.randomize()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/90 text-slate-700 border border-slate-200/90 shadow-xs hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">casino</mat-icon>
          <span>Surprise Me</span>
        </button>

        <button
          type="button"
          (click)="store.resetToNusrat()"
          aria-label="Reset character to Nusrat preset"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white/90 text-slate-700 border border-slate-200/90 shadow-xs hover:bg-white hover:border-slate-300 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">restart_alt</mat-icon>
          <span class="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          (click)="store.toggleSound()"
          [attr.aria-label]="store.soundEnabled() ? 'Mute studio sounds' : 'Unmute studio sounds'"
          [attr.aria-pressed]="store.soundEnabled()"
          class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/90 text-slate-700 border border-slate-200/90 shadow-xs hover:bg-white hover:border-slate-300 transition-all shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">
            {{ store.soundEnabled() ? 'volume_up' : 'volume_off' }}
          </mat-icon>
        </button>

        <button
          type="button"
          (click)="store.openPlaza()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/90 text-slate-800 border border-slate-200/90 shadow-xs hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">groups</mat-icon>
          <span>Plaza ({{ store.plazaRoster().length }})</span>
        </button>

        <button
          type="button"
          (click)="store.saveToPlaza()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">save</mat-icon>
          <span>Save</span>
        </button>

        <button
          type="button"
          (click)="exportCard.emit()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white shadow-sm hover:bg-slate-800 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">download</mat-icon>
          <span class="hidden sm:inline">Export Card</span>
        </button>
      </div>
    </header>
  `,
})
export class StudioHeader {
  protected readonly store = inject(TriiStore);
  readonly exportCard = output<void>();
}
