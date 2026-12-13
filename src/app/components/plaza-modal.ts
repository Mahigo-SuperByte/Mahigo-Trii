import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { getFavoriteColorSwatch } from '../core/trii-logic';
import { TRII_REGIONS } from '../core/trii-presets';
import { TriiRegionCode } from '../core/trii-types';
import { TriiStore } from '../services/trii-store';
import { TriiAvatar } from './trii-avatar';
import { TriiFlag } from './trii-flag';

@Component({
  selector: 'app-plaza-modal',
  imports: [TriiAvatar, TriiFlag, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.plazaOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plaza-modal-title"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
        (click)="onBackdropClick($event)"
        (keydown.escape)="store.closePlaza()"
      >
        <div
          class="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#F1F5F9] rounded-3xl shadow-2xl border border-white/70 overflow-hidden"
        >
          <!-- Plaza Header -->
          <div class="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white border-b border-slate-200/80">
            <div>
              <h2 id="plaza-modal-title" class="font-display text-xl font-bold text-slate-900">
                Trii Plaza
              </h2>
              <p class="text-xs font-medium text-slate-500">
                Select any character to load into Geminii Trii · {{ store.plazaRoster().length }} saved
              </p>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="store.togglePlazaParty()"
                [attr.aria-pressed]="store.plazaPartyMode()"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap"
                [class.bg-amber-500]="store.plazaPartyMode()"
                [class.text-white]="store.plazaPartyMode()"
                [class.border-amber-500]="store.plazaPartyMode()"
                [class.bg-white]="!store.plazaPartyMode()"
                [class.text-slate-700]="!store.plazaPartyMode()"
                [class.border-slate-200]="!store.plazaPartyMode()"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">celebration</mat-icon>
                <span>{{ store.plazaPartyMode() ? 'Stop Dance Party' : 'Dance Party' }}</span>
              </button>

              <button
                type="button"
                (click)="store.saveAsNewToPlaza()"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">person_add</mat-icon>
                <span>Add Current</span>
              </button>

              <button
                type="button"
                (click)="store.closePlaza()"
                aria-label="Close Trii Plaza"
                class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">close</mat-icon>
              </button>
            </div>
          </div>

          <!-- Plaza Character Grid -->
          <div class="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (item of store.plazaRoster(); track item.id) {
              <div
                class="bg-white rounded-2xl p-3.5 border shadow-xs flex flex-col justify-between gap-2 transition-all hover:shadow-md"
                [class.border-[#4A90E2]]="item.id === store.character().id"
                [class.ring-2]="item.id === store.character().id"
                [class.ring-sky-200]="item.id === store.character().id"
                [class.border-slate-200]="item.id !== store.character().id"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <app-trii-flag [code]="item.regionCode" sizeClass="w-6 h-4" />
                    <div class="min-w-0">
                      <div class="font-display text-sm font-bold text-slate-900 truncate">
                        {{ item.name }}
                      </div>
                      <div class="text-[11px] text-slate-400 truncate">
                        {{ item.creator }} · {{ regionName(item.regionCode) }}
                      </div>
                    </div>
                  </div>
                  <span
                    class="w-3.5 h-3.5 rounded-sm shrink-0 ring-1 ring-black/10"
                    [style.backgroundColor]="favHex(item.favoriteColorId)"
                    aria-hidden="true"
                  ></span>
                </div>

                <!-- Mini Animated Avatar -->
                <div class="h-44 w-full flex items-center justify-center bg-slate-50/70 rounded-xl overflow-hidden">
                  <div class="w-32 h-40">
                    <app-trii-avatar
                      [character]="item"
                      [reaction]="store.plazaPartyMode() ? 'dance' : null"
                      [animateIdle]="store.plazaPartyMode()"
                      [showShadow]="false"
                    />
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    (click)="store.loadFromPlaza(item)"
                    class="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Edit in Studio
                  </button>
                  @if (store.plazaRoster().length > 1) {
                    <button
                      type="button"
                      (click)="store.deleteFromPlaza(item.id)"
                      [attr.aria-label]="'Delete ' + item.name + ' from Plaza'"
                      class="inline-flex items-center justify-center w-9 h-8 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                    >
                      <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">delete_outline</mat-icon>
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class PlazaModal {
  protected readonly store = inject(TriiStore);

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closePlaza();
    }
  }

  protected favHex(id: string): string {
    return getFavoriteColorSwatch(id).hex;
  }

  protected regionName(code: TriiRegionCode): string {
    return TRII_REGIONS[code]?.name ?? code;
  }
}
