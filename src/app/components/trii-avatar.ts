import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  getFavoriteColorSwatch,
  getHairShade,
  getSkinShade,
} from '../core/trii-logic';
import { TRII_REGIONS } from '../core/trii-presets';
import {
  TriiBoneKey,
  TriiCharacter,
  TriiExpression,
  TriiReaction,
} from '../core/trii-types';

let avatarInstanceCounter = 0;

@Component({
  selector: 'app-trii-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.id]="svgElementId()"
      viewBox="0 0 300 430"
      class="w-full h-full select-none overflow-visible"
      [class.anim-jump]="reaction() === 'jump'"
      [class.anim-dance]="reaction() === 'dance'"
      [class.anim-poke]="reaction() === 'poke'"
      [class.anim-spin]="reaction() === 'spin'"
      [class.anim-breathe]="!reaction() && animateIdle()"
      [attr.aria-label]="character().name + ' avatar'"
      role="img"
    >
      <defs>
        <!-- Solid Opaque Skin Tone (No transparent radial gradient) -->
        <linearGradient [attr.id]="gradId('skin')" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" [attr.stop-color]="character().skinColor" stop-opacity="1" />
          <stop offset="100%" [attr.stop-color]="character().skinColor" stop-opacity="1" />
        </linearGradient>

        <linearGradient [attr.id]="gradId('skinBase')" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" [attr.stop-color]="character().skinColor" stop-opacity="1" />
          <stop offset="100%" [attr.stop-color]="character().skinColor" stop-opacity="1" />
        </linearGradient>

        <!-- Hair 3D Shading -->
        <linearGradient [attr.id]="gradId('hair')" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" [attr.stop-color]="character().hairColor" />
          <stop offset="100%" [attr.stop-color]="hairShade()" />
        </linearGradient>

        <!-- Outfit Gradient -->
        <linearGradient [attr.id]="gradId('outfit')" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" [attr.stop-color]="favColor().hex" />
          <stop offset="100%" [attr.stop-color]="favColor().shadeHex" />
        </linearGradient>

        <!-- Pants Gradient -->
        <linearGradient [attr.id]="gradId('pants')" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" [attr.stop-color]="favColor().shadeHex" />
          <stop offset="100%" stop-color="#0B2219" />
        </linearGradient>

        <!-- Studio Shadow -->
        <radialGradient [attr.id]="gradId('floorShadow')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#0F172A" stop-opacity="0.24" />
          <stop offset="65%" stop-color="#0F172A" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0F172A" stop-opacity="0" />
        </radialGradient>

        <!-- Soft Cheek Blush -->
        <radialGradient [attr.id]="gradId('blush')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#F43F5E" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#F43F5E" stop-opacity="0" />
        </radialGradient>

        <!-- Face Paint Mask Clip Path -->
        <clipPath [attr.id]="gradId('faceClip')">
          <path [attr.d]="faceShapePath()" />
        </clipPath>
      </defs>

      <!-- Floor Shadow -->
      @if (showShadow()) {
        <ellipse
          cx="150"
          cy="407"
          [attr.rx]="reaction() === 'jump' ? 44 : 62"
          [attr.ry]="reaction() === 'jump' ? 8 : 13"
          [attr.fill]="'url(#' + gradId('floorShadow') + ')'"
        />
      }

      <!-- BODY & ARTICULATED SKELETON ROOT -->
      <g [attr.transform]="bodyTransform()">
        <g [attr.transform]="hipTransform()">
          <!-- ARTICULATED LEGS -->
          <!-- Left Leg (Thigh + Shin/Sneaker) -->
          <g
            [attr.transform]="leftThighTransform()"
            [attr.data-bone]="interactiveRigging() ? 'leftThigh' : null"
            [class.cursor-grab]="interactiveRigging()"
            (pointerdown)="onBoneDown($event, 'leftThigh', 132, 292)"
          >
            @if (isBareLegOutfit()) {
              <path d="M121,290 L143,290 L140,342 L120,342 Z" [attr.fill]="'url(#' + gradId('skinBase') + ')'" />
            } @else {
              <path d="M119,290 L145,290 L141,342 L119,342 Z" [attr.fill]="'url(#' + gradId('pants') + ')'" />
            }
            <g
              [attr.transform]="leftShinTransform()"
              [attr.data-bone]="interactiveRigging() ? 'leftShin' : null"
              [class.cursor-grab]="interactiveRigging()"
              (pointerdown)="onBoneDown($event, 'leftShin', 130, 338)"
            >
              @if (isBareLegOutfit()) {
                <path d="M120,338 L140,338 L138,382 L120,382 Z" [attr.fill]="'url(#' + gradId('skinBase') + ')'" />
              } @else {
                <path d="M119,338 L141,338 L140,382 L118,382 Z" [attr.fill]="'url(#' + gradId('pants') + ')'" />
              }
              <!-- Left Sneaker -->
              <path
                d="M115,378 C111,383 107,392 108,399 C109,403 122,404 134,403 C142,402 143,397 142,388 L139,378 Z"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                stroke-width="1"
              />
              <path d="M108,397 C116,401 134,401 142,396 L142,400 C134,405 114,405 108,400 Z" fill="#CBD5E1" />
              <path d="M118,384 H128 M116,388 H126 M114,392 H124" stroke="#94A3B8" stroke-width="1.6" stroke-linecap="round" />
            </g>
          </g>

          <!-- Right Leg (Thigh + Shin/Sneaker) -->
          <g
            [attr.transform]="rightThighTransform()"
            [attr.data-bone]="interactiveRigging() ? 'rightThigh' : null"
            [class.cursor-grab]="interactiveRigging()"
            (pointerdown)="onBoneDown($event, 'rightThigh', 168, 292)"
          >
            @if (isBareLegOutfit()) {
              <path d="M157,290 L179,290 L180,342 L160,342 Z" [attr.fill]="'url(#' + gradId('skinBase') + ')'" />
            } @else {
              <path d="M155,290 L181,290 L181,342 L159,342 Z" [attr.fill]="'url(#' + gradId('pants') + ')'" />
            }
            <g
              [attr.transform]="rightShinTransform()"
              [attr.data-bone]="interactiveRigging() ? 'rightShin' : null"
              [class.cursor-grab]="interactiveRigging()"
              (pointerdown)="onBoneDown($event, 'rightShin', 170, 338)"
            >
              @if (isBareLegOutfit()) {
                <path d="M160,338 L180,338 L180,382 L162,382 Z" [attr.fill]="'url(#' + gradId('skinBase') + ')'" />
              } @else {
                <path d="M159,338 L181,338 L182,382 L160,382 Z" [attr.fill]="'url(#' + gradId('pants') + ')'" />
              }
              <!-- Right Sneaker -->
              <path
                d="M161,378 L158,388 C157,397 158,402 166,403 C178,404 191,403 192,399 C193,392 189,383 185,378 Z"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                stroke-width="1"
              />
              <path d="M158,396 C166,401 184,401 192,397 L192,400 C186,405 166,405 158,400 Z" fill="#CBD5E1" />
              <path d="M172,384 H182 M174,388 H184 M176,392 H186" stroke="#94A3B8" stroke-width="1.6" stroke-linecap="round" />
            </g>
          </g>

          <!-- UPPER BODY SPINE GROUP -->
          <g
            [attr.transform]="spineTransform()"
            [attr.data-bone]="interactiveRigging() ? 'spineTilt' : null"
            [class.cursor-grab]="interactiveRigging()"
            (pointerdown)="onBoneDown($event, 'spineTilt', 150, 292)"
          >
            <!-- Back Hair (behind neck/torso) -->
            @if (character().hairStyle === 'side-braid') {
              <g [attr.transform]="braidTransform()">
                <path
                  d="M99,154 C89,180 86,204 82,226 C79,240 73,254 76,262 C82,262 90,248 95,232 C100,214 103,184 109,156 Z"
                  [attr.fill]="'url(#' + gradId('hair') + ')'"
                />
                <ellipse cx="95" cy="182" rx="10.5" ry="9" transform="rotate(14 95 182)" [attr.fill]="character().hairColor" stroke="#000000" stroke-opacity="0.22" stroke-width="1" />
                <ellipse cx="91" cy="199" rx="9.5" ry="8.5" transform="rotate(12 91 199)" [attr.fill]="character().hairColor" stroke="#000000" stroke-opacity="0.22" stroke-width="1" />
                <ellipse cx="87" cy="215" rx="8.5" ry="7.8" transform="rotate(12 87 215)" [attr.fill]="character().hairColor" stroke="#000000" stroke-opacity="0.22" stroke-width="1" />
                <ellipse cx="83" cy="230" rx="7.5" ry="7" transform="rotate(15 83 230)" [attr.fill]="character().hairColor" stroke="#000000" stroke-opacity="0.22" stroke-width="1" />
                <rect x="75" y="236" width="14" height="4.5" rx="2" transform="rotate(15 82 238)" fill="#E11D48" />
                <path d="M78,241 C72,249 71,259 75,266 C82,261 88,252 86,242 Z" [attr.fill]="hairShade()" />
              </g>
            }

            @if (character().hairStyle === 'long-waves') {
              <path
                d="M84,118 C72,165 74,225 84,264 C96,268 110,262 115,248 L185,248 C190,262 204,268 216,264 C226,225 228,165 216,118 Z"
                [attr.fill]="'url(#' + gradId('hair') + ')'"
              />
            }

            @if (character().hairStyle === 'twin-pigtails') {
              <path
                d="M88,125 C64,142 56,195 66,245 C78,248 92,235 94,195 Z"
                [attr.fill]="'url(#' + gradId('hair') + ')'"
              />
              <path
                d="M212,125 C236,142 244,195 234,245 C222,248 208,235 206,195 Z"
                [attr.fill]="'url(#' + gradId('hair') + ')'"
              />
              <circle cx="88" cy="130" r="6" [attr.fill]="favColor().trimHex || '#E11D48'" />
              <circle cx="212" cy="130" r="6" [attr.fill]="favColor().trimHex || '#E11D48'" />
            }

            @if (character().hairStyle === 'high-ponytail') {
              <path
                d="M170,66 C215,62 236,120 222,195 C210,192 198,175 196,142 C194,114 185,84 166,76 Z"
                [attr.fill]="'url(#' + gradId('hair') + ')'"
              />
              <circle cx="174" cy="70" r="7" [attr.fill]="favColor().trimHex || '#E11D48'" />
            }

            @if (character().hairStyle === 'curly-afro') {
              <circle cx="150" cy="108" r="78" [attr.fill]="'url(#' + gradId('hair') + ')'" />
              <circle cx="96" cy="100" r="32" [attr.fill]="character().hairColor" />
              <circle cx="204" cy="100" r="32" [attr.fill]="character().hairColor" />
              <circle cx="150" cy="64" r="36" [attr.fill]="character().hairColor" />
            }

            @if (character().hairStyle === 'bob-cut') {
              <path
                d="M84,116 C78,155 84,186 98,196 L202,196 C216,186 222,155 216,116 Z"
                [attr.fill]="'url(#' + gradId('hair') + ')'"
              />
            }

            <!-- Left Articulated Arm (Shoulder + Elbow/Forearm) -->
            <g
              [attr.transform]="leftUpperArmTransform()"
              [attr.data-bone]="interactiveRigging() ? 'leftUpperArm' : null"
              [class.cursor-grab]="interactiveRigging()"
              (pointerdown)="onBoneDown($event, 'leftUpperArm', 115, 224)"
            >
              <path
                d="M114,220 L92,254 L103,261 L122,233 Z"
                [attr.fill]="'url(#' + gradId('skinBase') + ')'"
              />
              @if (!isSleevelessOutfit()) {
                @if (character().outfitStyle === 'varsity-jacket' || character().outfitStyle === 'overalls-skirt') {
                  <path d="M112,216 C99,225 91,238 87,251 L104,259 C109,248 115,240 122,233 Z" fill="#F8FAFC" />
                } @else {
                  <path d="M114,216 C100,226 91,239 87,251 L104,259 C109,248 115,240 122,233 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                }
                @if (character().outfitStyle === 'national-jersey') {
                  <path d="M87,248 L104,256 L101,262 L84,254 Z" [attr.fill]="favColor().trimHex || '#DC2626'" />
                }
              }
              <g
                [attr.transform]="leftForearmTransform()"
                [attr.data-bone]="interactiveRigging() ? 'leftForearm' : null"
                [class.cursor-grab]="interactiveRigging()"
                (pointerdown)="onBoneDown($event, 'leftForearm', 95, 256)"
              >
                <path
                  d="M92,252 C83,267 74,279 69,286 C65,292 75,298 81,291 C90,280 98,267 104,258 Z"
                  [attr.fill]="'url(#' + gradId('skinBase') + ')'"
                />
                <circle cx="71" cy="292" r="12" [attr.fill]="character().skinColor" />
              </g>
            </g>

            <!-- Right Articulated Arm (Shoulder + Elbow/Forearm + Wave) -->
            <g
              [attr.transform]="rightUpperArmTransform()"
              [attr.data-bone]="interactiveRigging() ? 'rightUpperArm' : null"
              [class.cursor-grab]="interactiveRigging()"
              (pointerdown)="onBoneDown($event, 'rightUpperArm', 185, 224)"
            >
              <g [class.anim-wave-arm]="reaction() === 'wave'">
                <path
                  d="M186,220 L208,254 L197,261 L178,233 Z"
                  [attr.fill]="'url(#' + gradId('skinBase') + ')'"
                />
                @if (!isSleevelessOutfit()) {
                  @if (character().outfitStyle === 'varsity-jacket' || character().outfitStyle === 'overalls-skirt') {
                    <path d="M188,216 C201,225 209,238 213,251 L196,259 C191,248 185,240 178,233 Z" fill="#F8FAFC" />
                  } @else {
                    <path d="M186,216 C200,226 209,239 213,251 L196,259 C191,248 185,240 178,233 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  }
                  @if (character().outfitStyle === 'national-jersey') {
                    <path d="M213,248 L196,256 L199,262 L216,254 Z" [attr.fill]="favColor().trimHex || '#DC2626'" />
                  }
                }
                <g
                  [attr.transform]="rightForearmTransform()"
                  [attr.data-bone]="interactiveRigging() ? 'rightForearm' : null"
                  [class.cursor-grab]="interactiveRigging()"
                  (pointerdown)="onBoneDown($event, 'rightForearm', 205, 256)"
                >
                  <path
                    d="M208,252 C217,267 226,279 231,286 C235,292 225,298 219,291 C210,280 202,267 196,258 Z"
                    [attr.fill]="'url(#' + gradId('skinBase') + ')'"
                  />
                  <circle cx="229" cy="292" r="12" [attr.fill]="character().skinColor" />
                </g>
              </g>
            </g>

            <!-- Torso / Shirt / Dress Outfit -->
            <g>
              @switch (character().outfitStyle) {
                @case ('shirt-and-skirt') {
                  <!-- Crisp Collared Shirt Top -->
                  <path d="M114,216 C125,210 175,210 186,216 L187,270 H113 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.8" />
                  <polygon points="136,213 150,226 164,213" fill="none" stroke="#94A3B8" stroke-width="1.6" />
                  <!-- Flared Colored A-Line Skirt -->
                  <path d="M113,268 H187 L200,334 Q150,344 100,334 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <rect x="112" y="266" width="76" height="7" rx="3" [attr.fill]="favColor().shadeHex" />
                  <line x1="132" y1="276" x2="124" y2="336" stroke="#000000" stroke-opacity="0.12" stroke-width="2" />
                  <line x1="150" y1="276" x2="150" y2="339" stroke="#000000" stroke-opacity="0.12" stroke-width="2" />
                  <line x1="168" y1="276" x2="176" y2="336" stroke="#000000" stroke-opacity="0.12" stroke-width="2" />
                }
                @case ('sleeveless-dress') {
                  <!-- Fitted Sleeveless Tank Bodice & Flared Skirt -->
                  <path d="M122,213 C134,219 166,219 178,213 L184,268 L199,340 Q150,350 101,340 L116,268 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <path d="M124,214 C135,222 165,222 176,214" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="3" />
                  <rect x="115" y="264" width="70" height="6" rx="3" [attr.fill]="favColor().trimHex || '#FFFFFF'" fill-opacity="0.8" />
                }
                @case ('sun-dress') {
                  <!-- Summer Sun Dress with Spaghetti Straps & Tiered Skirt -->
                  <rect x="125" y="212" width="6" height="16" rx="3" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <rect x="169" y="212" width="6" height="16" rx="3" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <path d="M120,225 Q150,231 180,225 L186,268 L204,346 Q150,356 96,346 L114,268 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <path d="M107,306 Q150,313 193,306" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3" />
                  <rect x="114" y="264" width="72" height="5" rx="2.5" [attr.fill]="favColor().trimHex || '#FDE68A'" />
                }
                @case ('pleated-dress') {
                  <!-- Collared Pleated Dress -->
                  <path d="M114,216 C125,210 175,210 186,216 L186,268 L202,340 Q150,348 98,340 L114,268 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <polygon points="135,212 150,225 165,212" fill="#FFFFFF" />
                  <rect x="113" y="265" width="74" height="6" rx="3" fill="#FFFFFF" fill-opacity="0.85" />
                  <path d="M124,274 L114,340 M137,274 L132,342 M150,274 L150,343 M163,274 L168,342 M176,274 L186,340" stroke="#000000" stroke-opacity="0.16" stroke-width="1.8" />
                }
                @case ('overalls-skirt') {
                  <!-- Inner Tee + Pinafore Overall Skirt -->
                  <path d="M114,216 C125,210 175,210 186,216 L186,268 H114 Z" fill="#F8FAFC" />
                  <path d="M124,213 H133 V236 H167 V213 H176 V268 L196,332 Q150,341 104,332 L124,268 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <circle cx="129" cy="240" r="3" fill="#FBBF24" />
                  <circle cx="171" cy="240" r="3" fill="#FBBF24" />
                }
                @case ('tunic-kurta') {
                  <!-- Long Embroidered Tunic / Kurta -->
                  <path d="M114,216 C125,210 175,210 186,216 L190,342 Q150,348 110,342 Z" [attr.fill]="'url(#' + gradId('outfit') + ')'" />
                  <rect x="145" y="213" width="10" height="40" rx="4" fill="#FFFFFF" fill-opacity="0.22" />
                  <path d="M112,334 H188" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="4 3" />
                }
                @default {
                  <path
                    d="M114,216 C125,210 175,210 186,216 L190,262 L184,298 C166,303 134,303 116,298 L110,262 Z"
                    [attr.fill]="'url(#' + gradId('outfit') + ')'"
                  />
                  <path
                    d="M126,224 C138,220 162,220 174,224 L172,288 C158,292 142,292 128,288 Z"
                    fill="#FFFFFF"
                    fill-opacity="0.08"
                  />
                  @switch (character().outfitStyle) {
                    @case ('national-jersey') {
                      <path
                        d="M135,212 C142,223 158,223 165,212"
                        fill="none"
                        [attr.stroke]="favColor().trimHex || '#DC2626'"
                        stroke-width="4.5"
                        stroke-linecap="round"
                      />
                    }
                    @case ('casual-hoodie') {
                      <path d="M130,213 C136,228 164,228 170,213" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="5" />
                      <line x1="143" y1="224" x2="142" y2="246" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round" />
                      <line x1="157" y1="224" x2="158" y2="246" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round" />
                      <path d="M125,266 H175 L180,295 H120 Z" fill="#000000" fill-opacity="0.12" />
                    }
                    @case ('varsity-jacket') {
                      <line x1="150" y1="215" x2="150" y2="299" stroke="#F8FAFC" stroke-width="2.4" />
                      <circle cx="150" cy="234" r="2" fill="#F8FAFC" />
                      <circle cx="150" cy="252" r="2" fill="#F8FAFC" />
                      <circle cx="150" cy="270" r="2" fill="#F8FAFC" />
                      <rect x="116" y="292" width="68" height="7" rx="3" fill="#F8FAFC" fill-opacity="0.88" />
                    }
                    @case ('formal-blazer') {
                      <polygon points="135,212 165,212 150,256" fill="#FFFFFF" />
                      <polygon points="146,216 154,216 153,248 150,254 147,248" [attr.fill]="favColor().trimHex || '#DC2626'" />
                      <path d="M135,213 L146,256 M165,213 L154,256" stroke="#000000" stroke-opacity="0.22" stroke-width="2.5" />
                    }
                    @case ('cozy-sweater') {
                      <path d="M134,213 C142,222 158,222 166,213" fill="none" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="6" stroke-linecap="round" />
                      <rect x="116" y="290" width="68" height="8" rx="3" fill="#000000" fill-opacity="0.16" />
                    }
                    @case ('classic-tee') {
                      <path d="M136,213 C143,221 157,221 164,213" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3.5" stroke-linecap="round" />
                    }
                  }
                }
              }

              <!-- Optional Chest Country Flag Crest -->
              @if (character().showShirtFlag) {
                <g transform="translate(158, 236)">
                  <rect x="-1" y="-1" width="18" height="12" rx="1.5" fill="#FFFFFF" fill-opacity="0.85" />
                  <rect x="0" y="0" width="16" height="10" rx="1" [attr.fill]="regionInfo().primaryHex" />
                  @switch (character().regionCode) {
                    @case ('BD') {
                      <circle cx="7" cy="5" r="3" fill="#F42A41" />
                    }
                    @case ('JP') {
                      <circle cx="8" cy="5" r="2.8" fill="#BC002D" />
                    }
                    @case ('BR') {
                      <polygon points="8,1.5 14,5 8,8.5 2,5" fill="#FFDF00" />
                      <circle cx="8" cy="5" r="1.8" fill="#002776" />
                    }
                    @case ('FR') {
                      <rect x="5.3" y="0" width="5.4" height="10" fill="#FFFFFF" />
                      <rect x="10.6" y="0" width="5.4" height="10" fill="#EF4135" />
                    }
                    @case ('NG') {
                      <rect x="5.3" y="0" width="5.4" height="10" fill="#FFFFFF" />
                    }
                    @case ('CA') {
                      <rect x="4" y="0" width="8" height="10" fill="#FFFFFF" />
                      <circle cx="8" cy="5" r="2.2" fill="#D80621" />
                    }
                    @default {
                      <circle cx="8" cy="5" r="2.6" [attr.fill]="regionInfo().secondaryHex" />
                    }
                  }
                </g>
              }
            </g>

            <!-- Neck -->
            <rect x="139" y="182" width="22" height="34" rx="10" [attr.fill]="skinShade()" />
            <ellipse cx="150" cy="196" rx="12" ry="7" fill="#000000" fill-opacity="0.16" />

            <!-- HEAD GROUP (mounted cleanly on neck, counter-scaled to keep circle crisp) -->
            <g
              [attr.transform]="headTransform()"
              [attr.data-bone]="interactiveRigging() ? 'headTilt' : null"
              [class.cursor-grab]="interactiveRigging()"
              (pointerdown)="onBoneDown($event, 'headTilt', 150, 196)"
            >
              <!-- Ears (6 Shapes + Ear Scale + Ear Height) -->
              <g [attr.transform]="leftEarTransform()">
                <path [attr.d]="earOuterPath('left')" [attr.fill]="skinShade()" />
                <path [attr.d]="earInnerPath('left')" fill="#000000" fill-opacity="0.14" />
              </g>
              <g [attr.transform]="rightEarTransform()">
                <path [attr.d]="earOuterPath('right')" [attr.fill]="skinShade()" />
                <path [attr.d]="earInnerPath('right')" fill="#000000" fill-opacity="0.14" />
              </g>

              <!-- Earrings (6 Styles + Custom Earrings Color) -->
              @if (character().earrings !== 'none') {
                <g [attr.transform]="leftEarTransform()">
                  @switch (character().earrings) {
                    @case ('gold-studs') {
                      <circle cx="93" cy="144" r="3.6" [attr.fill]="earringColor()" stroke="#000000" stroke-opacity="0.25" stroke-width="0.8" />
                      <circle cx="92" cy="143" r="1.1" fill="#FFFFFF" fill-opacity="0.7" />
                    }
                    @case ('silver-hoops') {
                      <circle cx="92" cy="150" r="6" fill="none" [attr.stroke]="earringColor()" stroke-width="2.5" />
                    }
                    @case ('gem-drops') {
                      <polygon points="92,142 96.5,151 92,159 87.5,151" [attr.fill]="earringColor()" stroke="#FFFFFF" stroke-width="0.9" />
                    }
                    @case ('star-studs') {
                      <polygon points="92,139 93.4,143 97.5,143 94.2,145.5 95.4,149.5 92,147 88.6,149.5 89.8,145.5 86.5,143 90.6,143" [attr.fill]="earringColor()" stroke="#000000" stroke-opacity="0.22" stroke-width="0.6" />
                    }
                    @case ('double-rings') {
                      <circle cx="91" cy="143" r="3.6" fill="none" [attr.stroke]="earringColor()" stroke-width="2" />
                      <circle cx="93" cy="151" r="4.4" fill="none" [attr.stroke]="earringColor()" stroke-width="2" />
                    }
                  }
                </g>
                <g [attr.transform]="rightEarTransform()">
                  @switch (character().earrings) {
                    @case ('gold-studs') {
                      <circle cx="207" cy="144" r="3.6" [attr.fill]="earringColor()" stroke="#000000" stroke-opacity="0.25" stroke-width="0.8" />
                      <circle cx="206" cy="143" r="1.1" fill="#FFFFFF" fill-opacity="0.7" />
                    }
                    @case ('silver-hoops') {
                      <circle cx="208" cy="150" r="6" fill="none" [attr.stroke]="earringColor()" stroke-width="2.5" />
                    }
                    @case ('gem-drops') {
                      <polygon points="208,142 212.5,151 208,159 203.5,151" [attr.fill]="earringColor()" stroke="#FFFFFF" stroke-width="0.9" />
                    }
                    @case ('star-studs') {
                      <polygon points="208,139 209.4,143 213.5,143 210.2,145.5 211.4,149.5 208,147 204.6,149.5 205.8,145.5 202.5,143 206.6,143" [attr.fill]="earringColor()" stroke="#000000" stroke-opacity="0.22" stroke-width="0.6" />
                    }
                    @case ('double-rings') {
                      <circle cx="209" cy="143" r="3.6" fill="none" [attr.stroke]="earringColor()" stroke-width="2" />
                      <circle cx="207" cy="151" r="4.4" fill="none" [attr.stroke]="earringColor()" stroke-width="2" />
                    }
                  }
                </g>
              }

              <!-- Head Shape Base (Solid Opaque Skin) -->
              <path
                [attr.d]="faceShapePath()"
                [attr.fill]="character().skinColor"
                stroke="#000000"
                stroke-opacity="0.08"
                stroke-width="1.2"
              />

              <!-- Custom UGC Face Paint Mask Layer -->
              @if (character().facePaintDataUrl) {
                <g [attr.clip-path]="'url(#' + gradId('faceClip') + ')'">
                  <image
                    x="78"
                    y="58"
                    width="144"
                    height="140"
                    [attr.href]="character().facePaintDataUrl"
                    preserveAspectRatio="none"
                  />
                </g>
              }

              <!-- INNER FACE FEATURES (hidden completely when expression === 'faceless'!) -->
              @if (activeExpression() !== 'faceless') {
                <g [attr.transform]="faceParallaxTransform()">
                  <!-- Cheek Blush -->
                  @if (character().blushEnabled || activeExpression() === 'shy') {
                    <ellipse cx="114" cy="143" rx="14" ry="8.5" [attr.fill]="'url(#' + gradId('blush') + ')'" />
                    <ellipse cx="186" cy="143" rx="14" ry="8.5" [attr.fill]="'url(#' + gradId('blush') + ')'" />
                  }

                  <!-- Freckles -->
                  @if (character().frecklesEnabled) {
                    <g fill="#7C3F23" fill-opacity="0.45">
                      <circle cx="110" cy="138" r="1.3" />
                      <circle cx="116" cy="141" r="1.2" />
                      <circle cx="121" cy="137" r="1.1" />
                      <circle cx="179" cy="137" r="1.1" />
                      <circle cx="184" cy="141" r="1.2" />
                      <circle cx="190" cy="138" r="1.3" />
                    </g>
                  }

                  <!-- Beauty Mark -->
                  @if (character().beautyMarkEnabled) {
                    <circle cx="177" cy="151" r="1.8" fill="#3D261C" />
                  }

                  <!-- Dimples -->
                  @if (character().dimplesEnabled) {
                    <path d="M119,154 Q116,159 119,164" fill="none" stroke="#8C4E32" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round" />
                    <path d="M181,154 Q184,159 181,164" fill="none" stroke="#8C4E32" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round" />
                  }

                  <!-- EYES -->
                  <g [attr.transform]="eyesGroupTransform()">
                    <!-- Left Eye -->
                    <g [attr.transform]="leftEyeTransform()">
                      @if (isBlinking() || isLeftEyeClosed()) {
                        <path d="M-14,1 Q0,8 14,1" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                      } @else if (activeExpression() === 'sorrow') {
                        <path d="M-14,4 Q0,-4 14,2" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                        <ellipse cx="0" cy="4" rx="11" ry="6" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY() + 3" r="5" [attr.fill]="character().eyeColor" />
                        <circle [attr.cx]="pupilOffsetX() - 2" [attr.cy]="pupilOffsetY() + 1" r="2" fill="#FFFFFF" />
                        <!-- Tear Drop -->
                        <path d="M-6,12 C-9,18 -3,20 -6,12 Z" fill="#38BDF8" />
                      } @else if (effectiveEyeStyle() === 'cheerful-arc') {
                        <path d="M-13,3 Q0,-9 13,3" fill="none" stroke="#281E1A" stroke-width="3.5" stroke-linecap="round" />
                      } @else if (effectiveEyeStyle() === 'chill-sleepy') {
                        <ellipse cx="0" cy="1" rx="12.5" ry="6.5" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY()" r="5.5" [attr.fill]="character().eyeColor" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY()" r="2.7" fill="#111111" />
                        <path d="M-14,-2 Q0,-6 14,-2" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                      } @else {
                        <path [attr.d]="eyeScleraPath()" fill="#FFFFFF" />
                        <circle
                          [attr.cx]="pupilOffsetX()"
                          [attr.cy]="pupilOffsetY()"
                          [attr.r]="irisRadius()"
                          [attr.fill]="character().eyeColor"
                        />
                        <circle
                          [attr.cx]="pupilOffsetX()"
                          [attr.cy]="pupilOffsetY()"
                          [attr.r]="irisRadius() * 0.52"
                          fill="#120E0D"
                        />
                        <circle [attr.cx]="pupilOffsetX() - 3.2" [attr.cy]="pupilOffsetY() - 3.2" r="2.9" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX() + 3" [attr.cy]="pupilOffsetY() + 3" r="1.3" fill="#FFFFFF" />
                        @if (effectiveEyeStyle() === 'starry-anime') {
                          <polygon [attr.points]="starCatchlightPoints(pupilOffsetX(), pupilOffsetY())" fill="#FFFFFF" fill-opacity="0.88" />
                        }
                        @if (effectiveEyeStyle() === 'cool-half') {
                          <path d="M-15,-12 H15 V-2 Q0,-4 -15,-2 Z" [attr.fill]="character().skinColor" />
                        }
                        <path
                          [attr.d]="upperLashPath('left')"
                          fill="none"
                          stroke="#1E1816"
                          [attr.stroke-width]="lashStrokeWidth()"
                          stroke-linecap="round"
                        />
                      }
                    </g>

                    <!-- Right Eye -->
                    <g [attr.transform]="rightEyeTransform()">
                      @if (isBlinking() || isRightEyeClosed()) {
                        <path d="M-14,1 Q0,8 14,1" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                      } @else if (activeExpression() === 'sorrow') {
                        <path d="M-14,2 Q0,-4 14,4" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                        <ellipse cx="0" cy="4" rx="11" ry="6" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY() + 3" r="5" [attr.fill]="character().eyeColor" />
                        <circle [attr.cx]="pupilOffsetX() - 2" [attr.cy]="pupilOffsetY() + 1" r="2" fill="#FFFFFF" />
                        <path d="M6,12 C3,18 9,20 6,12 Z" fill="#38BDF8" />
                      } @else if (effectiveEyeStyle() === 'cheerful-arc') {
                        <path d="M-13,3 Q0,-9 13,3" fill="none" stroke="#281E1A" stroke-width="3.5" stroke-linecap="round" />
                      } @else if (effectiveEyeStyle() === 'chill-sleepy') {
                        <ellipse cx="0" cy="1" rx="12.5" ry="6.5" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY()" r="5.5" [attr.fill]="character().eyeColor" />
                        <circle [attr.cx]="pupilOffsetX()" [attr.cy]="pupilOffsetY()" r="2.7" fill="#111111" />
                        <path d="M-14,-2 Q0,-6 14,-2" fill="none" stroke="#281E1A" stroke-width="3.2" stroke-linecap="round" />
                      } @else {
                        <path [attr.d]="eyeScleraPath()" fill="#FFFFFF" />
                        <circle
                          [attr.cx]="pupilOffsetX()"
                          [attr.cy]="pupilOffsetY()"
                          [attr.r]="irisRadius()"
                          [attr.fill]="character().eyeColor"
                        />
                        <circle
                          [attr.cx]="pupilOffsetX()"
                          [attr.cy]="pupilOffsetY()"
                          [attr.r]="irisRadius() * 0.52"
                          fill="#120E0D"
                        />
                        <circle [attr.cx]="pupilOffsetX() - 3.2" [attr.cy]="pupilOffsetY() - 3.2" r="2.9" fill="#FFFFFF" />
                        <circle [attr.cx]="pupilOffsetX() + 3" [attr.cy]="pupilOffsetY() + 3" r="1.3" fill="#FFFFFF" />
                        @if (effectiveEyeStyle() === 'starry-anime') {
                          <polygon [attr.points]="starCatchlightPoints(pupilOffsetX(), pupilOffsetY())" fill="#FFFFFF" fill-opacity="0.88" />
                        }
                        @if (effectiveEyeStyle() === 'cool-half') {
                          <path d="M-15,-12 H15 V-2 Q0,-4 -15,-2 Z" [attr.fill]="character().skinColor" />
                        }
                        <path
                          [attr.d]="upperLashPath('right')"
                          fill="none"
                          stroke="#1E1816"
                          [attr.stroke-width]="lashStrokeWidth()"
                          stroke-linecap="round"
                        />
                      }
                    </g>
                  </g>

                  <!-- Anger Comic Steam Emblem -->
                  @if (activeExpression() === 'anger') {
                    <path d="M188,83 Q192,89 198,87 M195,77 Q193,83 187,81 M201,85 Q195,90 197,95 M189,93 Q193,88 186,87" fill="none" stroke="#EF4444" stroke-width="2.4" stroke-linecap="round" />
                  }

                  <!-- EYEBROWS -->
                  <g>
                    <path
                      [attr.d]="eyebrowPath()"
                      [attr.transform]="leftBrowTransform()"
                      [attr.fill]="character().eyebrowStyle === 'minimal' ? 'none' : character().eyebrowColor"
                      [attr.stroke]="character().eyebrowColor"
                      [attr.stroke-width]="character().eyebrowStyle === 'minimal' ? 2.4 : 0.8"
                      stroke-linecap="round"
                    />
                    <path
                      [attr.d]="eyebrowPath()"
                      [attr.transform]="rightBrowTransform()"
                      [attr.fill]="character().eyebrowStyle === 'minimal' ? 'none' : character().eyebrowColor"
                      [attr.stroke]="character().eyebrowColor"
                      [attr.stroke-width]="character().eyebrowStyle === 'minimal' ? 2.4 : 0.8"
                      stroke-linecap="round"
                    />
                  </g>

                  <!-- NOSE -->
                  <g [attr.transform]="noseTransform()">
                    @switch (character().noseStyle) {
                      @case ('button-hook') {
                        <ellipse cx="0" cy="2" rx="6" ry="3.5" fill="#000000" fill-opacity="0.09" />
                        <path d="M-2,-7 C-3,-1 -6,2 -2,5 C1,7 5,5 5,2" fill="none" stroke="#2D1B12" stroke-width="2.1" stroke-linecap="round" />
                      }
                      @case ('small-dot') {
                        <circle cx="0" cy="1" r="3.2" [attr.fill]="skinShade()" />
                        <circle cx="-1" cy="0" r="1" fill="#FFFFFF" fill-opacity="0.35" />
                      }
                      @case ('classic-triangle') {
                        <path d="M0,-8 L-6,4 L5,4 Z" [attr.fill]="skinShade()" stroke="#3B2316" stroke-opacity="0.35" stroke-width="1.2" stroke-linejoin="round" />
                      }
                      @case ('rounded-bulb') {
                        <ellipse cx="0" cy="2" rx="7.5" ry="5" [attr.fill]="skinShade()" />
                        <path d="M-6,3 C-3,6 3,6 6,3" fill="none" stroke="#3B2316" stroke-opacity="0.45" stroke-width="1.5" stroke-linecap="round" />
                      }
                      @case ('sharp-bridge') {
                        <path d="M-1,-11 L-3,3 L4,5" fill="none" stroke="#2D1B12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                      }
                      @case ('wide-friendly') {
                        <path d="M-7,2 Q0,7 7,2" fill="none" stroke="#2D1B12" stroke-width="2" stroke-linecap="round" />
                        <circle cx="-4.5" cy="1.5" r="1.4" fill="#2D1B12" fill-opacity="0.55" />
                        <circle cx="4.5" cy="1.5" r="1.4" fill="#2D1B12" fill-opacity="0.55" />
                      }
                      @case ('upturned') {
                        <path d="M-4,2 Q0,-4 4,2" fill="none" stroke="#2D1B12" stroke-width="2" stroke-linecap="round" />
                      }
                      @case ('minimal-line') {
                        <path d="M0,-5 L-2,4" fill="none" stroke="#2D1B12" stroke-width="1.9" stroke-linecap="round" />
                      }
                    }
                  </g>

                  <!-- FACIAL HAIR -->
                  @if (character().facialHairStyle !== 'none') {
                    <g [attr.transform]="facialHairTransform()">
                      @switch (character().facialHairStyle) {
                        @case ('neat-mustache') {
                          <path d="M-18,0 Q-9,-7 0,-2 Q9,-7 18,0 Q9,3 0,1 Q-9,3 -18,0 Z" [attr.fill]="character().facialHairColor" />
                        }
                        @case ('handlebar') {
                          <path d="M-24,-2 C-24,7 -14,7 -8,2 Q0,-2 8,2 C14,7 24,7 24,-2 C22,3 15,2 10,-2 Q0,-7 -10,-2 C-15,2 -22,3 -24,-2 Z" [attr.fill]="character().facialHairColor" />
                        }
                        @case ('goatee') {
                          <path d="M-14,12 C-14,25 14,25 14,12 C9,15 -9,15 -14,12 Z" [attr.fill]="character().facialHairColor" />
                          <path d="M-15,-1 Q0,-6 15,-1 Q0,2 -15,-1 Z" [attr.fill]="character().facialHairColor" />
                        }
                        @case ('stubble') {
                          <path d="M-40,-4 C-38,24 -18,32 0,32 C18,32 38,24 40,-4 C30,12 16,18 0,18 C-16,18 -30,12 -40,-4 Z" [attr.fill]="character().facialHairColor" fill-opacity="0.24" />
                        }
                        @case ('full-beard') {
                          <path d="M-43,-6 C-42,26 -20,38 0,38 C20,38 42,26 43,-6 C35,5 22,8 14,4 C6,0 -6,0 -14,4 C-22,8 -35,5 -43,-6 Z" [attr.fill]="character().facialHairColor" />
                        }
                        @case ('chin-strap') {
                          <path d="M-44,-14 C-42,20 -18,31 0,31 C18,31 42,20 44,-14 C37,12 18,24 0,24 C-18,24 -37,12 -44,-14 Z" [attr.fill]="character().facialHairColor" />
                        }
                        @case ('wizard-beard') {
                          <path d="M-42,-4 C-38,28 -18,54 0,60 C18,54 38,28 42,-4 C28,8 14,6 0,4 C-14,6 -28,8 -42,-4 Z" [attr.fill]="character().facialHairColor" />
                        }
                      }
                    </g>
                  }

                  <!-- MOUTH (Supports Speaking Open & Close Lip-Sync) -->
                  <g [attr.transform]="mouthTransform()">
                    @if (isTalkingActive()) {
                      @if (isMouthOpen()) {
                        <!-- Open Talking Mouth -->
                        <path d="M-13,-2 Q0,0 13,-2 C13,10 6,14 0,14 C-6,14 -13,10 -13,-2 Z" fill="#5D161A" stroke="#2A0C0E" stroke-width="1.3" />
                        <path d="M-10,-1 Q0,1 10,-1 C9,2 5,3 0,3 C-5,3 -9,2 -10,-1 Z" fill="#FFFFFF" />
                        <ellipse cx="0" cy="9" rx="6.5" ry="3.4" [attr.fill]="character().mouthColor" />
                      } @else {
                        <!-- Closed / Softly Parted Mouth Between Syllables -->
                        <path d="M-10,2 Q0,5 10,2" fill="none" stroke="#2D1B12" stroke-width="2.6" stroke-linecap="round" />
                        <ellipse cx="0" cy="3" rx="5.5" ry="1.6" [attr.fill]="character().mouthColor" fill-opacity="0.55" />
                      }
                    } @else if (activeExpression() === 'anger') {
                      <path d="M-13,4 Q-6,-3 0,3 Q6,-3 13,4" fill="none" stroke="#2D1B12" stroke-width="2.7" stroke-linecap="round" />
                    } @else if (activeExpression() === 'sorrow') {
                      <path d="M-12,6 Q0,-4 12,6" fill="none" stroke="#2D1B12" stroke-width="2.6" stroke-linecap="round" />
                    } @else if (activeExpression() === 'sleepy') {
                      <ellipse cx="0" cy="4" rx="4.5" ry="5.5" fill="#5D161A" stroke="#2A0C0E" stroke-width="1.1" />
                    } @else {
                      @switch (effectiveMouthStyle()) {
                        @case ('open-smile') {
                          <path d="M-15,-3 Q0,-1 15,-3 C15,9 7,13 0,13 C-7,13 -15,9 -15,-3 Z" fill="#5D161A" stroke="#2A0C0E" stroke-width="1.2" />
                          <path d="M-13,-2 Q0,0 13,-2 C11,2 6,3 0,3 C-6,3 -11,2 -13,-2 Z" fill="#FFFFFF" />
                          <path d="M-8,8 Q0,4 8,8 C5,12 -5,12 -8,8 Z" [attr.fill]="character().mouthColor" />
                        }
                        @case ('big-laugh') {
                          <path d="M-18,-5 Q0,-2 18,-5 C18,12 9,17 0,17 C-9,17 -18,12 -18,-5 Z" fill="#5D161A" stroke="#2A0C0E" stroke-width="1.2" />
                          <path d="M-15,-4 Q0,-1 15,-4 C13,1 7,2 0,2 C-7,2 -13,1 -15,-4 Z" fill="#FFFFFF" />
                          <path d="M-9,10 Q0,5 9,10 C6,15 -6,15 -9,10 Z" [attr.fill]="character().mouthColor" />
                        }
                        @case ('gentle-grin') {
                          <path d="M-13,0 Q0,9 13,0" fill="none" stroke="#2D1B12" stroke-width="2.5" stroke-linecap="round" />
                          <path d="M-6,4 Q0,6 6,4" fill="none" [attr.stroke]="character().mouthColor" stroke-width="1.5" stroke-linecap="round" />
                        }
                        @case ('cat-smile') {
                          <path d="M-13,0 Q-6,8 0,1 Q6,8 13,0" fill="none" stroke="#2D1B12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                        }
                        @case ('cool-smirk') {
                          <path d="M-11,3 Q3,5 13,-3" fill="none" stroke="#2D1B12" stroke-width="2.5" stroke-linecap="round" />
                        }
                        @case ('surprised-o') {
                          <ellipse cx="0" cy="3" rx="6.5" ry="8.5" fill="#5D161A" stroke="#2A0C0E" stroke-width="1.3" />
                          <ellipse cx="0" cy="6" rx="4" ry="3.5" [attr.fill]="character().mouthColor" />
                        }
                        @case ('sweet-pout') {
                          <path d="M-9,2 Q0,-3 9,2 Q0,7 -9,2 Z" [attr.fill]="character().mouthColor" />
                          <path d="M-8,2 Q0,1 8,2" fill="none" stroke="#4A1717" stroke-width="1" />
                        }
                        @case ('tongue-out') {
                          <path d="M-13,-1 Q0,8 13,-1" fill="none" stroke="#2D1B12" stroke-width="2.4" stroke-linecap="round" />
                          <path d="M-5,3 C-5,12 5,12 5,3 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="1" />
                          <line x1="0" y1="4" x2="0" y2="9" stroke="#9F1239" stroke-width="0.9" />
                        }
                        @case ('calm-line') {
                          <path d="M-11,2 Q0,4 11,2" fill="none" stroke="#2D1B12" stroke-width="2.3" stroke-linecap="round" />
                        }
                        @case ('cheerful-tooth') {
                          <path d="M-15,-2 Q0,0 15,-2 C14,8 7,10 0,10 C-7,10 -14,8 -15,-2 Z" fill="#FFFFFF" stroke="#2D1B12" stroke-width="1.6" />
                        }
                      }
                    }
                  </g>

                  <!-- GLASSES -->
                  @if (character().glassesStyle !== 'none') {
                    <g [attr.transform]="glassesTransform()">
                      @switch (character().glassesStyle) {
                        @case ('classic-round') {
                          <circle cx="-25" cy="0" r="17" fill="#FFFFFF" fill-opacity="0.16" [attr.stroke]="character().glassesColor" stroke-width="3.2" />
                          <circle cx="25" cy="0" r="17" fill="#FFFFFF" fill-opacity="0.16" [attr.stroke]="character().glassesColor" stroke-width="3.2" />
                          <path d="M-8,-1 Q0,-5 8,-1" fill="none" [attr.stroke]="character().glassesColor" stroke-width="2.8" />
                        }
                        @case ('bold-square') {
                          <rect x="-44" y="-14" width="37" height="27" rx="6" fill="#FFFFFF" fill-opacity="0.16" [attr.stroke]="character().glassesColor" stroke-width="3.8" />
                          <rect x="7" y="-14" width="37" height="27" rx="6" fill="#FFFFFF" fill-opacity="0.16" [attr.stroke]="character().glassesColor" stroke-width="3.8" />
                          <line x1="-7" y1="-3" x2="7" y2="-3" [attr.stroke]="character().glassesColor" stroke-width="3.6" />
                        }
                        @case ('cat-eye') {
                          <path d="M-47,-12 L-10,-8 C-8,6 -16,13 -28,13 C-41,13 -46,4 -47,-12 Z" fill="#FFFFFF" fill-opacity="0.14" [attr.stroke]="character().glassesColor" stroke-width="3.4" stroke-linejoin="round" />
                          <path d="M47,-12 L10,-8 C8,6 16,13 28,13 C41,13 46,4 47,-12 Z" fill="#FFFFFF" fill-opacity="0.14" [attr.stroke]="character().glassesColor" stroke-width="3.4" stroke-linejoin="round" />
                          <line x1="-10" y1="-6" x2="10" y2="-6" [attr.stroke]="character().glassesColor" stroke-width="3" />
                        }
                        @case ('aviator-shades') {
                          <path d="M-44,-12 H-8 C-7,8 -15,15 -26,15 C-38,15 -44,6 -44,-12 Z" fill="#0F172A" fill-opacity="0.82" [attr.stroke]="character().glassesColor" stroke-width="2.6" />
                          <path d="M8,-12 H44 C44,6 38,15 26,15 C15,15 7,8 8,-12 Z" fill="#0F172A" fill-opacity="0.82" [attr.stroke]="character().glassesColor" stroke-width="2.6" />
                          <line x1="-8" y1="-10" x2="8" y2="-10" [attr.stroke]="character().glassesColor" stroke-width="2.6" />
                          <line x1="-35" y1="-7" x2="-22" y2="8" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="3" stroke-linecap="round" />
                          <line x1="17" y1="-7" x2="30" y2="8" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="3" stroke-linecap="round" />
                        }
                        @case ('sport-visor') {
                          <path d="M-46,-13 H46 L42,10 Q22,14 8,4 Q0,-1 -8,4 Q-22,14 -42,10 Z" [attr.fill]="favColor().hex" fill-opacity="0.78" [attr.stroke]="character().glassesColor" stroke-width="2.6" />
                          <line x1="-34" y1="-8" x2="-12" y2="5" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3.5" stroke-linecap="round" />
                        }
                        @case ('half-rim') {
                          <path d="M-43,-8 Q-25,-14 -8,-8" fill="none" [attr.stroke]="character().glassesColor" stroke-width="3.4" stroke-linecap="round" />
                          <path d="M8,-8 Q25,-14 43,-8" fill="none" [attr.stroke]="character().glassesColor" stroke-width="3.4" stroke-linecap="round" />
                          <path d="M-42,-7 V5 C-42,11 -10,11 -10,5 V-7" fill="#FFFFFF" fill-opacity="0.14" stroke="#94A3B8" stroke-width="1.3" />
                          <path d="M10,-7 V5 C10,11 42,11 42,5 V-7" fill="#FFFFFF" fill-opacity="0.14" stroke="#94A3B8" stroke-width="1.3" />
                          <line x1="-8" y1="-7" x2="8" y2="-7" [attr.stroke]="character().glassesColor" stroke-width="2.6" />
                        }
                        @case ('star-shades') {
                          <polygon points="-26,-17 -20,-6 -8,-5 -17,3 -14,15 -26,9 -38,15 -35,3 -44,-5 -32,-6" [attr.fill]="favColor().hex" fill-opacity="0.82" [attr.stroke]="character().glassesColor" stroke-width="2.2" />
                          <polygon points="26,-17 32,-6 44,-5 35,3 38,15 26,9 14,15 17,3 8,-5 20,-6" [attr.fill]="favColor().hex" fill-opacity="0.82" [attr.stroke]="character().glassesColor" stroke-width="2.2" />
                          <line x1="-8" y1="-4" x2="8" y2="-4" [attr.stroke]="character().glassesColor" stroke-width="2.8" />
                        }
                      }
                    </g>
                  }
                </g>
              }

              <!-- FRONT HAIR & CROWN -->
              <g [attr.transform]="hairGroupTransform()">
                @switch (character().hairStyle) {
                  @case ('side-braid') {
                    <path
                      d="M84,124 C81,78 106,49 150,49 C194,49 219,78 216,124 C210,101 200,87 187,79 C174,94 156,98 142,91 C152,83 157,75 159,70 C142,84 119,94 102,91 C94,99 88,110 84,124 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                    <path d="M108,71 Q150,55 192,71" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="5" stroke-linecap="round" />
                  }
                  @case ('short-crop') {
                    <path
                      d="M86,122 C83,76 110,50 150,50 C190,50 217,76 214,122 C207,98 194,85 180,82 C164,90 144,92 126,84 C108,89 94,102 86,122 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                    <path d="M115,69 Q150,56 184,69" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="4.5" stroke-linecap="round" />
                  }
                  @case ('long-waves') {
                    <path
                      d="M84,132 C82,78 108,50 150,50 C192,50 218,78 216,132 C206,104 195,86 178,76 C162,92 142,96 122,82 C104,92 92,108 84,132 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('bob-cut') {
                    <path
                      d="M82,132 C82,76 108,50 150,50 C192,50 218,76 218,132 C206,104 192,88 182,84 L118,84 C108,88 94,104 82,132 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('twin-pigtails') {
                    <path
                      d="M86,122 C84,76 110,51 150,51 C190,51 216,76 214,122 C204,96 186,84 168,86 C158,95 142,95 132,86 C114,84 96,96 86,122 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('high-ponytail') {
                    <path
                      d="M86,120 C84,76 110,50 150,50 C190,50 216,76 214,120 C205,96 190,82 172,78 C156,88 134,88 118,80 C102,88 93,100 86,120 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('curly-afro') {
                    <path
                      d="M84,114 C86,74 114,52 150,52 C186,52 214,74 216,114 C202,88 178,74 150,74 C122,74 98,88 84,114 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('spiky-dash') {
                    <path
                      d="M86,120 C85,84 104,54 128,44 L142,58 L158,38 L168,58 L192,46 C206,65 216,92 214,120 C202,94 188,84 174,82 L162,94 L152,78 L136,94 L124,80 C108,86 94,100 86,120 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('top-bun') {
                    <circle cx="150" cy="40" r="24" [attr.fill]="'url(#' + gradId('hair') + ')'" />
                    <path
                      d="M86,120 C85,78 110,52 150,52 C190,52 215,78 214,120 C202,94 184,82 150,82 C116,82 98,94 86,120 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('side-part') {
                    <path
                      d="M86,122 C84,74 112,50 152,50 C192,50 216,78 214,122 C206,96 194,84 182,82 C164,96 130,96 106,86 C96,94 90,108 86,122 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('buzz-fade') {
                    <path
                      d="M88,116 C88,76 114,54 150,54 C186,54 212,76 212,116 C204,92 184,80 150,80 C116,80 96,92 88,116 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                  @case ('twin-buns') {
                    <circle cx="98" cy="60" r="21" [attr.fill]="'url(#' + gradId('hair') + ')'" />
                    <circle cx="202" cy="60" r="21" [attr.fill]="'url(#' + gradId('hair') + ')'" />
                    <path
                      d="M86,120 C86,78 112,54 150,54 C188,54 214,78 214,120 C202,94 180,84 150,84 C120,84 98,94 86,120 Z"
                      [attr.fill]="'url(#' + gradId('hair') + ')'"
                    />
                  }
                }

                <!-- HEADWEAR -->
                @switch (character().headwear) {
                  @case ('sport-cap') {
                    <path d="M90,82 C92,46 208,46 210,82 Z" [attr.fill]="favColor().hex" />
                    <path d="M88,80 Q150,94 226,82 Q212,72 150,74 Q102,74 88,80 Z" [attr.fill]="favColor().shadeHex" />
                  }
                  @case ('beanie') {
                    <path d="M88,84 C90,42 210,42 212,84 Z" [attr.fill]="favColor().hex" />
                    <rect x="85" y="74" width="130" height="16" rx="7" [attr.fill]="favColor().shadeHex" />
                    <circle cx="150" cy="40" r="11" [attr.fill]="favColor().trimHex || '#F8FAFC'" />
                  }
                  @case ('headband') {
                    <path d="M87,94 Q150,74 213,94 L211,83 Q150,64 89,83 Z" [attr.fill]="favColor().trimHex || favColor().hex" />
                  }
                  @case ('crown') {
                    <polygon
                      points="118,58 124,32 138,46 150,28 162,46 176,32 182,58"
                      fill="#FBBF24"
                      stroke="#B45309"
                      stroke-width="1.8"
                      stroke-linejoin="round"
                    />
                    <circle cx="150" cy="48" r="3" fill="#EF4444" />
                  }
                }
              </g>
            </g>

            <!-- SKELETON BONE OVERLAY (UPPER BODY — Interactive Joint Handles) -->
            @if (showSkeleton()) {
              <g [class.pointer-events-none]="!interactiveRigging()" opacity="0.95">
                <line x1="150" y1="292" x2="150" y2="196" stroke="#0EA5E9" stroke-width="3.2" stroke-dasharray="5 3" />
                <g [attr.transform]="'rotate(' + character().rig.headTilt + ' 150 196)'">
                  <line x1="150" y1="196" x2="150" y2="124" stroke="#0EA5E9" stroke-width="3" />
                  <circle
                    cx="150"
                    cy="124"
                    r="13"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'headTilt' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'headTilt', 150, 196)"
                  />
                  <circle
                    cx="150"
                    cy="124"
                    r="5.5"
                    [attr.fill]="selectedBone() === 'headTilt' ? '#F59E0B' : '#38BDF8'"
                    stroke="#0F172A"
                    stroke-width="1.6"
                    class="pointer-events-none"
                  />
                </g>

                <!-- Spine Tilt Handle (Chest Pivot) -->
                <circle
                  cx="150"
                  cy="248"
                  r="13"
                  fill="transparent"
                  [attr.data-bone]="interactiveRigging() ? 'spineTilt' : null"
                  [class.cursor-grab]="interactiveRigging()"
                  (pointerdown)="onBoneDown($event, 'spineTilt', 150, 292)"
                />
                <circle
                  cx="150"
                  cy="248"
                  r="5.2"
                  [attr.fill]="selectedBone() === 'spineTilt' ? '#F59E0B' : '#0EA5E9'"
                  stroke="#0F172A"
                  stroke-width="1.5"
                  class="pointer-events-none"
                />

                <!-- Left Arm Bones -->
                <line x1="150" y1="224" x2="115" y2="224" stroke="#0EA5E9" stroke-width="2.6" />
                <g [attr.transform]="leftUpperArmTransform()">
                  <line x1="115" y1="224" x2="95" y2="256" stroke="#22C55E" stroke-width="3" />
                  <circle
                    cx="115"
                    cy="224"
                    r="13"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'leftUpperArm' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'leftUpperArm', 115, 224)"
                  />
                  <circle
                    cx="115"
                    cy="224"
                    r="5.5"
                    [attr.fill]="selectedBone() === 'leftUpperArm' ? '#F59E0B' : '#22C55E'"
                    stroke="#0F172A"
                    stroke-width="1.5"
                    class="pointer-events-none"
                  />
                  <g [attr.transform]="leftForearmTransform()">
                    <line x1="95" y1="256" x2="71" y2="292" stroke="#22C55E" stroke-width="2.6" />
                    <circle
                      cx="95"
                      cy="256"
                      r="12"
                      fill="transparent"
                      [attr.data-bone]="interactiveRigging() ? 'leftUpperArm' : null"
                      [class.cursor-grab]="interactiveRigging()"
                      (pointerdown)="onBoneDown($event, 'leftUpperArm', 115, 224)"
                    />
                    <circle
                      cx="95"
                      cy="256"
                      r="4.8"
                      fill="#86EFAC"
                      stroke="#0F172A"
                      stroke-width="1.4"
                      class="pointer-events-none"
                    />
                    <circle
                      cx="71"
                      cy="292"
                      r="14"
                      fill="transparent"
                      [attr.data-bone]="interactiveRigging() ? 'leftForearm' : null"
                      [class.cursor-grab]="interactiveRigging()"
                      (pointerdown)="onBoneDown($event, 'leftForearm', 95, 256)"
                    />
                    <circle
                      cx="71"
                      cy="292"
                      r="5.2"
                      [attr.fill]="selectedBone() === 'leftForearm' ? '#F59E0B' : '#FACC15'"
                      stroke="#0F172A"
                      stroke-width="1.5"
                      class="pointer-events-none"
                    />
                  </g>
                </g>

                <!-- Right Arm Bones -->
                <line x1="150" y1="224" x2="185" y2="224" stroke="#0EA5E9" stroke-width="2.6" />
                <g [attr.transform]="rightUpperArmTransform()">
                  <line x1="185" y1="224" x2="205" y2="256" stroke="#22C55E" stroke-width="3" />
                  <circle
                    cx="185"
                    cy="224"
                    r="13"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'rightUpperArm' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'rightUpperArm', 185, 224)"
                  />
                  <circle
                    cx="185"
                    cy="224"
                    r="5.5"
                    [attr.fill]="selectedBone() === 'rightUpperArm' ? '#F59E0B' : '#22C55E'"
                    stroke="#0F172A"
                    stroke-width="1.5"
                    class="pointer-events-none"
                  />
                  <g [attr.transform]="rightForearmTransform()">
                    <line x1="205" y1="256" x2="229" y2="292" stroke="#22C55E" stroke-width="2.6" />
                    <circle
                      cx="205"
                      cy="256"
                      r="12"
                      fill="transparent"
                      [attr.data-bone]="interactiveRigging() ? 'rightUpperArm' : null"
                      [class.cursor-grab]="interactiveRigging()"
                      (pointerdown)="onBoneDown($event, 'rightUpperArm', 185, 224)"
                    />
                    <circle
                      cx="205"
                      cy="256"
                      r="4.8"
                      fill="#86EFAC"
                      stroke="#0F172A"
                      stroke-width="1.4"
                      class="pointer-events-none"
                    />
                    <circle
                      cx="229"
                      cy="292"
                      r="14"
                      fill="transparent"
                      [attr.data-bone]="interactiveRigging() ? 'rightForearm' : null"
                      [class.cursor-grab]="interactiveRigging()"
                      (pointerdown)="onBoneDown($event, 'rightForearm', 205, 256)"
                    />
                    <circle
                      cx="229"
                      cy="292"
                      r="5.2"
                      [attr.fill]="selectedBone() === 'rightForearm' ? '#F59E0B' : '#FACC15'"
                      stroke="#0F172A"
                      stroke-width="1.5"
                      class="pointer-events-none"
                    />
                  </g>
                </g>

                <circle
                  cx="150"
                  cy="196"
                  r="12"
                  fill="transparent"
                  [attr.data-bone]="interactiveRigging() ? 'headTilt' : null"
                  [class.cursor-grab]="interactiveRigging()"
                  (pointerdown)="onBoneDown($event, 'headTilt', 150, 196)"
                />
                <circle cx="150" cy="196" r="5" fill="#38BDF8" stroke="#0F172A" stroke-width="1.5" class="pointer-events-none" />
              </g>
            }
          </g>

          <!-- SKELETON BONE OVERLAY (HIP & LEGS — Interactive Joint Handles) -->
          @if (showSkeleton()) {
            <g [class.pointer-events-none]="!interactiveRigging()" opacity="0.95">
              <line x1="132" y1="292" x2="168" y2="292" stroke="#F97316" stroke-width="3" />
              <circle
                cx="150"
                cy="292"
                r="14"
                fill="transparent"
                [attr.data-bone]="interactiveRigging() ? 'hipY' : null"
                [class.cursor-ns-resize]="interactiveRigging()"
                (pointerdown)="onBoneDown($event, 'hipY', 150, 292)"
              />
              <circle
                cx="150"
                cy="292"
                r="6.2"
                [attr.fill]="selectedBone() === 'hipY' ? '#F59E0B' : '#F97316'"
                stroke="#0F172A"
                stroke-width="1.6"
                class="pointer-events-none"
              />
              <g [attr.transform]="leftThighTransform()">
                <line x1="132" y1="292" x2="130" y2="338" stroke="#F97316" stroke-width="3" />
                <circle
                  cx="132"
                  cy="292"
                  r="13"
                  fill="transparent"
                  [attr.data-bone]="interactiveRigging() ? 'leftThigh' : null"
                  [class.cursor-grab]="interactiveRigging()"
                  (pointerdown)="onBoneDown($event, 'leftThigh', 132, 292)"
                />
                <circle
                  cx="132"
                  cy="292"
                  r="5"
                  [attr.fill]="selectedBone() === 'leftThigh' ? '#F59E0B' : '#FB923C'"
                  stroke="#0F172A"
                  stroke-width="1.5"
                  class="pointer-events-none"
                />
                <g [attr.transform]="leftShinTransform()">
                  <line x1="130" y1="338" x2="128" y2="386" stroke="#F97316" stroke-width="2.6" />
                  <circle
                    cx="130"
                    cy="338"
                    r="12"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'leftThigh' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'leftThigh', 132, 292)"
                  />
                  <circle cx="130" cy="338" r="4.8" fill="#FDBA74" stroke="#0F172A" stroke-width="1.4" class="pointer-events-none" />
                  <circle
                    cx="128"
                    cy="386"
                    r="14"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'leftShin' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'leftShin', 130, 338)"
                  />
                  <circle
                    cx="128"
                    cy="386"
                    r="5.2"
                    [attr.fill]="selectedBone() === 'leftShin' ? '#F59E0B' : '#FACC15'"
                    stroke="#0F172A"
                    stroke-width="1.5"
                    class="pointer-events-none"
                  />
                </g>
              </g>
              <g [attr.transform]="rightThighTransform()">
                <line x1="168" y1="292" x2="170" y2="338" stroke="#F97316" stroke-width="3" />
                <circle
                  cx="168"
                  cy="292"
                  r="13"
                  fill="transparent"
                  [attr.data-bone]="interactiveRigging() ? 'rightThigh' : null"
                  [class.cursor-grab]="interactiveRigging()"
                  (pointerdown)="onBoneDown($event, 'rightThigh', 168, 292)"
                />
                <circle
                  cx="168"
                  cy="292"
                  r="5"
                  [attr.fill]="selectedBone() === 'rightThigh' ? '#F59E0B' : '#FB923C'"
                  stroke="#0F172A"
                  stroke-width="1.5"
                  class="pointer-events-none"
                />
                <g [attr.transform]="rightShinTransform()">
                  <line x1="170" y1="338" x2="172" y2="386" stroke="#F97316" stroke-width="2.6" />
                  <circle
                    cx="170"
                    cy="338"
                    r="12"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'rightThigh' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'rightThigh', 168, 292)"
                  />
                  <circle cx="170" cy="338" r="4.8" fill="#FDBA74" stroke="#0F172A" stroke-width="1.4" class="pointer-events-none" />
                  <circle
                    cx="172"
                    cy="386"
                    r="14"
                    fill="transparent"
                    [attr.data-bone]="interactiveRigging() ? 'rightShin' : null"
                    [class.cursor-grab]="interactiveRigging()"
                    (pointerdown)="onBoneDown($event, 'rightShin', 170, 338)"
                  />
                  <circle
                    cx="172"
                    cy="386"
                    r="5.2"
                    [attr.fill]="selectedBone() === 'rightShin' ? '#F59E0B' : '#FACC15'"
                    stroke="#0F172A"
                    stroke-width="1.5"
                    class="pointer-events-none"
                  />
                </g>
              </g>
            </g>
          }
        </g>
      </g>
    </svg>
  `,
})
export class TriiAvatar implements OnInit, OnDestroy {
  readonly character = input.required<TriiCharacter>();
  readonly reaction = input<TriiReaction | null>(null);
  readonly expression = input<TriiExpression>('auto');
  readonly cursorLook = input<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly dragYaw = input<number>(0);
  readonly animateIdle = input<boolean>(true);
  readonly showShadow = input<boolean>(true);
  readonly showSkeleton = input<boolean>(false);
  readonly interactiveRigging = input<boolean>(false);
  readonly selectedBone = input<TriiBoneKey | null>(null);
  readonly isSpeaking = input<boolean>(false);
  readonly talkingMouthOpen = input<boolean>(false);
  readonly svgId = input<string | null>(null);

  readonly bonePointerDown = output<{
    bone: TriiBoneKey;
    pivotX: number;
    pivotY: number;
    pivotEl: Element;
    event: PointerEvent;
  }>();

  private readonly uid = `trii_${++avatarInstanceCounter}`;
  protected readonly isBlinking = signal(false);
  protected readonly localTalkOpen = signal(false);

  private blinkInterval: ReturnType<typeof setInterval> | null = null;
  private blinkTimeout: ReturnType<typeof setTimeout> | null = null;
  private talkPreviewInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const talkMode = this.expression() === 'talking';
      if (this.talkPreviewInterval) {
        clearInterval(this.talkPreviewInterval);
        this.talkPreviewInterval = null;
      }
      if (talkMode && typeof window !== 'undefined') {
        this.localTalkOpen.set(true);
        this.talkPreviewInterval = setInterval(() => {
          this.localTalkOpen.update((v) => !v);
        }, 165);
      } else {
        this.localTalkOpen.set(false);
      }
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined' && this.animateIdle()) {
      this.blinkInterval = setInterval(() => {
        this.isBlinking.set(true);
        this.blinkTimeout = setTimeout(() => {
          this.isBlinking.set(false);
        }, 145);
      }, 3800);
    }
  }

  ngOnDestroy(): void {
    if (this.blinkInterval) clearInterval(this.blinkInterval);
    if (this.blinkTimeout) clearTimeout(this.blinkTimeout);
    if (this.talkPreviewInterval) clearInterval(this.talkPreviewInterval);
  }

  protected readonly isTalkingActive = computed(
    () =>
      this.activeExpression() !== 'faceless' &&
      (this.isSpeaking() || this.activeExpression() === 'talking')
  );

  protected readonly isMouthOpen = computed(() =>
    this.isSpeaking() ? this.talkingMouthOpen() : this.localTalkOpen()
  );

  protected onBoneDown(
    event: PointerEvent,
    bone: TriiBoneKey,
    pivotX: number,
    pivotY: number
  ): void {
    if (!this.interactiveRigging()) return;
    event.stopPropagation();
    const targetEl = event.currentTarget as Element | null;
    if (!targetEl) return;
    this.bonePointerDown.emit({ bone, pivotX, pivotY, pivotEl: targetEl, event });
  }

  protected gradId(name: string): string {
    return `${this.uid}_${name}`;
  }

  protected readonly svgElementId = computed(() => this.svgId() ?? `${this.uid}_svg`);

  protected readonly skinShade = computed(() => getSkinShade(this.character().skinColor));
  protected readonly hairShade = computed(() => getHairShade(this.character().hairColor));
  protected readonly favColor = computed(() =>
    getFavoriteColorSwatch(this.character().favoriteColorId)
  );
  protected readonly regionInfo = computed(
    () => TRII_REGIONS[this.character().regionCode] ?? TRII_REGIONS.BD
  );
  protected readonly earringColor = computed(() => this.character().earringsColor || '#F59E0B');

  protected readonly activeExpression = computed(() => this.expression());

  protected readonly isSleevelessOutfit = computed(() => {
    const s = this.character().outfitStyle;
    return s === 'sleeveless-dress' || s === 'sun-dress';
  });

  protected readonly isBareLegOutfit = computed(() => {
    const s = this.character().outfitStyle;
    return (
      s === 'shirt-and-skirt' ||
      s === 'sleeveless-dress' ||
      s === 'sun-dress' ||
      s === 'pleated-dress' ||
      s === 'overalls-skirt'
    );
  });

  protected readonly bodyTransform = computed(() => {
    const c = this.character();
    return `translate(150, 405) scale(${c.bodyBuild}, ${c.bodyHeight}) translate(-150, -405)`;
  });

  protected readonly hipTransform = computed(
    () => `translate(0, ${this.character().rig.hipY})`
  );

  protected readonly spineTransform = computed(
    () => `rotate(${this.character().rig.spineTilt} 150 292)`
  );

  protected readonly leftUpperArmTransform = computed(
    () => `rotate(${this.character().rig.leftUpperArm} 115 224)`
  );

  protected readonly leftForearmTransform = computed(
    () => `rotate(${this.character().rig.leftForearm} 95 256)`
  );

  protected readonly rightUpperArmTransform = computed(
    () => `rotate(${this.character().rig.rightUpperArm} 185 224)`
  );

  protected readonly rightForearmTransform = computed(
    () => `rotate(${this.character().rig.rightForearm} 205 256)`
  );

  protected readonly leftThighTransform = computed(
    () => `rotate(${this.character().rig.leftThigh} 132 292)`
  );

  protected readonly leftShinTransform = computed(
    () => `rotate(${this.character().rig.leftShin} 130 338)`
  );

  protected readonly rightThighTransform = computed(
    () => `rotate(${this.character().rig.rightThigh} 168 292)`
  );

  protected readonly rightShinTransform = computed(
    () => `rotate(${this.character().rig.rightShin} 170 338)`
  );

  protected readonly headTransform = computed(() => {
    const c = this.character();
    const hs = c.headScale;
    const sx = (hs / c.bodyBuild).toFixed(3);
    const sy = (hs / c.bodyHeight).toFixed(3);
    const yawShift = this.dragYaw() * 0.14;
    return `translate(${150 + yawShift}, 196) rotate(${c.rig.headTilt}) scale(${sx}, ${sy}) translate(-150, -196)`;
  });

  protected readonly leftEarTransform = computed(() => {
    const c = this.character();
    return `translate(94, ${133 + c.earY}) scale(${c.earScale}) translate(-94, -133)`;
  });

  protected readonly rightEarTransform = computed(() => {
    const c = this.character();
    return `translate(206, ${133 + c.earY}) scale(${c.earScale}) translate(-206, -133)`;
  });

  protected earOuterPath(side: 'left' | 'right'): string {
    const style = this.character().earStyle;
    const x = side === 'left' ? 94 : 206;
    const dir = side === 'left' ? -1 : 1;
    switch (style) {
      case 'pointed-elf':
        return `M${x},121 C${x + dir * 8},116 ${x + dir * 19},110 ${x + dir * 21},114 C${x + dir * 17},126 ${x + dir * 13},144 ${x},147 Z`;
      case 'compact-tuck':
        return `M${x},122 C${x + dir * 7},122 ${x + dir * 7},144 ${x},144 Z`;
      case 'wide-cup':
        return `M${x},118 C${x + dir * 16},117 ${x + dir * 16},149 ${x},148 Z`;
      case 'heart-lobe':
        return `M${x},120 C${x + dir * 11},116 ${x + dir * 12},138 ${x + dir * 6},149 C${x + dir * 2},152 ${x},148 ${x},144 Z`;
      case 'small-flat':
        return `M${x},124 C${x + dir * 8},125 ${x + dir * 8},141 ${x},142 Z`;
      case 'classic-round':
      default:
        return `M${x},118 C${x + dir * 13},118 ${x + dir * 13},148 ${x},148 Z`;
    }
  }

  protected earInnerPath(side: 'left' | 'right'): string {
    const style = this.character().earStyle;
    const x = side === 'left' ? 95 : 205;
    const dir = side === 'left' ? -1 : 1;
    if (style === 'pointed-elf') {
      return `M${x},125 C${x + dir * 8},120 ${x + dir * 14},117 ${x + dir * 13},123 C${x + dir * 10},133 ${x + dir * 6},140 ${x},141 Z`;
    }
    if (style === 'compact-tuck' || style === 'small-flat') {
      return `M${x},127 C${x + dir * 4},127 ${x + dir * 4},139 ${x},139 Z`;
    }
    return `M${x},124 C${x + dir * 7},124 ${x + dir * 7},142 ${x},142 Z`;
  }

  protected readonly faceParallaxTransform = computed(() => {
    const yaw = this.dragYaw();
    const look = this.cursorLook();
    const px = yaw * 0.32 + look.x * 2.2;
    const py = look.y * 1.4;
    return `translate(${px.toFixed(2)}, ${py.toFixed(2)})`;
  });

  protected readonly braidTransform = computed(() => {
    const c = this.character();
    return c.hairFlip ? 'translate(300, 0) scale(-1, 1)' : '';
  });

  protected readonly hairGroupTransform = computed(() => {
    const c = this.character();
    const flip = c.hairFlip ? 'translate(300, 0) scale(-1, 1)' : '';
    const scale = `translate(150, 100) scale(${c.hairScale}) translate(-150, -100)`;
    const yOff = `translate(0, ${c.hairY})`;
    return `${yOff} ${scale} ${flip}`.trim();
  });

  protected readonly faceShapePath = computed(() => {
    const c = this.character();
    const w = 60 * c.faceWidth;
    const j = 52 * c.faceJaw;
    switch (c.faceShape) {
      case 'round':
        return `M${150 - w},124 C${150 - w},74 ${150 - w * 0.65},62 150,62 C${150 + w * 0.65},62 ${150 + w},74 ${150 + w},124 C${150 + w},168 ${150 + j * 0.72},189 150,189 C${150 - j * 0.72},189 ${150 - w},168 ${150 - w},124 Z`;
      case 'heart':
        return `M${150 - w * 1.03},118 C${150 - w * 1.03},74 ${150 - w * 0.6},62 150,62 C${150 + w * 0.6},62 ${150 + w * 1.03},74 ${150 + w * 1.03},118 C${150 + w},156 ${150 + j * 0.48},186 150,192 C${150 - j * 0.48},186 ${150 - w},156 ${150 - w * 1.03},118 Z`;
      case 'square':
        return `M${150 - w},120 C${150 - w},72 ${150 - w * 0.65},62 150,62 C${150 + w * 0.65},62 ${150 + w},72 ${150 + w},120 L${150 + j * 0.96},164 C${150 + j * 0.85},184 ${150 + j * 0.45},188 150,188 C${150 - j * 0.45},188 ${150 - j * 0.85},184 ${150 - j * 0.96},164 Z`;
      case 'diamond':
        return `M${150 - w * 1.04},126 C${150 - w * 0.92},76 ${150 - w * 0.5},60 150,60 C${150 + w * 0.5},60 ${150 + w * 0.92},76 ${150 + w * 1.04},126 C${150 + w * 0.85},164 ${150 + j * 0.44},188 150,193 C${150 - j * 0.44},188 ${150 - w * 0.85},164 ${150 - w * 1.04},126 Z`;
      case 'long':
        return `M${150 - w * 0.92},120 C${150 - w * 0.92},68 ${150 - w * 0.55},58 150,58 C${150 + w * 0.55},58 ${150 + w * 0.92},68 ${150 + w * 0.92},120 C${150 + w * 0.9},172 ${150 + j * 0.55},194 150,194 C${150 - j * 0.55},194 ${150 - w * 0.9},172 ${150 - w * 0.92},120 Z`;
      case 'soft':
        return `M${150 - w * 1.02},124 C${150 - w * 1.02},74 ${150 - w * 0.6},62 150,62 C${150 + w * 0.6},62 ${150 + w * 1.02},74 ${150 + w * 1.02},124 C${150 + w * 1.06},170 ${150 + j * 0.78},189 150,189 C${150 - j * 0.78},189 ${150 - w * 1.06},170 ${150 - w * 1.02},124 Z`;
      case 'angular':
        return `M${150 - w * 0.98},122 C${150 - w * 0.95},74 ${150 - w * 0.58},61 150,61 C${150 + w * 0.58},61 ${150 + w * 0.95},74 ${150 + w * 0.98},122 L${150 + j * 0.82},166 L150,192 L${150 - j * 0.82},166 Z`;
      case 'oval':
      default:
        return `M${150 - w},122 C${150 - w},72 ${150 - w * 0.58},60 150,60 C${150 + w * 0.58},60 ${150 + w},72 ${150 + w},122 C${150 + w},168 ${150 + j * 0.58},190 150,190 C${150 - j * 0.58},190 ${150 - w},168 ${150 - w},122 Z`;
    }
  });

  protected readonly effectiveEyeStyle = computed(() => {
    const exp = this.expression();
    if (exp === 'laugh') return 'cheerful-arc';
    if (exp === 'cool') return 'cool-half';
    if (exp === 'surprised') return 'round-curious';
    if (exp === 'sleepy') return 'chill-sleepy';
    return this.character().eyeStyle;
  });

  protected readonly effectiveMouthStyle = computed(() => {
    const exp = this.expression();
    if (exp === 'happy') return 'open-smile';
    if (exp === 'laugh') return 'big-laugh';
    if (exp === 'cool') return 'cool-smirk';
    if (exp === 'surprised') return 'surprised-o';
    if (exp === 'shy') return 'sweet-pout';
    if (exp === 'wink') return 'open-smile';
    return this.character().mouthStyle;
  });

  protected readonly isLeftEyeClosed = computed(
    () =>
      this.expression() === 'wink' ||
      this.reaction() === 'wink' ||
      this.character().eyeStyle === 'wink-left'
  );

  protected readonly isRightEyeClosed = computed(() => false);

  protected readonly pupilOffsetX = computed(() => this.cursorLook().x * 3.4);
  protected readonly pupilOffsetY = computed(() => this.cursorLook().y * 2.5);

  protected readonly eyesGroupTransform = computed(
    () => `translate(0, ${this.character().eyeY})`
  );

  protected readonly leftEyeTransform = computed(() => {
    const c = this.character();
    const x = 125 - c.eyeSpacing;
    return `translate(${x}, 121) rotate(${c.eyeTilt}) scale(${c.eyeScale})`;
  });

  protected readonly rightEyeTransform = computed(() => {
    const c = this.character();
    const x = 175 + c.eyeSpacing;
    return `translate(${x}, 121) rotate(${-c.eyeTilt}) scale(${c.eyeScale})`;
  });

  protected readonly irisRadius = computed(() => {
    const style = this.effectiveEyeStyle();
    if (style === 'round-curious' || style === 'starry-anime') return 9.2;
    if (style === 'classic-oval') return 7.6;
    return 8.7;
  });

  protected readonly lashStrokeWidth = computed(() => {
    const style = this.effectiveEyeStyle();
    if (style === 'sparkly-lashes' || style === 'cat-eye') return 3.6;
    return 2.4;
  });

  protected readonly eyeScleraPath = computed(() => {
    const style = this.effectiveEyeStyle();
    if (style === 'round-curious') {
      return 'M-14,0 C-14,-11.5 14,-11.5 14,0 C14,11.5 -14,11.5 -14,0 Z';
    }
    if (style === 'gentle-almond') {
      return 'M-15,1 C-10,-8 10,-8 15,1 C10,9 -10,9 -15,1 Z';
    }
    if (style === 'cat-eye') {
      return 'M-15,2 C-9,-9 9,-11 16,-2 C10,9 -9,9 -15,2 Z';
    }
    return 'M-15,1 C-12,-10 12,-10 15,1 C12,11.5 -12,11.5 -15,1 Z';
  });

  protected upperLashPath(side: 'left' | 'right'): string {
    const style = this.effectiveEyeStyle();
    if (style === 'sparkly-lashes' || style === 'cat-eye') {
      return side === 'left'
        ? 'M-17,-3 L-14,-1 C-9,-9 9,-9 14,-1'
        : 'M-14,-1 C-9,-9 9,-9 14,-1 L17,-3';
    }
    return 'M-15,0 C-10,-9 10,-9 15,0';
  }

  protected starCatchlightPoints(cx: number, cy: number): string {
    const x = cx;
    const y = cy + 2.5;
    return `${x},${y - 3} ${x + 1},${y - 1} ${x + 3},${y} ${x + 1},${y + 1} ${x},${y + 3} ${x - 1},${y + 1} ${x - 3},${y} ${x - 1},${y - 1}`;
  }

  protected readonly eyebrowPath = computed(() => {
    switch (this.character().eyebrowStyle) {
      case 'thick-straight':
        return 'M-15,-2 Q0,-4 15,-2 L15,3 Q0,1 -15,3 Z';
      case 'thin-curved':
        return 'M-15,2 Q0,-7 15,1 Q0,-4 -15,2 Z';
      case 'bushy':
        return 'M-16,-3 Q0,-7 16,-2 L15,5 Q0,1 -15,4 Z';
      case 'angled-fierce':
        return 'M-15,3 L-4,-5 L15,0 L13,4 L-4,-1 L-14,5 Z';
      case 'cheerful-raised':
        return 'M-14,3 Q0,-9 14,3 Q0,-4 -14,3 Z';
      case 'soft-rounded':
        return 'M-13,1 Q0,-5 13,1 Q0,-1 -13,1 Z';
      case 'minimal':
        return 'M-12,0 Q0,-4 12,0';
      case 'natural-arch':
      default:
        return 'M-15,2 Q-2,-7 15,0 Q1,-2 -15,4 Z';
    }
  });

  protected readonly leftBrowTransform = computed(() => {
    const c = this.character();
    const x = 125 - c.eyebrowSpacing;
    const exp = this.expression();
    const expY = exp === 'surprised' ? -6 : exp === 'anger' ? 4 : 0;
    const expTilt = exp === 'anger' ? 20 : exp === 'sorrow' ? -16 : 0;
    return `translate(${x}, ${97 + c.eyebrowY + expY}) rotate(${c.eyebrowTilt + expTilt}) scale(${c.eyebrowScale})`;
  });

  protected readonly rightBrowTransform = computed(() => {
    const c = this.character();
    const x = 175 + c.eyebrowSpacing;
    const exp = this.expression();
    const expY = exp === 'surprised' ? -6 : exp === 'anger' ? 4 : 0;
    const expTilt = exp === 'anger' ? 20 : exp === 'sorrow' ? -16 : 0;
    return `translate(${x}, ${97 + c.eyebrowY + expY}) scale(-1, 1) rotate(${c.eyebrowTilt + expTilt}) scale(${c.eyebrowScale})`;
  });

  protected readonly noseTransform = computed(() => {
    const c = this.character();
    return `translate(150, ${137 + c.noseY}) scale(${c.noseScale})`;
  });

  protected readonly mouthTransform = computed(() => {
    const c = this.character();
    return `translate(150, ${160 + c.mouthY}) scale(${c.mouthWidth * c.mouthScale}, ${c.mouthScale})`;
  });

  protected readonly facialHairTransform = computed(() => {
    const c = this.character();
    return `translate(150, ${159 + c.facialHairY}) scale(${c.facialHairScale})`;
  });

  protected readonly glassesTransform = computed(() => {
    const c = this.character();
    return `translate(150, ${121 + c.glassesY}) scale(${c.glassesScale})`;
  });
}
