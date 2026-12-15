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
import {
  getFavoriteColorSwatch,
  getPlazaSpeechSpec,
  linkMiiFriends,
} from '../core/trii-logic';
import { DEFAULT_NUSRAT, DEFAULT_TANVIR } from '../core/trii-presets';
import { TriiCharacter } from '../core/trii-types';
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
  inHouse: boolean;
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
        class="fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-700"
        [class.bg-gradient-to-b]="true"
        [class.from-[#0F172A]]="store.isNight()"
        [class.via-[#1E293B]]="store.isNight()"
        [class.to-[#334155]]="store.isNight()"
        [class.from-[#7DD3FC]]="!store.isNight()"
        [class.via-[#BAE6FD]]="!store.isNight()"
        [class.to-[#E0F2FE]]="!store.isNight()"
        (keydown.escape)="handleEscape()"
      >
        <!-- Top Plaza Land Command Bar -->
        <header class="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">park</mat-icon>
            </div>
            <div>
              <h2 id="plaza-land-title" class="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">
                Trii Plaza Land
              </h2>
              <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                @if (store.plazaRoster().length === 0) {
                  Empty Plaza · Create your first Mii to populate the courtyard
                } @else {
                  {{ store.plazaRoster().length }} Miis · Houses Placed on Ground · Drag Mii to House
                }
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- UTC Clock & Sun/Moon Night Toggle -->
            <button
              type="button"
              (click)="store.toggleNightMode()"
              [title]="'UTC time: ' + store.utcTime() + ' · Click to toggle Day/Night'"
              class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <mat-icon
                class="!text-[16px] !w-[16px] !h-[16px]"
                [class.text-amber-500]="!store.isNight()"
                [class.text-indigo-300]="store.isNight()"
              >
                {{ store.isNight() ? 'nights_stay' : 'wb_sunny' }}
              </mat-icon>
              <span>{{ store.utcTime() }} UTC</span>
            </button>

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
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-sky-50 cursor-pointer whitespace-nowrap"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">campaign</mat-icon>
                <span>Gather</span>
              </button>

              <button
                type="button"
                (click)="mingleRandomPair()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer whitespace-nowrap shadow-2xs"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">favorite</mat-icon>
                <span>Mingle</span>
              </button>

              <button
                type="button"
                (click)="store.spawnVisitorToPlaza()"
                class="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">auto_awesome</mat-icon>
                <span>+ Visitor</span>
              </button>
            }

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

        <!-- Living Wii Mii Channel Courtyard Land & Ground-Placed Houses -->
        <div
          class="relative flex-1 w-full overflow-hidden select-none"
          (pointermove)="onLawnPointerMove($event)"
          (pointerup)="onLawnPointerUp($event)"
          (pointercancel)="cancelDrag()"
          data-testid="plaza-land"
        >
          <!-- Scenic Sky Clouds or Stars -->
          @if (!store.isNight()) {
            <div class="pointer-events-none absolute top-6 left-[8%] w-36 h-12 rounded-full bg-white/75 blur-[1px]" aria-hidden="true"></div>
            <div class="pointer-events-none absolute top-12 right-[12%] w-44 h-14 rounded-full bg-white/70 blur-[1px]" aria-hidden="true"></div>
          } @else {
            <div class="pointer-events-none absolute top-8 left-[15%] w-2 h-2 rounded-full bg-yellow-100 animate-pulse"></div>
            <div class="pointer-events-none absolute top-14 left-[42%] w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
            <div class="pointer-events-none absolute top-6 right-[22%] w-2 h-2 rounded-full bg-yellow-200 animate-pulse"></div>
            <div class="pointer-events-none absolute top-16 right-[10%] w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
          }

          <!-- Sunlit / Moonlight Green Lawn & Courtyard Background -->
          <div
            class="absolute inset-x-0 bottom-0 top-[20%] transition-colors duration-700"
            [class.bg-gradient-to-b]="true"
            [class.from-[#34D399]]="!store.isNight()"
            [class.via-[#6EE7B7]]="!store.isNight()"
            [class.to-[#A7F3D0]]="!store.isNight()"
            [class.from-[#064E3B]]="store.isNight()"
            [class.via-[#065F46]]="store.isNight()"
            [class.to-[#047857]]="store.isNight()"
            aria-hidden="true"
          >
            <!-- Central Cobblestone Courtyard Circle -->
            <div class="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[min(82vw,720px)] h-[min(48vh,360px)] rounded-[50%] bg-[#E2E8F0]/90 dark:bg-slate-800/80 border-8 border-[#F8FAFC]/80 dark:border-slate-700 shadow-inner"></div>
            <div class="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[120px] h-[68px] rounded-[50%] bg-[#CBD5E1] dark:bg-slate-700 border-4 border-white/80 dark:border-slate-600 flex items-center justify-center">
              <span class="font-display text-[10px] font-bold tracking-widest uppercase text-slate-600 dark:text-slate-300">
                {{ store.isNight() ? '🌙 Sleeping' : 'Trii Plaza' }}
              </span>
            </div>
          </div>

          <!-- HOUSES & HOSPITAL PLACED FIRMLY ON THE PLAZA'S GROUND -->
          <div class="absolute bottom-6 inset-x-0 flex flex-wrap justify-center items-end gap-6 px-6 z-20 pointer-events-auto">
            @for (houseNum of uniqueHouses; track houseNum) {
              <div
                role="button"
                tabindex="0"
                [attr.data-house-num]="houseNum"
                (click)="openHouseForNumber(houseNum)"
                (keydown.enter)="openHouseForNumber(houseNum)"
                class="group relative w-36 h-28 bg-gradient-to-b from-amber-100 to-amber-200 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-2.5 shadow-xl border-4 border-amber-300 dark:border-slate-700 flex flex-col items-center justify-between cursor-pointer hover:scale-105 transition-transform"
                title="Drag Mii here to send them inside, or click to open interior room"
              >
                <!-- Roof -->
                <div class="absolute -top-4 w-40 h-8 bg-red-500 rounded-lg shadow-md border-2 border-red-600 flex items-center justify-center">
                  <span class="text-[10px] font-black text-white tracking-widest uppercase">House #{{ houseNum }}</span>
                </div>
                <!-- Windows & Door -->
                <div class="w-full flex justify-around mt-3">
                  <div class="w-7 h-7 bg-sky-200 dark:bg-sky-900 rounded border-2 border-amber-400"></div>
                  <div class="w-7 h-7 bg-sky-200 dark:bg-sky-900 rounded border-2 border-amber-400"></div>
                </div>
                <div class="w-7 h-10 bg-amber-800 rounded-t-lg border-2 border-amber-900 flex items-center justify-center">
                  <div class="w-1.5 h-1.5 rounded-full bg-amber-300 self-center"></div>
                </div>
                <div class="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                  {{ getHouseResidentsCount(houseNum) }} Residents inside
                </div>
              </div>
            }

            <!-- Placed Hospital Building on Ground -->
            <div
              role="button"
              tabindex="0"
              (click)="store.openHospital()"
              (keydown.enter)="store.openHospital()"
              class="group relative w-40 h-28 bg-gradient-to-b from-rose-100 to-rose-200 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-2.5 shadow-xl border-4 border-rose-300 dark:border-slate-700 flex flex-col items-center justify-between cursor-pointer hover:scale-105 transition-transform"
              title="Click to enter Hospital NICU"
            >
              <div class="absolute -top-4 w-44 h-8 bg-rose-600 rounded-lg shadow-md border-2 border-rose-700 flex items-center justify-center gap-1">
                <span class="text-white font-black text-xs">🏥 HOSPITAL</span>
              </div>
              <div class="w-full flex justify-center mt-3">
                <div class="w-8 h-8 bg-white text-rose-600 rounded-full flex items-center justify-center font-black shadow-inner">+</div>
              </div>
              <div class="w-8 h-10 bg-slate-700 rounded-t-lg border-2 border-slate-800"></div>
              <div class="text-[10px] font-bold text-rose-800 dark:text-rose-300">
                NICU Ward ({{ nicuBabiesCount }})
              </div>
            </div>
          </div>

          <!-- EMPTY PLAZA STARTUP CALLOUT -->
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
                    Your Plaza courtyard is empty right now. Create your first Mii to populate houses and start Tomodachi Life romances!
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

          <!-- STARTER CHOOSER -->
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
                      <div class="text-xs text-slate-500">Warm starter Mii</div>
                    </div>
                  </button>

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
                      <div class="text-xs text-slate-500">Cheerful starter Mii</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- AUTONOMOUS WALKING / SLEEPING MIIS ON PLAZA LAND -->
          @if (!store.showCreateChooser()) {
            @for (item of store.plazaRoster(); track item.id) {
              @let pos = getAgent(item.id);
              @let isDragging = draggingId === item.id;
              @if (!pos.inHouse) {
                <div
                  class="absolute -translate-x-1/2 -translate-y-full transition-[left,top] duration-700 ease-linear"
                  [style.left.%]="pos.x"
                  [style.top.%]="pos.y"
                  [style.zIndex]="Math.round(pos.y * 10)"
                >
                  <!-- Speech Bubble or Sleepy Zzz or Baby Crying Screams -->
                  @if (isDragging && item.isBaby) {
                    <div class="anim-bubble-pop mb-1 mx-auto max-w-[190px] px-2.5 py-1 rounded-xl bg-rose-600 text-white shadow-2xl text-[11px] font-black text-center truncate animate-bounce">
                      WAAAAAaa!! 😭🍼
                    </div>
                  } @else if (isDragging) {
                    <div class="anim-bubble-pop mb-1 mx-auto max-w-[190px] px-2.5 py-1 rounded-xl bg-rose-500 text-white shadow-lg text-[11px] font-bold text-center whitespace-nowrap">
                      Eeeek! Acrophobia! 😱
                    </div>
                  } @else if (store.isNight()) {
                    <div class="anim-bubble-pop mb-1 mx-auto px-2 py-0.5 rounded-lg bg-slate-800 text-indigo-200 shadow-md text-[10px] font-semibold text-center">
                      😴 Zzz...
                    </div>
                  } @else if (pos.bubble) {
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
                    <!-- Acrophobia Ground Shadow -->
                    @if (isDragging) {
                      <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-3 bg-slate-900/30 rounded-full blur-xs pointer-events-none scale-50"></div>
                    }

                    <div
                      class="w-24 h-32 sm:w-28 sm:h-36 transition-transform duration-300"
                      [class.anim-acrophobia]="isDragging"
                      [class.anim-plaza-walk]="!isDragging && !store.isNight() && pos.walking"
                      [style.transform]="pos.facingLeft ? 'scaleX(-1)' : 'scaleX(1)'"
                    >
                      <app-trii-avatar
                        [character]="item"
                        [expression]="isDragging ? 'surprised' : (store.isNight() ? 'sleepy' : (store.plazaPartyMode() ? 'laugh' : 'auto'))"
                        [reaction]="store.plazaPartyMode() ? 'dance' : null"
                        [isSpeaking]="speakingMiiId() === item.id"
                        [talkingMouthOpen]="store.speakingMouthOpen()"
                        [animateIdle]="false"
                      />
                    </div>
                    <span
                      class="-mt-2 px-2 py-0.5 rounded-lg bg-white/95 border border-slate-200 shadow-xs text-[11px] font-bold text-slate-800 flex items-center gap-1"
                    >
                      <span class="w-2 h-2 rounded-full" [style.backgroundColor]="favHex(item.favoriteColorId)"></span>
                      <span>{{ item.name }}</span>
                      @if (item.relationshipStatus === 'married') {
                        <span class="text-[10px] text-amber-600 font-bold" title="Married">💍</span>
                      } @else if (item.relationshipStatus === 'dating') {
                        <span class="text-[10px] text-rose-500 font-bold" title="Dating">💕</span>
                      }
                    </span>
                  </button>
                </div>
              }
            }
          }

          <!-- Selected Resident Dock Card -->
          @if (selectedResident(); as resident) {
            <div class="absolute top-3 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,520px)] bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-slate-200 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <app-trii-flag [code]="resident.regionCode" sizeClass="w-7 h-5" />
                <div class="min-w-0">
                  <div class="font-display text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                    <span>{{ resident.name }}</span>
                    @if (resident.houseNumber) {
                      <span class="px-1.5 py-0.2 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                        House #{{ resident.houseNumber }}
                      </span>
                    }
                  </div>
                  <div class="text-[11px] text-slate-500 truncate">
                    {{ resident.relationshipStatus }} · {{ resident.gender }}
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                @if (resident.relationshipStatus !== 'married') {
                  <button
                    type="button"
                    (click)="proposeMarriageModal(resident)"
                    class="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 flex items-center gap-1 cursor-pointer"
                  >
                    <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">favorite</mat-icon>
                    <span>Marry</span>
                  </button>
                }
                <button
                  type="button"
                  (click)="openHouseForNumber(resident.houseNumber || 1)"
                  class="px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-800 text-xs font-semibold hover:bg-sky-100 flex items-center gap-1 cursor-pointer"
                >
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">home</mat-icon>
                  <span>Home</span>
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
                  data-testid="dock-delete-mii-btn"
                  (click)="deleteMiiPrompt(resident)"
                  title="Delete Mii from Trii Plaza"
                  class="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 flex items-center gap-1 cursor-pointer"
                >
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">delete</mat-icon>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- HOUSE INTERIOR MODAL (Contains Furniture, Interior, and Resident Miis) -->
      @if (store.houseModalResident(); as houseResident) {
        <div
          role="dialog"
          aria-modal="true"
          class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          (click)="onHouseModalBackdrop($event)"
          (keydown.escape)="store.closeHouse()"
          tabindex="0"
        >
          <div class="w-full max-w-xl bg-gradient-to-b from-amber-50 to-amber-100 dark:from-slate-900 dark:to-slate-950 rounded-3xl shadow-2xl border-4 border-amber-300 dark:border-slate-800 overflow-hidden flex flex-col">
            <!-- Room Header & Wallpaper -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-amber-200 dark:border-slate-800 bg-amber-200/80 dark:bg-slate-800">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
                  <mat-icon class="!text-[22px] !w-[22px] !h-[22px]">weekend</mat-icon>
                </div>
                <div>
                  <h3 class="font-display text-base font-bold text-slate-900 dark:text-white">
                    House #{{ houseResident.houseNumber || 1 }} Cozy Interior
                  </h3>
                  <p class="text-xs text-slate-600 dark:text-slate-400">Tomodachi Life Room with Furniture &amp; Residents</p>
                </div>
              </div>
              <button
                type="button"
                (click)="store.closeHouse()"
                class="w-8 h-8 rounded-xl bg-amber-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <mat-icon class="!text-[18px]">close</mat-icon>
              </button>
            </div>

            <!-- Room Interior Scene with Furniture (Bed, Lamp, Table, Window, Rug) -->
            <div class="relative p-6 flex flex-col gap-6 min-h-[320px] bg-gradient-to-b from-amber-50/50 to-amber-100/60 dark:from-slate-900 dark:to-slate-900">
              <!-- Background Room Furniture Wallpaper -->
              <div class="absolute top-4 left-6 w-20 h-24 bg-sky-200 dark:bg-sky-950 rounded-lg border-4 border-amber-300 dark:border-slate-700 shadow-inner flex items-center justify-center opacity-80" aria-hidden="true">
                <div class="w-full h-0.5 bg-amber-400"></div>
                <div class="absolute h-full w-0.5 bg-amber-400"></div>
              </div>
              <div class="absolute top-6 right-8 w-16 h-28 bg-amber-200 dark:bg-slate-800 rounded-t-xl border-4 border-amber-300 dark:border-slate-700 flex flex-col items-center justify-end p-2 opacity-90" aria-hidden="true">
                <div class="w-8 h-12 bg-amber-400 rounded-t-lg"></div>
              </div>

              <div class="relative z-10 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                Residents chilling in Living Room:
              </div>

              <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                @for (resident of getResidentsInHouse(houseResident.houseNumber || 1); track resident.id) {
                  <div class="p-4 rounded-2xl bg-white/95 dark:bg-slate-800/90 border-2 border-amber-200 dark:border-slate-700 shadow-lg flex items-center gap-4">
                    <div class="w-16 h-20 shrink-0">
                      <app-trii-avatar
                        [character]="resident"
                        [isSpeaking]="speakingMiiId() === resident.id"
                        [talkingMouthOpen]="store.speakingMouthOpen()"
                        [animateIdle]="true"
                        [showShadow]="false"
                      />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="font-display font-bold text-sm text-slate-900 dark:text-white truncate">{{ resident.name }}</div>
                      <div class="text-[11px] text-slate-500 capitalize">{{ resident.relationshipStatus }}</div>
                      @if (resident.isBaby) {
                        <span class="inline-block mt-1 px-1.5 py-0.2 rounded bg-pink-100 text-pink-800 text-[10px] font-bold">Baby 🍼</span>
                      }
                    </div>
                    <div class="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        (click)="sayHi(resident)"
                        [attr.aria-label]="'Talk to ' + resident.name"
                        class="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                      >
                        Talk
                      </button>
                      <button
                        type="button"
                        (click)="deleteMiiPrompt(resident)"
                        [attr.aria-label]="'Delete ' + resident.name"
                        title="Delete from Trii Plaza"
                        class="px-2 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <mat-icon class="!text-[13px] !w-[13px] !h-[13px]">delete</mat-icon>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                }
              </div>

              <!-- Room Rug & Table Furniture -->
              <div class="absolute bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-amber-200/80 dark:bg-slate-800/80 rounded-full blur-[1px]" aria-hidden="true"></div>
            </div>

            <!-- Footer Actions -->
            <div class="px-6 py-3 bg-amber-100 dark:bg-slate-800 border-t border-amber-200 dark:border-slate-700 flex justify-end gap-2">
              @if (houseResident.spouseId) {
                <button
                  type="button"
                  (click)="openHospitalForBaby()"
                  class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <mat-icon class="!text-[16px]">child_friendly</mat-icon>
                  <span>Have Baby in Hospital NICU 🍼</span>
                </button>
              }
              <button
                type="button"
                (click)="store.closeHouse()"
                class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Close Room
              </button>
            </div>
          </div>
        </div>
      }

      <!-- HOSPITAL NICU MODAL -->
      @if (store.hospitalOpen()) {
        <div
          role="dialog"
          aria-modal="true"
          class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          (click)="onHospitalModalBackdrop($event)"
          (keydown.escape)="store.closeHospital()"
          tabindex="0"
        >
          <div class="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-rose-50/80 dark:bg-slate-800">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                  <mat-icon class="!text-[22px] !w-[22px] !h-[22px]">local_hospital</mat-icon>
                </div>
                <div>
                  <h3 class="font-display text-base font-bold text-slate-900 dark:text-white">
                    Plaza Hospital &amp; NICU Nursery
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Newborn Baby Care &amp; Maternity Ward</p>
                </div>
              </div>
              <button
                type="button"
                (click)="store.closeHospital()"
                class="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <mat-icon class="!text-[18px]">close</mat-icon>
              </button>
            </div>

            <div class="p-6 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
              <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Babies in NICU Incubators:</div>
              @if (nicuBabies.length === 0) {
                <div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 text-center text-slate-500 text-sm">
                  No babies in the NICU right now. Marry a couple in Plaza to have a newborn baby! 🍼
                </div>
              } @else {
                <div class="flex flex-col gap-3">
                  @for (baby of nicuBabies; track baby.id) {
                    <div class="p-4 rounded-2xl bg-rose-50/60 dark:bg-slate-800 border border-rose-200 dark:border-slate-700 flex items-center justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <div class="w-14 h-18">
                          <app-trii-avatar [character]="baby" [animateIdle]="false" [showShadow]="false" />
                        </div>
                        <div>
                          <div class="font-display font-bold text-sm text-slate-900 dark:text-white">{{ baby.name }}</div>
                          <div class="text-[11px] text-slate-500">Born: {{ baby.babyBirthDate }}</div>
                          <div class="text-[10px] text-rose-600 font-semibold mt-0.5">❤️ Vitals Stable · Incubator Active</div>
                        </div>
                      </div>
                      <div class="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          (click)="store.dischargeBaby(baby.id)"
                          class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Discharge Home 🏡
                        </button>
                        <button
                          type="button"
                          (click)="deleteMiiPrompt(baby)"
                          [attr.aria-label]="'Delete baby ' + baby.name"
                          class="px-3 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <mat-icon class="!text-[13px] !w-[13px] !h-[13px]">delete</mat-icon>
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              @if (marriedCouples.length > 0) {
                <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                  <div class="text-xs font-bold text-slate-700 dark:text-slate-300">Married Couples Ready for Baby:</div>
                  <div class="flex flex-wrap gap-2">
                    @for (couple of marriedCouples; track couple.idA) {
                      <button
                        type="button"
                        (click)="birthBabyForCouple(couple.idA, couple.idB)"
                        class="px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <mat-icon class="!text-[16px]">child_friendly</mat-icon>
                        <span>Baby for {{ couple.nameA }} &amp; {{ couple.nameB }} 🍼</span>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- CUSTOM DELETE CONFIRMATION DIALOG -->
        @if (confirmDeleteTarget; as target) {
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
                  (click)="confirmDeleteTarget = null"
                  class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  (click)="executeDeleteMii(target)"
                  class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shadow-md cursor-pointer"
                >
                  Delete Mii
                </button>
              </div>
            </div>
          </div>
        }
      }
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
  protected readonly speakingMiiId = signal<string | null>(null);
  protected draggingId: string | null = null;
  private pendingDragId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private suppressNextClick = false;
  private speakClearTimer: ReturnType<typeof setTimeout> | null = null;
  private bubbleClearTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly selectedResident = computed(() => {
    const id = this.selectedResidentId();
    if (!id) return null;
    return this.store.plazaRoster().find((m) => m.id === id) ?? null;
  });

  protected get uniqueHouses(): number[] {
    const roster = this.store.plazaRoster();
    const set = new Set<number>();
    roster.forEach((m) => set.add(m.houseNumber || 1));
    return Array.from(set).sort((a, b) => a - b);
  }

  protected get nicuBabies(): TriiCharacter[] {
    return this.store.plazaRoster().filter((m) => m.isBaby && m.inNicu);
  }

  protected get nicuBabiesCount(): number {
    return this.nicuBabies.length;
  }

  protected get marriedCouples(): { idA: string; idB: string; nameA: string; nameB: string }[] {
    const roster = this.store.plazaRoster();
    const couples: { idA: string; idB: string; nameA: string; nameB: string }[] = [];
    const seen = new Set<string>();

    for (const m of roster) {
      if (m.relationshipStatus === 'married' && m.spouseId && !seen.has(m.id) && !seen.has(m.spouseId)) {
        const spouse = roster.find((s) => s.id === m.spouseId);
        if (spouse) {
          seen.add(m.id);
          seen.add(spouse.id);
          couples.push({ idA: m.id, idB: spouse.id, nameA: m.name, nameB: spouse.name });
        }
      }
    }
    return couples;
  }

  private wanderTimer: ReturnType<typeof setInterval> | null = null;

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
              inHouse: false,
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
    if (this.speakClearTimer) clearTimeout(this.speakClearTimer);
    if (this.bubbleClearTimer) clearTimeout(this.bubbleClearTimer);
  }

  protected handleEscape(): void {
    if (this.store.showCreateChooser()) {
      this.store.closeCreateChooser();
    } else if (this.store.hospitalOpen()) {
      this.store.closeHospital();
    } else if (this.store.houseModalResident()) {
      this.store.closeHouse();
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
        inHouse: false,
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
          bubble: storeNightBubble(this.store.isNight()),
          inHouse: false,
        };
      });
      return next;
    });
  }

  protected startDragMii(id: string, event: PointerEvent): void {
    this.pendingDragId = id;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.suppressNextClick = false;
    event.stopPropagation();
  }

  protected onLawnPointerMove(event: PointerEvent): void {
    if (!this.draggingId && this.pendingDragId) {
      const dist = Math.hypot(event.clientX - this.dragStartX, event.clientY - this.dragStartY);
      if (dist < 5) return;
      this.draggingId = this.pendingDragId;
      this.suppressNextClick = true;
      const draggedMii = this.store.plazaRoster().find((m) => m.id === this.draggingId);
      if (draggedMii?.isBaby) {
        this.store.playBabyCryAudio();
      } else if (draggedMii) {
        const spec = getPlazaSpeechSpec(draggedMii, this.store.character().voice, 'Eeeek! Acrophobia!');
        const timing = this.store.speakText(spec.text, spec.voice, true);
        this.triggerSpeakingIndicator(draggedMii.id, timing.totalDurationMs);
      }
    }
    if (!this.draggingId) return;
    const container = event.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(38, Math.min(90, ((event.clientY - rect.top) / rect.height) * 100));
    const id = this.draggingId;
    this.agents.update((cur) => ({
      ...cur,
      [id]: { ...(cur[id] ?? this.getAgent(id)), x, y, tx: x, ty: y, walking: false, inHouse: false },
    }));
  }

  protected onLawnPointerUp(event: PointerEvent): void {
    if (this.draggingId) {
      const targetEl = document.elementFromPoint(event.clientX, event.clientY);
      const houseEl = targetEl?.closest('[data-house-num]') as HTMLElement | null;
      if (houseEl) {
        const houseNumStr = houseEl.getAttribute('data-house-num');
        if (houseNumStr) {
          const houseNum = parseInt(houseNumStr, 10);
          const roster = this.store.plazaRoster();
          const draggedMii = roster.find((m) => m.id === this.draggingId);
          if (draggedMii) {
            const updated = roster.map((m) => (m.id === draggedMii.id ? { ...m, houseNumber: houseNum } : m));
            this.store.plazaRoster.set(updated);
            this.agents.update((cur) => ({
              ...cur,
              [draggedMii.id]: { ...(cur[draggedMii.id] ?? this.getAgent(draggedMii.id)), inHouse: true },
            }));
            this.store.playChimeAudio();
            this.store.showBanner(`${draggedMii.name} went inside House #${houseNum}! 🏡`);
          }
        }
      } else {
        const curAgents = this.agents();
        const draggedAgent = curAgents[this.draggingId];
        if (draggedAgent) {
          for (const [otherId, otherAgent] of Object.entries(curAgents)) {
            if (otherId !== this.draggingId && !otherAgent.inHouse) {
              const dist = Math.hypot(otherAgent.x - draggedAgent.x, otherAgent.y - draggedAgent.y);
              if (dist < 12) {
                const { roster: updatedRoster } = linkMiiFriends(this.store.plazaRoster(), this.draggingId, otherId);
                this.store.plazaRoster.set(updatedRoster);
                this.store.playChimeAudio();
                const roster = this.store.plazaRoster();
                const miiA = roster.find((m) => m.id === this.draggingId);
                const miiB = roster.find((m) => m.id === otherId);
                if (miiA && miiB) {
                  this.store.showBanner(`${miiA.name} and ${miiB.name} are now best friends! 🤝✨`);
                  this.agents.update((cur) => ({
                    ...cur,
                    [miiA.id]: { ...cur[miiA.id], bubble: 'Best Friends! 🤝' },
                    [miiB.id]: { ...cur[miiB.id], bubble: 'Best Friends! 🤝' },
                  }));
                  setTimeout(() => {
                    this.agents.update((cur) => ({
                      ...cur,
                      [miiA.id]: { ...cur[miiA.id], bubble: null },
                      [miiB.id]: { ...cur[miiB.id], bubble: null },
                    }));
                  }, 3000);
                }
                break;
              }
            }
          }
        }
      }
    }
    this.draggingId = null;
    this.pendingDragId = null;
    if (this.suppressNextClick) {
      setTimeout(() => {
        this.suppressNextClick = false;
      }, 60);
    }
  }

  protected cancelDrag(): void {
    this.draggingId = null;
    this.pendingDragId = null;
    this.suppressNextClick = false;
  }

  protected mingleRandomPair(): void {
    let roster = this.store.plazaRoster();
    if (roster.length < 2) {
      this.store.spawnVisitorToPlaza();
      roster = this.store.plazaRoster();
    }
    if (roster.length < 2) return;
    const a = roster[0];
    const b = roster[1];
    this.store.triggerLoveConfession(a.id, b.id);
  }

  protected proposeMarriageModal(resident: TriiCharacter): void {
    if (!resident.spouseId && resident.crushId) {
      this.store.triggerMarriage(resident.id, resident.crushId);
    } else {
      const roster = this.store.plazaRoster();
      const other = roster.find((m) => m.id !== resident.id && m.relationshipStatus !== 'married');
      if (other) {
        this.store.triggerMarriage(resident.id, other.id);
      } else {
        this.store.showBanner('No eligible Mii available for marriage!');
      }
    }
  }

  protected openHouseForNumber(houseNum: number): void {
    const roster = this.store.plazaRoster();
    const res = roster.find((m) => (m.houseNumber || 1) === houseNum) ?? roster[0];
    if (res) {
      this.store.openHouse(res);
    }
  }

  protected getResidentsInHouse(houseNum: number): TriiCharacter[] {
    return this.store.plazaRoster().filter((m) => (m.houseNumber || 1) === houseNum);
  }

  protected getHouseResidentsCount(houseNum: number): number {
    return this.getResidentsInHouse(houseNum).length;
  }

  protected openHospitalForBaby(): void {
    this.store.closeHouse();
    this.store.openHospital();
  }

  protected birthBabyForCouple(idA: string, idB: string): void {
    this.store.birthBabyInNicu(idA, idB);
  }

  protected inspectMii(char: TriiCharacter): void {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    this.selectedResidentId.set(char.id);
    this.sayHi(char);
  }

  protected sayHi(char: TriiCharacter): void {
    const spec = getPlazaSpeechSpec(char, this.store.character().voice);
    const timing = this.store.speakText(spec.text, spec.voice, true);
    this.triggerSpeakingIndicator(char.id, timing.totalDurationMs);

    this.agents.update((cur) => {
      const next = { ...cur };
      for (const key of Object.keys(next)) {
        if (key !== char.id && next[key].bubble) {
          next[key] = { ...next[key], bubble: null };
        }
      }
      next[char.id] = { ...(cur[char.id] ?? this.getAgent(char.id)), bubble: spec.text };
      return next;
    });
    if (this.bubbleClearTimer) clearTimeout(this.bubbleClearTimer);
    this.bubbleClearTimer = setTimeout(() => {
      this.agents.update((cur) =>
        cur[char.id] ? { ...cur, [char.id]: { ...cur[char.id], bubble: null } } : cur
      );
    }, 2600);
  }

  private triggerSpeakingIndicator(id: string, durationMs: number): void {
    this.speakingMiiId.set(id);
    if (this.speakClearTimer) clearTimeout(this.speakClearTimer);
    this.speakClearTimer = setTimeout(() => {
      if (this.speakingMiiId() === id) {
        this.speakingMiiId.set(null);
      }
    }, Math.max(480, durationMs));
  }

  protected confirmDeleteTarget: TriiCharacter | null = null;

  protected editResident(char: TriiCharacter): void {
    this.selectedResidentId.set(null);
    this.store.loadFromPlaza(char);
  }

  protected deleteMiiPrompt(char: TriiCharacter): void {
    this.confirmDeleteTarget = char;
  }

  protected executeDeleteMii(char: TriiCharacter): void {
    this.confirmDeleteTarget = null;
    if (this.selectedResidentId() === char.id) {
      this.selectedResidentId.set(null);
    }
    if (this.speakingMiiId() === char.id) {
      this.speakingMiiId.set(null);
    }
    this.agents.update((cur) => {
      const next = { ...cur };
      delete next[char.id];
      return next;
    });
    this.store.deleteFromPlaza(char.id);
    this.store.showBanner(`Deleted "${char.name}" from Trii Plaza.`);

    const houseResident = this.store.houseModalResident();
    if (
      houseResident &&
      (houseResident.id === char.id ||
        this.getResidentsInHouse(houseResident.houseNumber || 1).length === 0)
    ) {
      this.store.closeHouse();
    }
  }

  protected onHouseModalBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeHouse();
    }
  }

  protected onHospitalModalBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.store.closeHospital();
    }
  }

  protected favHex(id: string): string {
    return getFavoriteColorSwatch(id).hex;
  }

  private stepWander(): void {
    if (!this.store.plazaOpen() || this.store.plazaRoster().length === 0 || this.draggingId) {
      return;
    }
    const night = this.store.isNight();
    this.agents.update((cur) => {
      const next = { ...cur };
      for (const id of Object.keys(next)) {
        if (night) {
          next[id] = { ...next[id], inHouse: true, walking: false };
          continue;
        }
        if (Math.random() > 0.55) {
          next[id] = { ...next[id], walking: false, inHouse: false };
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
          inHouse: false,
        };
      }
      return next;
    });
  }
}

function storeNightBubble(isNight: boolean): string {
  return isNight ? 'Going home to sleep! 🌙' : 'Gathered!';
}
