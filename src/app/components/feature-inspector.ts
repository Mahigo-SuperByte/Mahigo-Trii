import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  EARRING_OPTIONS,
  EYEBROW_STYLE_OPTIONS,
  EYE_STYLE_OPTIONS,
  FACE_SHAPE_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  GLASSES_OPTIONS,
  HAIR_STYLE_OPTIONS,
  HEADWEAR_OPTIONS,
  MOUTH_STYLE_OPTIONS,
  NOSE_STYLE_OPTIONS,
  OUTFIT_OPTIONS,
  getCategorySliders,
  getFavoriteColorSwatch,
} from '../core/trii-logic';
import {
  EYE_COLORS,
  FAVORITE_COLORS,
  GLASSES_COLORS,
  HAIR_COLORS,
  MOUTH_COLORS,
  SKIN_TONES,
  TRII_REGIONS,
} from '../core/trii-presets';
import {
  EyebrowStyleId,
  FaceShapeId,
  FacialHairStyleId,
  GlassesStyleId,
  HairStyleId,
  MouthStyleId,
  NoseStyleId,
  OutfitStyleId,
  TriiCharacter,
  TriiColorSwatch,
  TriiGender,
} from '../core/trii-types';
import { TriiStore } from '../services/trii-store';
import { TriiFlag } from './trii-flag';

@Component({
  selector: 'app-feature-inspector',
  imports: [TriiFlag, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3.5 w-full">
      @if (store.activeCategory() === 'profile') {
        <!-- Full Name, Gender, Creator & Nationality Editor Card -->
        <section
          aria-label="Character identity and region"
          class="bg-white/95 rounded-2xl p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 flex flex-col gap-3.5"
        >
          <div class="flex items-center justify-between">
            <h2 class="font-display text-base font-bold text-slate-900">Name &amp; Creator</h2>
            <span class="text-xs font-medium text-slate-400">Live Profile Card</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex flex-col gap-1">
              <span class="text-xs font-semibold text-slate-600">Character Name</span>
              <input
                type="text"
                maxlength="24"
                [value]="char().name"
                (input)="onTextChange('name', $event)"
                placeholder="Enter name"
                class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
              />
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-xs font-semibold text-slate-600">Creator Handle</span>
              <input
                type="text"
                maxlength="24"
                [value]="char().creator"
                (input)="onTextChange('creator', $event)"
                placeholder="Creator name"
                class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
              />
            </label>
          </div>

          <!-- Gender Selector -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold text-slate-600">Gender</span>
            <div class="grid grid-cols-3 gap-2">
              @for (g of genderOptions; track g) {
                <button
                  type="button"
                  (click)="store.patchCharacter({ gender: g })"
                  class="py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap"
                  [class.bg-[#E8F2FF]]="char().gender === g"
                  [class.border-[#4A90E2]]="char().gender === g"
                  [class.text-slate-900]="char().gender === g"
                  [class.bg-slate-50]="char().gender !== g"
                  [class.border-slate-200]="char().gender !== g"
                  [class.text-slate-600]="char().gender !== g"
                >
                  {{ g }}
                </button>
              }
            </div>
          </div>

          <!-- Nationality / Region Selector -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold text-slate-600">Nationality / Region</span>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              @for (reg of regionList; track reg.code) {
                <button
                  type="button"
                  (click)="store.setRegion(reg.code)"
                  class="flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer truncate"
                  [class.bg-[#E8F2FF]]="char().regionCode === reg.code"
                  [class.border-[#4A90E2]]="char().regionCode === reg.code"
                  [class.text-slate-900]="char().regionCode === reg.code"
                  [class.bg-slate-50]="char().regionCode !== reg.code"
                  [class.border-slate-200]="char().regionCode !== reg.code"
                  [class.text-slate-600]="char().regionCode !== reg.code"
                >
                  <app-trii-flag [code]="reg.code" sizeClass="w-5 h-3.5" />
                  <span class="truncate">{{ reg.name }}</span>
                </button>
              }
            </div>
          </div>

          <!-- Catchphrase -->
          <label class="flex flex-col gap-1">
            <span class="text-xs font-semibold text-slate-600">Greeting Catchphrase</span>
            <input
              type="text"
              maxlength="70"
              [value]="char().catchphrase"
              (input)="onTextChange('catchphrase', $event)"
              placeholder="Say something cheerful..."
              class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
          </label>
        </section>
      } @else {
        <!-- Top Row: Style Picker Grid + 3 Transform Sliders -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Top-Left: Visual Style Grid -->
          <section
            [attr.aria-label]="categoryTitle() + ' styles'"
            class="bg-white/95 rounded-2xl p-3 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80"
          >
            <div
              class="grid gap-2"
              [class.grid-cols-4]="store.activeCategory() === 'hair' || store.activeCategory() === 'eyes' || store.activeCategory() === 'mouth'"
              [class.grid-cols-3]="store.activeCategory() !== 'hair' && store.activeCategory() !== 'eyes' && store.activeCategory() !== 'mouth'"
            >
              @switch (store.activeCategory()) {
                @case ('faceShape') {
                  @for (opt of faceShapes; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ faceShape: opt })"
                      [attr.aria-label]="'Face shape ' + opt"
                      [class]="tileClass(char().faceShape === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        <path [attr.d]="faceTilePath(opt)" fill="none" stroke="#334155" stroke-width="2.2" />
                      </svg>
                    </button>
                  }
                }
                @case ('hair') {
                  @for (opt of hairStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ hairStyle: opt })"
                      [attr.aria-label]="'Hairstyle ' + opt"
                      [class]="tileClass(char().hairStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        <circle cx="20" cy="21" r="10.5" fill="#F1F5F9" stroke="#64748B" stroke-width="1.3" />
                        <path [attr.d]="hairTilePath(opt)" fill="#1E293B" />
                      </svg>
                    </button>
                  }
                }
                @case ('eyebrows') {
                  @for (opt of eyebrowStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ eyebrowStyle: opt })"
                      [attr.aria-label]="'Eyebrows ' + opt"
                      [class]="tileClass(char().eyebrowStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        <path [attr.d]="browTilePath(opt)" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round" />
                      </svg>
                    </button>
                  }
                }
                @case ('eyes') {
                  @for (opt of eyeStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ eyeStyle: opt })"
                      [attr.aria-label]="'Eyes ' + opt"
                      [class]="tileClass(char().eyeStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        @if (opt === 'cheerful-arc') {
                          <path d="M11,22 Q20,12 29,22" fill="none" stroke="#1E293B" stroke-width="2.8" stroke-linecap="round" />
                        } @else if (opt === 'wink-left') {
                          <path d="M11,20 Q20,27 29,20" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round" />
                        } @else if (opt === 'chill-sleepy') {
                          <ellipse cx="20" cy="21" rx="8.5" ry="4.5" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
                          <circle cx="20" cy="21" r="3" fill="#334155" />
                        } @else {
                          <ellipse cx="20" cy="20" rx="8.5" ry="7" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2" />
                          <circle cx="20" cy="20" r="4.2" fill="#334155" />
                          <circle cx="18.2" cy="18.2" r="1.5" fill="#FFFFFF" />
                        }
                      </svg>
                    </button>
                  }
                }
                @case ('nose') {
                  @for (opt of noseStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ noseStyle: opt })"
                      [attr.aria-label]="'Nose ' + opt"
                      [class]="tileClass(char().noseStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        <path [attr.d]="noseTilePath(opt)" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                  }
                }
                @case ('mouth') {
                  @for (opt of mouthStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ mouthStyle: opt })"
                      [attr.aria-label]="'Mouth ' + opt"
                      [class]="tileClass(char().mouthStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        <path [attr.d]="mouthTilePath(opt)" fill="none" stroke="#1E293B" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                  }
                }
                @case ('facialHair') {
                  @for (opt of facialHairStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ facialHairStyle: opt })"
                      [attr.aria-label]="'Facial hair ' + opt"
                      [class]="tileClass(char().facialHairStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        @if (opt === 'none') {
                          <circle cx="20" cy="20" r="9" fill="none" stroke="#94A3B8" stroke-width="2" />
                          <line x1="13" y1="27" x2="27" y2="13" stroke="#94A3B8" stroke-width="2" />
                        } @else {
                          <path [attr.d]="facialHairTilePath(opt)" fill="#334155" />
                        }
                      </svg>
                    </button>
                  }
                }
                @case ('glasses') {
                  @for (opt of glassesStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ glassesStyle: opt })"
                      [attr.aria-label]="'Glasses ' + opt"
                      [class]="tileClass(char().glassesStyle === opt)"
                    >
                      <svg viewBox="0 0 40 40" class="w-9 h-9" aria-hidden="true">
                        @if (opt === 'none') {
                          <circle cx="20" cy="20" r="9" fill="none" stroke="#94A3B8" stroke-width="2" />
                          <line x1="13" y1="27" x2="27" y2="13" stroke="#94A3B8" stroke-width="2" />
                        } @else {
                          <path [attr.d]="glassesTilePath(opt)" fill="none" stroke="#1E293B" stroke-width="2" stroke-linejoin="round" />
                        }
                      </svg>
                    </button>
                  }
                }
                @case ('body') {
                  @for (opt of outfitStyles; track opt) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ outfitStyle: opt })"
                      [attr.aria-label]="'Outfit ' + opt"
                      [class]="tileClass(char().outfitStyle === opt)"
                    >
                      <div class="flex flex-col items-center gap-0.5">
                        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] text-slate-700">checkroom</mat-icon>
                        <span class="text-[9px] font-bold text-slate-600 leading-tight text-center">
                          {{ outfitShortLabel(opt) }}
                        </span>
                      </div>
                    </button>
                  }
                }
                @case ('favoriteColor') {
                  @for (swatch of favoriteColors.slice(0, 9); track swatch.id) {
                    <button
                      type="button"
                      (click)="store.patchCharacter({ favoriteColorId: swatch.id })"
                      [attr.aria-label]="'Favorite color ' + swatch.name"
                      [class]="tileClass(char().favoriteColorId === swatch.id)"
                    >
                      <span
                        class="w-7 h-7 rounded-lg shadow-xs ring-1 ring-black/10"
                        [style.backgroundColor]="swatch.hex"
                      ></span>
                    </button>
                  }
                }
              }
            </div>
          </section>

          <!-- Top-Right: 3 Tactile Sliders -->
          <section
            aria-label="Feature scale and position sliders"
            class="bg-white/95 rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 flex flex-col justify-between gap-3"
          >
            @for (slider of sliders(); track slider.id) {
              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <label [attr.for]="'slider-' + slider.id" class="text-[11px] font-semibold text-slate-500">
                    {{ slider.label }}
                  </label>
                  <span class="text-[11px] font-mono tabular-nums text-slate-400">
                    {{ slider.value }}
                  </span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="w-4 h-4 flex items-center justify-center text-slate-400 shrink-0" aria-hidden="true">
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  </span>
                  <input
                    [id]="'slider-' + slider.id"
                    type="range"
                    class="trii-slider"
                    [min]="slider.min"
                    [max]="slider.max"
                    [step]="slider.step"
                    [value]="slider.value"
                    (input)="onSliderInput(slider.id, $event)"
                  />
                  <span class="w-4 h-4 flex items-center justify-center text-slate-500 shrink-0" aria-hidden="true">
                    <span class="w-3 h-3 rounded-full bg-slate-500"></span>
                  </span>
                </div>
              </div>
            }
          </section>
        </div>

        <!-- Middle Row: 6 Detail Modifiers + Color Swatches & Reset -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Middle-Left: 6 Quick Detail & Accessory Modifiers -->
          <section
            aria-label="Detail and accessory modifiers"
            class="bg-white/95 rounded-2xl p-3 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80"
          >
            <div class="grid grid-cols-3 gap-2">
              <button
                type="button"
                (click)="store.patchCharacter({ hairFlip: !char().hairFlip })"
                [attr.aria-pressed]="char().hairFlip"
                title="Flip Hair Side"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().hairFlip"
                [class.border-[#4A90E2]]="char().hairFlip"
                [class.text-sky-900]="char().hairFlip"
                [class.bg-slate-50]="!char().hairFlip"
                [class.border-slate-200]="!char().hairFlip"
                [class.text-slate-600]="!char().hairFlip"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">flip</mat-icon>
                <span>Flip Hair</span>
              </button>

              <button
                type="button"
                (click)="store.patchCharacter({ blushEnabled: !char().blushEnabled })"
                [attr.aria-pressed]="char().blushEnabled"
                title="Toggle Cheek Blush"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().blushEnabled"
                [class.border-[#4A90E2]]="char().blushEnabled"
                [class.text-sky-900]="char().blushEnabled"
                [class.bg-slate-50]="!char().blushEnabled"
                [class.border-slate-200]="!char().blushEnabled"
                [class.text-slate-600]="!char().blushEnabled"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">face_retouching_natural</mat-icon>
                <span>Blush</span>
              </button>

              <button
                type="button"
                (click)="store.patchCharacter({ frecklesEnabled: !char().frecklesEnabled })"
                [attr.aria-pressed]="char().frecklesEnabled"
                title="Toggle Freckles"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().frecklesEnabled"
                [class.border-[#4A90E2]]="char().frecklesEnabled"
                [class.text-sky-900]="char().frecklesEnabled"
                [class.bg-slate-50]="!char().frecklesEnabled"
                [class.border-slate-200]="!char().frecklesEnabled"
                [class.text-slate-600]="!char().frecklesEnabled"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">grain</mat-icon>
                <span>Freckles</span>
              </button>

              <button
                type="button"
                (click)="cycleEarrings()"
                [attr.aria-pressed]="char().earrings !== 'none'"
                title="Cycle Earrings"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().earrings !== 'none'"
                [class.border-[#4A90E2]]="char().earrings !== 'none'"
                [class.text-sky-900]="char().earrings !== 'none'"
                [class.bg-slate-50]="char().earrings === 'none'"
                [class.border-slate-200]="char().earrings === 'none'"
                [class.text-slate-600]="char().earrings === 'none'"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">diamond</mat-icon>
                <span>Earrings</span>
              </button>

              <button
                type="button"
                (click)="cycleHeadwear()"
                [attr.aria-pressed]="char().headwear !== 'none'"
                title="Cycle Hats and Headwear"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().headwear !== 'none'"
                [class.border-[#4A90E2]]="char().headwear !== 'none'"
                [class.text-sky-900]="char().headwear !== 'none'"
                [class.bg-slate-50]="char().headwear === 'none'"
                [class.border-slate-200]="char().headwear === 'none'"
                [class.text-slate-600]="char().headwear === 'none'"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">workspace_premium</mat-icon>
                <span>Hat</span>
              </button>

              <button
                type="button"
                (click)="store.patchCharacter({ showShirtFlag: !char().showShirtFlag })"
                [attr.aria-pressed]="char().showShirtFlag"
                title="Toggle Shirt Flag Crest"
                class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer"
                [class.bg-[#E8F2FF]]="char().showShirtFlag"
                [class.border-[#4A90E2]]="char().showShirtFlag"
                [class.text-sky-900]="char().showShirtFlag"
                [class.bg-slate-50]="!char().showShirtFlag"
                [class.border-slate-200]="!char().showShirtFlag"
                [class.text-slate-600]="!char().showShirtFlag"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">flag</mat-icon>
                <span>Crest</span>
              </button>
            </div>
          </section>

          <!-- Middle-Right: Color Swatches & Quick Nudge -->
          <section
            aria-label="Color palette and quick actions"
            class="bg-white/95 rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 flex flex-col justify-between gap-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-600 truncate">
                {{ colorPaletteLabel() }}
              </span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  (click)="store.patchCharacter({ beautyMarkEnabled: !char().beautyMarkEnabled })"
                  [attr.aria-pressed]="char().beautyMarkEnabled"
                  title="Toggle Beauty Mark"
                  class="px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer"
                  [class.bg-[#E8F2FF]]="char().beautyMarkEnabled"
                  [class.border-[#4A90E2]]="char().beautyMarkEnabled"
                  [class.text-sky-900]="char().beautyMarkEnabled"
                  [class.bg-slate-50]="!char().beautyMarkEnabled"
                  [class.border-slate-200]="!char().beautyMarkEnabled"
                  [class.text-slate-600]="!char().beautyMarkEnabled"
                >
                  Mark
                </button>
                <button
                  type="button"
                  (click)="store.patchCharacter({ dimplesEnabled: !char().dimplesEnabled })"
                  [attr.aria-pressed]="char().dimplesEnabled"
                  title="Toggle Dimples"
                  class="px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer"
                  [class.bg-[#E8F2FF]]="char().dimplesEnabled"
                  [class.border-[#4A90E2]]="char().dimplesEnabled"
                  [class.text-sky-900]="char().dimplesEnabled"
                  [class.bg-slate-50]="!char().dimplesEnabled"
                  [class.border-slate-200]="!char().dimplesEnabled"
                  [class.text-slate-600]="!char().dimplesEnabled"
                >
                  Dimples
                </button>
              </div>
            </div>

            <!-- Swatch Strip -->
            <div class="grid grid-cols-5 gap-1.5">
              @for (swatch of activeSwatches(); track swatch.id) {
                <button
                  type="button"
                  (click)="selectColorSwatch(swatch)"
                  [attr.aria-label]="colorPaletteLabel() + ': ' + swatch.name"
                  class="h-8 rounded-lg transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  [style.backgroundColor]="swatch.hex"
                  [class.ring-2]="isColorSelected(swatch)"
                  [class.ring-[#4A90E2]]="isColorSelected(swatch)"
                  [class.ring-offset-2]="isColorSelected(swatch)"
                  [class.scale-105]="isColorSelected(swatch)"
                  [class.ring-1]="!isColorSelected(swatch)"
                  [class.ring-black/10]="!isColorSelected(swatch)"
                ></button>
              }
            </div>
          </section>
        </div>
      }

      <!-- Bottom Profile Card (Exact Reference Match!) -->
      <button
        type="button"
        (click)="store.selectCategory('profile')"
        aria-label="Edit character Name, Gender, Creator, and Nationality"
        class="w-full text-left bg-white/95 rounded-2xl p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 hover:border-sky-300 transition-all cursor-pointer group"
      >
        <div class="flex items-start justify-between border-b border-slate-100 pb-2.5 mb-2.5">
          <div>
            <div class="text-[11px] font-medium text-slate-400">Name</div>
            <div class="font-display text-lg font-bold text-slate-900 leading-tight group-hover:text-sky-700 transition-colors">
              {{ char().name || 'Unnamed Trii' }}
            </div>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <app-trii-flag [code]="char().regionCode" sizeClass="w-8 h-[21px]" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 border-b border-slate-100 pb-2.5 mb-2.5">
          <div>
            <div class="text-[11px] font-medium text-slate-400">Gender</div>
            <div class="flex items-center gap-1.5 text-sm font-semibold text-slate-800 mt-0.5">
              @if (char().gender === 'Female') {
                <span class="text-rose-500 font-bold" aria-hidden="true">♀</span>
              } @else if (char().gender === 'Male') {
                <span class="text-sky-600 font-bold" aria-hidden="true">♂</span>
              } @else {
                <span class="text-violet-600 font-bold" aria-hidden="true">✦</span>
              }
              <span>{{ char().gender }}</span>
            </div>
          </div>

          <div>
            <div class="text-[11px] font-medium text-slate-400">Favorite Color</div>
            <div class="flex items-center gap-2 text-sm font-semibold text-slate-800 mt-0.5">
              <span
                class="w-4 h-4 rounded-[4px] inline-block shrink-0 ring-1 ring-black/10"
                [style.backgroundColor]="favColor().hex"
              ></span>
              <span>{{ favColor().name }}</span>
            </div>
          </div>
        </div>

        <div class="border-b border-slate-100 pb-2.5 mb-2.5">
          <div class="text-[11px] font-medium text-slate-400">Creator</div>
          <div class="text-sm font-semibold text-slate-800 mt-0.5">{{ char().creator }}</div>
        </div>

        <div class="flex items-center justify-between">
          <div>
            <div class="text-[11px] font-medium text-slate-400">Nationality/Region</div>
            <div class="text-sm font-semibold text-slate-800 mt-0.5">{{ regionName() }}</div>
          </div>
          <span class="text-xs font-semibold text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity">
            Edit Info
          </span>
        </div>
      </button>
    </div>
  `,
})
export class FeatureInspector {
  protected readonly store = inject(TriiStore);

  protected readonly char = this.store.character;
  protected readonly faceShapes = FACE_SHAPE_OPTIONS;
  protected readonly hairStyles = HAIR_STYLE_OPTIONS;
  protected readonly eyebrowStyles = EYEBROW_STYLE_OPTIONS;
  protected readonly eyeStyles = EYE_STYLE_OPTIONS;
  protected readonly noseStyles = NOSE_STYLE_OPTIONS;
  protected readonly mouthStyles = MOUTH_STYLE_OPTIONS;
  protected readonly facialHairStyles = FACIAL_HAIR_OPTIONS;
  protected readonly glassesStyles = GLASSES_OPTIONS;
  protected readonly outfitStyles = OUTFIT_OPTIONS;
  protected readonly favoriteColors = FAVORITE_COLORS;
  protected readonly genderOptions: TriiGender[] = ['Female', 'Male', 'Non-Binary'];
  protected readonly regionList = Object.values(TRII_REGIONS);

  protected readonly sliders = computed(() =>
    getCategorySliders(this.store.activeCategory(), this.char())
  );

  protected readonly favColor = computed(() =>
    getFavoriteColorSwatch(this.char().favoriteColorId)
  );

  protected readonly regionName = computed(
    () => TRII_REGIONS[this.char().regionCode]?.name ?? 'Bangladesh'
  );

  protected readonly categoryTitle = computed(() => {
    const map: Record<string, string> = {
      faceShape: 'Face Shape',
      hair: 'Hair',
      eyebrows: 'Eyebrows',
      eyes: 'Eyes',
      nose: 'Nose',
      mouth: 'Mouth',
      facialHair: 'Facial Hair',
      glasses: 'Glasses',
      body: 'Body',
      favoriteColor: 'Favorite Color',
      profile: 'Name & Creator',
    };
    return map[this.store.activeCategory()] ?? 'Style';
  });

  protected readonly colorPaletteLabel = computed(() => {
    switch (this.store.activeCategory()) {
      case 'faceShape':
        return 'Skin Tone';
      case 'hair':
        return 'Hair Color';
      case 'eyebrows':
        return 'Brow Color';
      case 'eyes':
        return 'Eye Color';
      case 'mouth':
        return 'Lip Tint';
      case 'facialHair':
        return 'Beard Color';
      case 'glasses':
        return 'Frame Color';
      default:
        return 'Favorite Color';
    }
  });

  protected readonly activeSwatches = computed<TriiColorSwatch[]>(() => {
    switch (this.store.activeCategory()) {
      case 'faceShape':
        return SKIN_TONES;
      case 'hair':
      case 'eyebrows':
      case 'facialHair':
        return HAIR_COLORS;
      case 'eyes':
        return EYE_COLORS;
      case 'mouth':
        return MOUTH_COLORS;
      case 'glasses':
        return GLASSES_COLORS;
      default:
        return FAVORITE_COLORS.slice(0, 10);
    }
  });

  protected isColorSelected(swatch: TriiColorSwatch): boolean {
    const c = this.char();
    switch (this.store.activeCategory()) {
      case 'faceShape':
        return c.skinColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'hair':
        return c.hairColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'eyebrows':
        return c.eyebrowColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'facialHair':
        return c.facialHairColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'eyes':
        return c.eyeColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'mouth':
        return c.mouthColor.toLowerCase() === swatch.hex.toLowerCase();
      case 'glasses':
        return c.glassesColor.toLowerCase() === swatch.hex.toLowerCase();
      default:
        return c.favoriteColorId === swatch.id;
    }
  }

  protected selectColorSwatch(swatch: TriiColorSwatch): void {
    switch (this.store.activeCategory()) {
      case 'faceShape':
        this.store.patchCharacter({ skinColor: swatch.hex });
        break;
      case 'hair':
        this.store.patchCharacter({ hairColor: swatch.hex });
        break;
      case 'eyebrows':
        this.store.patchCharacter({ eyebrowColor: swatch.hex });
        break;
      case 'facialHair':
        this.store.patchCharacter({ facialHairColor: swatch.hex });
        break;
      case 'eyes':
        this.store.patchCharacter({ eyeColor: swatch.hex });
        break;
      case 'mouth':
        this.store.patchCharacter({ mouthColor: swatch.hex });
        break;
      case 'glasses':
        this.store.patchCharacter({ glassesColor: swatch.hex });
        break;
      default:
        this.store.patchCharacter({ favoriteColorId: swatch.id });
        break;
    }
  }

  protected onSliderInput(fieldId: string, event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const val = Number.parseFloat(inputEl.value);
    if (!Number.isFinite(val)) return;
    this.store.updateSlider(fieldId as keyof TriiCharacter, val);
  }

  protected onTextChange(field: 'name' | 'creator' | 'catchphrase', event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.store.patchCharacter({ [field]: inputEl.value }, false);
  }

  protected cycleEarrings(): void {
    const idx = EARRING_OPTIONS.indexOf(this.char().earrings);
    const next = EARRING_OPTIONS[(idx + 1) % EARRING_OPTIONS.length];
    this.store.patchCharacter({ earrings: next });
  }

  protected cycleHeadwear(): void {
    const idx = HEADWEAR_OPTIONS.indexOf(this.char().headwear);
    const next = HEADWEAR_OPTIONS[(idx + 1) % HEADWEAR_OPTIONS.length];
    this.store.patchCharacter({ headwear: next });
  }

  protected tileClass(selected: boolean): string {
    const base =
      'h-12 w-full flex items-center justify-center rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500';
    if (selected) {
      return `${base} bg-[#E8F2FF] border-2 border-[#4A90E2] shadow-xs`;
    }
    return `${base} bg-slate-50/80 border-slate-200 hover:bg-white hover:border-slate-300`;
  }

  protected outfitShortLabel(opt: OutfitStyleId): string {
    const map: Record<OutfitStyleId, string> = {
      'national-jersey': 'Jersey',
      'casual-hoodie': 'Hoodie',
      'varsity-jacket': 'Varsity',
      'classic-tee': 'Tee',
      'formal-blazer': 'Blazer',
      'cozy-sweater': 'Sweater',
    };
    return map[opt];
  }

  protected faceTilePath(opt: FaceShapeId): string {
    const map: Record<FaceShapeId, string> = {
      oval: 'M10,19 C10,10 30,10 30,19 C30,29 24,33 20,33 C16,33 10,29 10,19 Z',
      round: 'M9,20 C9,11 31,11 31,20 C31,29 26,32 20,32 C14,32 9,29 9,20 Z',
      heart: 'M9,17 C9,10 31,10 31,17 C31,26 24,33 20,34 C16,33 9,26 9,17 Z',
      square: 'M10,17 C10,10 30,10 30,17 L29,28 C28,32 23,32 20,32 C17,32 12,32 11,28 Z',
      diamond: 'M9,20 L13,10 L27,10 L31,20 L20,34 Z',
      long: 'M12,18 C12,8 28,8 28,18 C28,28 24,34 20,34 C16,34 12,28 12,18 Z',
      soft: 'M9,20 C9,11 31,11 31,20 C32,29 26,33 20,33 C14,33 8,29 9,20 Z',
      angular: 'M10,18 L13,10 L27,10 L30,18 L27,28 L20,34 L13,28 Z',
    };
    return map[opt];
  }

  protected hairTilePath(opt: HairStyleId): string {
    const map: Record<HairStyleId, string> = {
      'side-braid': 'M9,21 C9,11 31,11 31,21 C27,16 22,15 18,17 C15,15 11,16 9,21 Z M10,23 L7,34 L11,34 L13,25 Z',
      'short-crop': 'M9,20 C9,10 31,10 31,20 C27,15 22,14 20,15 C18,14 13,15 9,20 Z',
      'long-waves': 'M8,22 C8,10 32,10 32,22 L33,34 L28,34 L27,18 C22,15 18,15 13,18 L12,34 L7,34 Z',
      'bob-cut': 'M8,21 C8,10 32,10 32,21 L31,29 L27,29 L26,16 L14,16 L13,29 L9,29 Z',
      'twin-pigtails': 'M9,19 C9,10 31,10 31,19 C26,15 14,15 9,19 Z M8,20 L4,32 L8,33 L10,23 Z M32,20 L36,32 L32,33 L30,23 Z',
      'high-ponytail': 'M9,19 C9,10 31,10 31,19 C26,15 14,15 9,19 Z M24,12 C31,11 35,19 32,29 L28,27 C30,20 28,15 24,14 Z',
      'curly-afro': 'M8,21 C6,12 12,6 20,6 C28,6 34,12 32,21 C27,14 13,14 8,21 Z',
      'spiky-dash': 'M9,20 L13,9 L18,13 L21,7 L25,13 L30,10 L31,20 C26,15 14,15 9,20 Z',
      'top-bun': 'M15,8 A5,5 0 1,1 25,8 A5,5 0 1,1 15,8 M9,20 C9,11 31,11 31,20 C25,15 15,15 9,20 Z',
      'side-part': 'M9,20 C9,10 31,10 31,20 C26,17 17,17 11,15 Z',
      'buzz-fade': 'M10,19 C10,11 30,11 30,19 C26,15 14,15 10,19 Z',
      'twin-buns': 'M9,11 A4,4 0 1,1 17,11 M23,11 A4,4 0 1,1 31,11 M9,20 C9,12 31,12 31,20 C25,15 15,15 9,20 Z',
    };
    return map[opt];
  }

  protected browTilePath(opt: EyebrowStyleId): string {
    const map: Record<EyebrowStyleId, string> = {
      'natural-arch': 'M10,22 Q19,15 30,20',
      'thick-straight': 'M9,20 H31',
      'thin-curved': 'M10,22 Q20,14 30,22',
      bushy: 'M9,21 Q20,17 31,21 M9,19 Q20,15 31,19',
      'angled-fierce': 'M10,23 L22,16 L31,20',
      'cheerful-raised': 'M10,24 Q20,11 30,24',
      'soft-rounded': 'M11,21 Q20,17 29,21',
      minimal: 'M12,20 Q20,18 28,20',
    };
    return map[opt];
  }

  protected noseTilePath(opt: NoseStyleId): string {
    const map: Record<NoseStyleId, string> = {
      'button-hook': 'M20,11 C19,17 16,21 19,25 C22,27 25,25 25,22',
      'small-dot': 'M19,21 A1.5,1.5 0 1,1 21,21 A1.5,1.5 0 1,1 19,21',
      'classic-triangle': 'M20,12 L14,25 L25,25 Z',
      'rounded-bulb': 'M14,22 C16,27 24,27 26,22',
      'sharp-bridge': 'M19,11 L17,24 L24,26',
      'wide-friendly': 'M13,22 Q20,27 27,22',
      upturned: 'M16,23 Q20,17 24,23',
      'minimal-line': 'M20,14 L18,25',
    };
    return map[opt];
  }

  protected mouthTilePath(opt: MouthStyleId): string {
    const map: Record<MouthStyleId, string> = {
      'open-smile': 'M10,17 H30 C29,26 24,28 20,28 C16,28 11,26 10,17 Z',
      'gentle-grin': 'M11,19 Q20,26 29,19',
      'big-laugh': 'M9,15 H31 C30,28 25,31 20,31 C15,31 10,28 9,15 Z',
      'cat-smile': 'M10,19 Q15,25 20,20 Q25,25 30,19',
      'cool-smirk': 'M12,22 Q22,23 29,17',
      'surprised-o': 'M16,21 A4,5.5 0 1,1 24,21 A4,5.5 0 1,1 16,21',
      'sweet-pout': 'M14,21 Q20,17 26,21 Q20,25 14,21',
      'tongue-out': 'M11,18 Q20,25 29,18 M17,22 C17,29 23,29 23,22',
      'calm-line': 'M12,21 Q20,22 28,21',
      'cheerful-tooth': 'M10,18 H30 C28,25 12,25 10,18 Z',
    };
    return map[opt];
  }

  protected facialHairTilePath(opt: FacialHairStyleId): string {
    const map: Record<FacialHairStyleId, string> = {
      none: '',
      'neat-mustache': 'M8,22 Q14,16 20,20 Q26,16 32,22 Q26,24 20,22 Q14,24 8,22 Z',
      handlebar: 'M6,20 C6,26 12,26 16,22 Q20,19 24,22 C28,26 34,26 34,20 C31,23 26,22 23,19 Q20,16 17,19 C14,22 9,23 6,20 Z',
      goatee: 'M12,17 Q20,14 28,17 Q20,20 12,17 Z M13,24 C13,31 27,31 27,24 Z',
      stubble: 'M8,17 C9,28 15,32 20,32 C25,32 31,28 32,17 C27,23 24,25 20,25 C16,25 13,23 8,17 Z',
      'full-beard': 'M7,14 C7,27 14,33 20,33 C26,33 33,27 33,14 C28,20 24,21 20,19 C16,21 12,20 7,14 Z',
      'chin-strap': 'M7,12 C8,27 15,32 20,32 C25,32 32,27 33,12 C30,23 25,28 20,28 C15,28 10,23 7,12 Z',
      'wizard-beard': 'M8,13 C9,26 15,34 20,37 C25,34 31,26 32,13 C26,18 23,17 20,16 C17,17 14,18 8,13 Z',
    };
    return map[opt];
  }

  protected glassesTilePath(opt: GlassesStyleId): string {
    const map: Record<GlassesStyleId, string> = {
      none: '',
      'classic-round': 'M17,20 A5.5,5.5 0 1,1 6,20 A5.5,5.5 0 1,1 17,20 M34,20 A5.5,5.5 0 1,1 23,20 A5.5,5.5 0 1,1 34,20 M17,20 H23',
      'bold-square': 'M6,15 H18 V25 H6 Z M22,15 H34 V25 H22 Z M18,19 H22',
      'cat-eye': 'M5,15 L17,17 L16,25 L7,25 Z M35,15 L23,17 L24,25 L33,25 Z M17,18 H23',
      'aviator-shades': 'M6,15 H18 C18,24 14,27 11,27 C7,27 6,22 6,15 Z M22,15 H34 C34,22 33,27 29,27 C26,27 22,24 22,15 Z M18,16 H22',
      'sport-visor': 'M6,15 H34 L32,25 L22,22 L18,22 L8,25 Z',
      'half-rim': 'M6,17 Q12,14 18,17 M22,17 Q28,14 34,17 M18,17 H22',
      'star-shades': 'M11,13 L13,18 L18,18 L14,21 L15,26 L11,23 L7,26 L8,21 L4,18 L9,18 Z M29,13 L31,18 L36,18 L32,21 L33,26 L29,23 L25,26 L26,21 L22,18 L27,18 Z',
    };
    return map[opt];
  }
}
