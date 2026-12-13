import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TriiRegionCode } from '../core/trii-types';

@Component({
  selector: 'app-trii-flag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.viewBox]="'0 0 28 18'"
      [class]="sizeClass()"
      class="inline-block shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10"
      aria-hidden="true"
    >
      @switch (code()) {
        @case ('BD') {
          <rect width="28" height="18" fill="#006A4E" />
          <circle cx="12.5" cy="9" r="5" fill="#F42A41" />
        }
        @case ('JP') {
          <rect width="28" height="18" fill="#FFFFFF" />
          <circle cx="14" cy="9" r="4.8" fill="#BC002D" />
        }
        @case ('US') {
          <rect width="28" height="18" fill="#FFFFFF" />
          <rect y="0" width="28" height="2.6" fill="#B22234" />
          <rect y="5.2" width="28" height="2.6" fill="#B22234" />
          <rect y="10.4" width="28" height="2.6" fill="#B22234" />
          <rect y="15.4" width="28" height="2.6" fill="#B22234" />
          <rect width="13" height="10.4" fill="#3C3B6E" />
          <circle cx="3.5" cy="3" r="0.8" fill="#FFF" />
          <circle cx="6.5" cy="3" r="0.8" fill="#FFF" />
          <circle cx="9.5" cy="3" r="0.8" fill="#FFF" />
          <circle cx="5" cy="5.5" r="0.8" fill="#FFF" />
          <circle cx="8" cy="5.5" r="0.8" fill="#FFF" />
          <circle cx="3.5" cy="8" r="0.8" fill="#FFF" />
          <circle cx="6.5" cy="8" r="0.8" fill="#FFF" />
          <circle cx="9.5" cy="8" r="0.8" fill="#FFF" />
        }
        @case ('GB') {
          <rect width="28" height="18" fill="#012169" />
          <path d="M0,0 L28,18 M28,0 L0,18" stroke="#FFFFFF" stroke-width="3.2" />
          <path d="M0,0 L28,18 M28,0 L0,18" stroke="#C8102E" stroke-width="1.6" />
          <path d="M14,0 V18 M0,9 H28" stroke="#FFFFFF" stroke-width="5" />
          <path d="M14,0 V18 M0,9 H28" stroke="#C8102E" stroke-width="3" />
        }
        @case ('BR') {
          <rect width="28" height="18" fill="#009C3B" />
          <polygon points="14,2.2 25,9 14,15.8 3,9" fill="#FFDF00" />
          <circle cx="14" cy="9" r="3.6" fill="#002776" />
          <path d="M10.8,8.5 Q14,7.4 17.2,9.8" stroke="#FFFFFF" stroke-width="0.9" fill="none" />
        }
        @case ('FR') {
          <rect width="9.4" height="18" x="0" fill="#0055A4" />
          <rect width="9.4" height="18" x="9.3" fill="#FFFFFF" />
          <rect width="9.4" height="18" x="18.6" fill="#EF4135" />
        }
        @case ('KR') {
          <rect width="28" height="18" fill="#FFFFFF" />
          <circle cx="14" cy="9" r="4.5" fill="#CD2E3A" />
          <path d="M9.5,9 A4.5,4.5 0 0,0 18.5,9 A2.25,2.25 0 0,0 14,9 A2.25,2.25 0 0,1 9.5,9 Z" fill="#0047A0" />
          <path d="M5,4 L7,6 M4,5 L6,7 M21,6 L23,4 M22,7 L24,5" stroke="#1E293B" stroke-width="1.1" />
        }
        @case ('IN') {
          <rect width="28" height="6" y="0" fill="#FF9933" />
          <rect width="28" height="6" y="6" fill="#FFFFFF" />
          <rect width="28" height="6" y="12" fill="#138808" />
          <circle cx="14" cy="9" r="2.2" fill="none" stroke="#000080" stroke-width="0.9" />
        }
        @case ('CA') {
          <rect width="7" height="18" x="0" fill="#D80621" />
          <rect width="14" height="18" x="7" fill="#FFFFFF" />
          <rect width="7" height="18" x="21" fill="#D80621" />
          <polygon points="14,4.5 15.5,8 18.5,7.5 16.5,10.2 17.5,12 14.5,11.5 14.5,14 13.5,14 13.5,11.5 10.5,12 11.5,10.2 9.5,7.5 12.5,8" fill="#D80621" />
        }
        @case ('DE') {
          <rect width="28" height="6" y="0" fill="#18181B" />
          <rect width="28" height="6" y="6" fill="#DD0000" />
          <rect width="28" height="6" y="12" fill="#FFCE00" />
        }
        @case ('NG') {
          <rect width="9.4" height="18" x="0" fill="#008751" />
          <rect width="9.4" height="18" x="9.3" fill="#FFFFFF" />
          <rect width="9.4" height="18" x="18.6" fill="#008751" />
        }
        @case ('AU') {
          <rect width="28" height="18" fill="#00008B" />
          <rect width="12" height="8" fill="#012169" />
          <path d="M6,0 V8 M0,4 H12" stroke="#FFFFFF" stroke-width="2" />
          <path d="M6,0 V8 M0,4 H12" stroke="#C8102E" stroke-width="1" />
          <circle cx="20" cy="5" r="1" fill="#FFF" />
          <circle cx="23" cy="9" r="1" fill="#FFF" />
          <circle cx="19" cy="12" r="1" fill="#FFF" />
          <circle cx="7" cy="13" r="1.4" fill="#FFF" />
        }
      }
    </svg>
  `,
})
export class TriiFlag {
  readonly code = input.required<TriiRegionCode>();
  readonly sizeClass = input<string>('w-7 h-[18px]');
}
