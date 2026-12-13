import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { getFavoriteColorSwatch, getReactionGreeting } from '../core/trii-logic';
import { DEFAULT_NUSRAT, DEFAULT_TANVIR, TRII_REGIONS } from '../core/trii-presets';
import { TriiCharacter, TriiRegionCode } from '../core/trii-types';
import { TriiStore } from '../services/trii-store';
import { TriiAvatar } from './trii-avatar';
import { TriiFlag } from './trii-flag';

interface PlazaAgent {
  id: string;
  x: number; // % 10..90
  y: number; // % 26..84
  tx: number;
  ty: number;
  facingLeft: boolean;
  walking: boolean;
  bubble: string | null;
}

@Component({
  selector: 'app-plaza-modal',
  imports: [TriiAvatar, TriiFlag, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.plazaOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plaza-land-title"
        tabindex="-1"
        class="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#E0F2FE] overflow-hidden"
        (keydown.escape)="handleEscape()"
      >
        <!-- Top Plaza Land Command Bar -->
        <header class="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">park</mat-icon>
            </div>
            <div>
              <h2 id="plaza-land-title" class="font-display text-lg font-bold text-slate-900 leading-tight">
                Trii Plaza Land
              </h2>
              <p class="text-[11px] font-medium text-slate-500">
                @if (store.plazaRoster().length === 0) {
                  Empty Plaza · Create your first Mii to populate the courtyard
                } @else {
                  {{ store.plazaRoster().length }} Miis living in Plaza (Saved in IndexedDB)
                }
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="store.openCreateChooser()"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">person_add</mat-icon>
              <span>Create Mii</span>
            </button>

            @if (store.plazaRoster().length > 0) {
              <button
                type="button"
                (click)="whistleGather()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-sky-50 cursor-pointer whitespace-nowrap"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">campaign</mat-icon>
                <span>Whistle Gather</span>
              </button>

              <button
                type="button"
                (click)="store.togglePlazaParty()"
                [attr.aria-pressed]="store.plazaPartyMode()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap"
                [class.bg-amber-500]="store.plazaPartyMode()"
                [class.text-white]="store.plazaPartyMode()"
                [class.border-amber-500]="store.plazaPartyMode()"
                [class.bg-white]="!store.plazaPartyMode()"
                [class.text-slate-700]="!store.plazaPartyMode()"
                [class.border-slate-200]="!store.plazaPartyMode()"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">celebration</mat-icon>
                <span>{{ store.plazaPartyMode() ? 'Stop Dance' : 'Dance Party' }}</span>
              </button>

              <button
                type="button"
                (click)="store.spawnVisitorToPlaza()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">auto_awesome</mat-icon>
                <span>+ Visitor</span>
              </button>

              <button
                type="button"
                (click)="mingleRandomPair()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer whitespace-nowrap shadow-2xs"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">favorite</mat-icon>
                <span>Mii Mingle</span>
              </button>
            }

            <label class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">upload</mat-icon>
              <span>Import .cti</span>
              <input type="file" accept=".cti" (change)="onImportCti($event)" class="sr-only" />
            </label>

            <button
              type="button"
              (click)="store.openSettings()"
              class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">tune</mat-icon>
              <span class="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              (click)="store.closePlaza()"
              class="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">edit</mat-icon>
              <span>Mii Studio</span>
            </button>
          </div>
        </header>

        <!-- Living Wii Mii Channel Courtyard Land -->
        <div
          class="relative flex-1 w-full overflow-hidden select-none"
          (pointermove)="onLawnPointerMove($event)"
          (pointerup)="onLawnPointerUp()"
          data-testid="plaza-land"
        >
          <!-- Scenic Sky Clouds -->
          <div class="pointer-events-none absolute top-6 left-[8%] w-36 h-12 rounded-full bg-white/75 blur-[1px]" aria-hidden="true"></div>
          <div class="pointer-events-none absolute top-12 right-[12%] w-44 h-14 rounded-full bg-white/70 blur-[1px]" aria-hidden="true"></div>
          <div class="pointer-events-none absolute top-4 left-[46%] w-28 h-10 rounded-full bg-white/60 blur-[1px]" aria-hidden="true"></div>

          <!-- Distant Rolling Emerald Hills -->
          <svg viewBox="0 0 1200 320" preserveAspectRatio="none" class="pointer-events-none absolute bottom-[52%] left-0 w-full h-[30%]" aria-hidden="true">
            <path d="M0,220 Q280,100 560,185 T1200,150 L1200,320 L0,320 Z" fill="#86EFAC" opacity="0.65" />
            <path d="M0,250 Q380,150 720,210 T1200,190 L1200,320 L0,320 Z" fill="#4ADE80" opacity="0.7" />
          </svg>

          <!-- Sunlit Green Lawn & Stone Courtyard Floor -->
          <div
            class="absolute inset-x-0 bottom-0 top-[28%] bg-gradient-to-b from-[#6EE7B7] via-[#86EFAC] to-[#A7F3D0]"
            aria-hidden="true"
          >
            <!-- Central Cobblestone Courtyard Circle -->
            <div class="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[min(78vw,680px)] h-[min(46vh,340px)] rounded-[50%] bg-[#E2E8F0]/90 border-8 border-[#F8FAFC]/80 shadow-inner"></div>
            <div class="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[110px] h-[64px] rounded-[50%] bg-[#CBD5E1] border-4 border-white/80 flex items-center justify-center">
              <span class="font-display text-[10px] font-bold tracking-widest uppercase text-slate-500">Trii</span>
            </div>

            <!-- Decorative Courtyard Trees -->
            <div class="absolute left-8 top-6 w-14 h-20 opacity-85">
              <div class="w-12 h-12 mx-auto rounded-full bg-emerald-600 shadow-sm"></div>
              <div class="w-3 h-8 mx-auto -mt-1 bg-amber-800 rounded-b"></div>
            </div>
            <div class="absolute right-10 top-10 w-14 h-20 opacity-85">
              <div class="w-12 h-12 mx-auto rounded-full bg-emerald-700 shadow-sm"></div>
              <div class="w-3 h-8 mx-auto -mt-1 bg-amber-800 rounded-b"></div>
            </div>
          </div>

          <!-- EMPTY PLAZA STARTUP CALLOUT (No Miis Yet!) -->
          @if (store.plazaRoster().length === 0 && !store.showCreateChooser()) {
            <div class="relative z-20 h-full flex items-center justify-center p-4">
              <div class="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl p-7 shadow-2xl border border-white text-center flex flex-col items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <mat-icon class="!text-[34px] !w-[34px] !h-[34px]">emoji_people</mat-icon>
                </div>
                <div>
                  <h3 class="font-display text-2xl font-bold text-slate-900">
                    Welcome to Trii Plaza!
                  </h3>
                  <p class="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Your Plaza courtyard is empty right now. Create your first Mii to bring Geminii Trii to life — saved automatically in IndexedDB.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="empty-create-mii-btn"
                  (click)="store.openCreateChooser()"
                  class="w-full py-3.5 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-display font-bold text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.02]"
                >
                  <mat-icon class="!text-[22px] !w-[22px] !h-[22px]">person_add</mat-icon>
                  <span>Create Mii</span>
                </button>
              </div>
            </div>
          }

          <!-- MALE (TANVIR) OR FEMALE (NUSRAT) STARTER CHOOSER -->
          @if (store.showCreateChooser()) {
            <div class="relative z-30 h-full flex items-center justify-center p-4 bg-slate-900/45">
              <div class="max-w-2xl w-full bg-white rounded-3xl p-6 shadow-2xl border border-white flex flex-col gap-5">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="font-display text-xl font-bold text-slate-900">
                      Choose Your Starter Mii
                    </h3>
                    <p class="text-xs text-slate-500">
                      Pick Male (Tanvir) or Female (Nusrat) to enter the Mii Maker Studio
                    </p>
                  </div>
                  <button
                    type="button"
                    (click)="store.closeCreateChooser()"
                    aria-label="Cancel starter picker"
                    class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
                  </button>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Male (Tanvir) -->
                  <button
                    type="button"
                    data-testid="choose-male-tanvir"
                    (click)="store.createStarterMii('male')"
                    class="group rounded-2xl border-2 border-sky-200 hover:border-sky-500 bg-sky-50/40 hover:bg-sky-50 p-4 flex flex-col items-center gap-2 transition-all cursor-pointer"
                  >
                    <div class="w-32 h-44">
                      <app-trii-avatar [character]="tanvirPreset" [animateIdle]="false" [showShadow]="false" />
                    </div>
                    <div class="text-center">
                      <div class="font-display text-lg font-bold text-slate-900 group-hover:text-sky-700">
                        ♂ Male (Tanvir)
                      </div>
                      <div class="text-xs text-slate-500">
                        Warm, sporty starter · Customize everything
                      </div>
                    </div>
                  </button>

                  <!-- Female (Nusrat) -->
                  <button
                    type="button"
                    data-testid="choose-female-nusrat"
                    (click)="store.createStarterMii('female')"
                    class="group rounded-2xl border-2 border-emerald-200 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 p-4 flex flex-col items-center gap-2 transition-all cursor-pointer"
                  >
                    <div class="w-32 h-44">
                      <app-trii-avatar [character]="nusratPreset" [animateIdle]="false" [showShadow]="false" />
                    </div>
                    <div class="text-center">
                      <div class="font-display text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                        ♀ Female (Nusrat)
                      </div>
                      <div class="text-xs text-slate-500">
                        Cheerful classic starter · Customize everything
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- AUTONOMOUS WALKING MIIS ON THE PLAZA LAND -->
          @if (!store.showCreateChooser()) {
            @for (item of store.plazaRoster(); track item.id) {
              @let pos = getAgent(item.id);
              <div
                class="absolute -translate-x-1/2 -translate-y-full transition-[left,top] duration-700 ease-linear"
                [style.left.%]="pos.x"
                [style.top.%]="pos.y"
                [style.zIndex]="Math.round(pos.y * 10)"
              >
                <!-- Speech Bubble above walking Mii -->
                @if (pos.bubble) {
                  <div class="anim-bubble-pop mb-1 mx-auto max-w-[175px] px-2.5 py-1 rounded-xl bg-white shadow-md border border-slate-200 text-[11px] font-semibold text-slate-800 text-center whitespace-nowrap truncate">
                    {{ pos.bubble }}
                  </div>
                }

                <button
                  type="button"
                  (pointerdown)="startDragMii(item.id, $event)"
                  (click)="inspectMii(item)"
                  [attr.aria-label]="'Interact with ' + item.name"
                  class="group relative flex flex-col items-center cursor-grab active:cursor-grabbing focus:outline-none"
                >
                  <div
                    class="w-24 h-32 sm:w-28 sm:h-36 transition-transform duration-300"
                    [style.transform]="pos.facingLeft ? 'scaleX(-1)' : 'scaleX(1)'"
                    [class.anim-plaza-walk]="pos.walking && !store.plazaPartyMode()"
                  >
                    <app-trii-avatar
                      [character]="item"
                      [reaction]="store.plazaPartyMode() ? 'dance' : null"
                      [animateIdle]="false"
                    />
                  </div>
                  <span
                    class="-mt-2 px-2 py-0.5 rounded-lg bg-white/95 border border-slate-200 shadow-xs text-[11px] font-bold text-slate-800 flex items-center gap-1"
                  >
                    <span class="w-2 h-2 rounded-full" [style.backgroundColor]="favHex(item.favoriteColorId)"></span>
                    <span>{{ item.name }}</span>
                    @if (item.friendIds && item.friendIds.length > 0) {
                      <span class="text-[10px] text-rose-500 font-bold flex items-center gap-0.5 ml-0.5" title="Friends">
                        <mat-icon class="!text-[11px] !w-[11px] !h-[11px] text-rose-500">favorite</mat-icon>
                        <span>{{ item.friendIds.length }}</span>
                      </span>
                    }
                  </span>
                </button>
              </div>
            }
          }

          <!-- Selected Resident Dock Card -->
          @if (selectedResident(); as resident) {
            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,470px)] bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-slate-200 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <app-trii-flag [code]="resident.regionCode" sizeClass="w-7 h-5" />
                <div class="min-w-0">
                  <div class="font-display text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                    <span>{{ resident.name }}</span>
                    @if (resident.friendIds && resident.friendIds.length > 0) {
                      <span class="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold shrink-0">
                        <mat-icon class="!text-[10px] !w-[10px] !h-[10px]">favorite</mat-icon>
                        <span>{{ resident.friendIds.length }} {{ resident.friendIds.length === 1 ? 'Friend' : 'Friends' }}</span>
                      </span>
                    }
                  </div>
                  <div class="text-[11px] text-slate-500 truncate">{{ resident.gender }} · {{ regionName(resident.regionCode) }}</div>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  (click)="mingleResident(resident)"
                  class="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 flex items-center gap-1 cursor-pointer"
                >
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">favorite</mat-icon>
                  <span>Mingle</span>
                </button>
                <button
                  type="button"
                  (click)="sayHi(resident)"
                  class="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  Talk
                </button>
                <button
                  type="button"
                  (click)="editResident(resident)"
                  class="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  (click)="removeResident(resident.id)"
                  [attr.aria-label]="'Remove ' + resident.name"
                  class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center cursor-pointer"
                >
                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">delete_outline</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class PlazaModal implements OnInit, OnDestroy {
  protected readonly store = inject(TriiStore);
  protected readonly nusratPreset = DEFAULT_NUSRAT;
  protected readonly tanvirPreset = DEFAULT_TANVIR;
  protected readonly Math = Math;

  protected readonly agents = signal<Record<string, PlazaAgent>>({});
  protected readonly selectedResidentId = signal<string | null>(null);

  protected readonly selectedResident = computed(() => {
    const id = this.selectedResidentId();
    if (!id) return null;
    return this.store.plazaRoster().find((m) => m.id === id) ?? null;
  });

  private wanderTimer: ReturnType<typeof setInterval> | null = null;
  private draggingId: string | null = null;

  constructor() {
    effect(() => {
      const roster = this.store.plazaRoster();
      this.agents.update((prev) => {
        const next: Record<string, PlazaAgent> = {};
        roster.forEach((m, idx) => {
          if (prev[m.id]) {
            next[m.id] = prev[m.id];
          } else {
            const angle = idx * 2.25 + 0.35;
            const x = 50 + Math.cos(angle) * (22 + (idx % 3) * 7);
            const y = 62 + Math.sin(angle) * 10;
            next[m.id] = {
              id: m.id,
              x,
              y,
              tx: x,
              ty: y,
              facingLeft: idx % 2 === 1,
              walking: false,
              bubble: null,
            };
          }
        });
        return next;
      });
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.wanderTimer = setInterval(() => this.stepWander(), 1600);
    }
  }

  ngOnDestroy(): void {
    if (this.wanderTimer) clearInterval(this.wanderTimer);
  }

  protected handleEscape(): void {
    if (this.store.showCreateChooser()) {
      this.store.closeCreateChooser();
    } else if (this.store.plazaRoster().length > 0) {
      this.store.closePlaza();
    }
  }

  protected getAgent(id: string): PlazaAgent {
    return (
      this.agents()[id] ?? {
        id,
        x: 50,
        y: 62,
        tx: 50,
        ty: 62,
        facingLeft: false,
        walking: false,
        bubble: null,
      }
    );
  }

  protected whistleGather(): void {
    const roster = this.store.plazaRoster();
    this.agents.update((cur) => {
      const next = { ...cur };
      roster.forEach((m, idx) => {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        const x = 30 + col * 10;
        const y = 52 + row * 12;
        next[m.id] = {
          ...(cur[m.id] ?? this.getAgent(m.id)),
          x,
          y,
          tx: x,
          ty: y,
          walking: false,
          facingLeft: false,
          bubble: 'Ready!',
        };
      });
      return next;
    });
  }

  protected startDragMii(id: string, event: PointerEvent): void {
    this.draggingId = id;
    event.stopPropagation();
  }

  protected onLawnPointerMove(event: PointerEvent): void {
    if (!this.draggingId) return;
    const container = event.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(38, Math.min(90, ((event.clientY - rect.top) / rect.height) * 100));
    const id = this.draggingId;
    this.agents.update((cur) => ({
      ...cur,
      [id]: { ...(cur[id] ?? this.getAgent(id)), x, y, tx: x, ty: y, walking: false },
    }));
  }

  protected onLawnPointerUp(): void {
    if (this.draggingId) {
      const draggedId = this.draggingId;
      const draggedAgent = this.agents()[draggedId];
      if (draggedAgent) {
        // Check proximity to another Mii on lawn for drag-and-drop mingle
        const roster = this.store.plazaRoster();
        const other = roster.find((m) => {
          if (m.id === draggedId) return false;
          const otherAgent = this.agents()[m.id];
          if (!otherAgent) return false;
          const dx = draggedAgent.x - otherAgent.x;
          const dy = draggedAgent.y - otherAgent.y;
          return Math.hypot(dx, dy) < 13;
        });

        if (other) {
          this.mingleSpecificPair(draggedId, other.id);
        }
      }
    }
    this.draggingId = null;
  }

  protected mingleSpecificPair(idA: string, idB: string): void {
    const roster = this.store.plazaRoster();
    const miiA = roster.find((m) => m.id === idA);
    const miiB = roster.find((m) => m.id === idB);
    if (!miiA || !miiB || idA === idB) return;

    // Move both towards each other in the cobblestone courtyard
    this.agents.update((cur) => ({
      ...cur,
      [idA]: {
        ...(cur[idA] ?? this.getAgent(idA)),
        x: 45,
        y: 60,
        tx: 45,
        ty: 60,
        facingLeft: false,
        walking: true,
      },
      [idB]: {
        ...(cur[idB] ?? this.getAgent(idB)),
        x: 55,
        y: 60,
        tx: 55,
        ty: 60,
        facingLeft: true,
        walking: true,
      },
    }));

    setTimeout(() => {
      this.agents.update((cur) => ({
        ...cur,
        [idA]: {
          ...(cur[idA] ?? this.getAgent(idA)),
          walking: false,
          bubble: `Hi ${miiB.name}! 💖`,
        },
        [idB]: {
          ...(cur[idB] ?? this.getAgent(idB)),
          walking: false,
          bubble: `Best buddies! 🌟`,
        },
      }));

      this.store.makePlazaFriends(idA, idB);
      this.store.speakText('Best friends forever!');

      setTimeout(() => {
        this.agents.update((cur) => ({
          ...cur,
          [idA]: cur[idA] ? { ...cur[idA], bubble: null } : cur[idA],
          [idB]: cur[idB] ? { ...cur[idB], bubble: null } : cur[idB],
        }));
      }, 3400);
    }, 700);
  }

  protected mingleRandomPair(): void {
    let roster = this.store.plazaRoster();
    if (roster.length < 2) {
      this.store.spawnVisitorToPlaza();
      roster = this.store.plazaRoster();
    }
    if (roster.length < 2) return;

    // Find two Miis that are not yet friends if possible
    let pair: [string, string] | null = null;
    for (let i = 0; i < roster.length; i++) {
      for (let j = i + 1; j < roster.length; j++) {
        const a = roster[i];
        const b = roster[j];
        if (!a.friendIds?.includes(b.id)) {
          pair = [a.id, b.id];
          break;
        }
      }
      if (pair) break;
    }

    if (!pair) {
      pair = [roster[0].id, roster[1].id];
    }

    this.mingleSpecificPair(pair[0], pair[1]);
  }

  protected mingleResident(resident: TriiCharacter): void {
    let roster = this.store.plazaRoster();
    if (roster.length < 2) {
      this.store.spawnVisitorToPlaza();
      roster = this.store.plazaRoster();
    }

    const others = roster.filter((m) => m.id !== resident.id);
    if (others.length === 0) return;

    const notYetFriend = others.find((m) => !resident.friendIds?.includes(m.id));
    const target = notYetFriend ?? others[0];
    this.mingleSpecificPair(resident.id, target.id);
  }

  protected inspectMii(char: TriiCharacter): void {
    this.selectedResidentId.set(char.id);
    this.sayHi(char);
  }

  protected sayHi(char: TriiCharacter): void {
    const line = getReactionGreeting(char);
    this.store.speakText(line);
    this.agents.update((cur) => ({
      ...cur,
      [char.id]: { ...(cur[char.id] ?? this.getAgent(char.id)), bubble: line },
    }));
    setTimeout(() => {
      this.agents.update((cur) =>
        cur[char.id] ? { ...cur, [char.id]: { ...cur[char.id], bubble: null } } : cur
      );
    }, 2600);
  }

  protected editResident(char: TriiCharacter): void {
    this.selectedResidentId.set(null);
    this.store.loadFromPlaza(char);
  }

  protected removeResident(id: string): void {
    this.selectedResidentId.set(null);
    this.store.deleteFromPlaza(id);
  }

  protected async onImportCti(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      await this.store.importCarryTriiFile(file);
      input.value = '';
    }
  }

  protected favHex(id: string): string {
    return getFavoriteColorSwatch(id).hex;
  }

  protected regionName(code: TriiRegionCode): string {
    return TRII_REGIONS[code]?.name ?? code;
  }

  private stepWander(): void {
    if (!this.store.plazaOpen() || this.store.plazaRoster().length === 0 || this.draggingId) {
      return;
    }
    this.agents.update((cur) => {
      const next = { ...cur };
      for (const id of Object.keys(next)) {
        if (Math.random() > 0.55) {
          next[id] = { ...next[id], walking: false };
          continue;
        }
        const nx = Math.max(12, Math.min(88, next[id].x + (Math.random() - 0.5) * 22));
        const ny = Math.max(40, Math.min(88, next[id].y + (Math.random() - 0.5) * 16));
        next[id] = {
          ...next[id],
          facingLeft: nx < next[id].x,
          x: nx,
          y: ny,
          tx: nx,
          ty: ny,
          walking: true,
        };
      }
      return next;
    });
  }
}
