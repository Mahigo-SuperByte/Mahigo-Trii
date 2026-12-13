import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TriiCategoryId } from '../core/trii-types';
import { TriiStore } from '../services/trii-store';

@Component({
  selector: 'app-category-nav',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Character feature categories" class="flex flex-col gap-2 w-full">
      <!-- Face Shape -->
      <button type="button" (click)="select('faceShape')" [class]="btnClass('faceShape')">
        <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="none" stroke="currentColor" stroke-width="2" />
          <circle cx="10.5" cy="12" r="1.4" fill="currentColor" />
          <circle cx="17.5" cy="12" r="1.4" fill="currentColor" />
          <path d="M10,16.5 Q14,20 18,16.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <span class="truncate">Face Shape</span>
      </button>

      <!-- Hair -->
      <button type="button" (click)="select('hair')" [class]="btnClass('hair')">
        <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="#1E293B" />
          <circle cx="14.5" cy="15.5" r="6" fill="#FFFFFF" />
          <path d="M7.5,14 C8,7.5 19,7.5 20.5,14 C18,11.5 15,11 12,12.5 C10,13.5 8.5,14 7.5,14 Z" fill="#1E293B" />
        </svg>
        <span class="truncate">Hair</span>
      </button>

      <!-- Eyebrows + Eyes -->
      <div class="grid grid-cols-2 gap-2">
        <button type="button" (click)="select('eyebrows')" [class]="btnClass('eyebrows')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <path d="M3,15 Q7.5,10.5 12,14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            <path d="M16,14 Q20.5,10.5 25,15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
          </svg>
          <span class="truncate">Brows</span>
        </button>

        <button type="button" (click)="select('eyes')" [class]="btnClass('eyes')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <ellipse cx="9.5" cy="14" rx="4.2" ry="3.2" fill="none" stroke="currentColor" stroke-width="1.8" />
            <circle cx="9.5" cy="14" r="1.8" fill="currentColor" />
            <ellipse cx="18.5" cy="14" rx="4.2" ry="3.2" fill="none" stroke="currentColor" stroke-width="1.8" />
            <circle cx="18.5" cy="14" r="1.8" fill="currentColor" />
          </svg>
          <span class="truncate">Eyes</span>
        </button>
      </div>

      <!-- Nose + Mouth -->
      <div class="grid grid-cols-2 gap-2">
        <button type="button" (click)="select('nose')" [class]="btnClass('nose')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <path d="M14,6 C13,12 10,16 11,19 C12,21 16,21 17,19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
          </svg>
          <span class="truncate">Nose</span>
        </button>

        <button type="button" (click)="select('mouth')" [class]="btnClass('mouth')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <path d="M5,14 Q10,9 14,11 Q18,9 23,14 Q14,21 5,14 Z" fill="currentColor" />
            <path d="M7,14 H21" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span class="truncate">Mouth</span>
        </button>
      </div>

      <!-- Ear (Mii Ear & Earrings!) -->
      <button type="button" (click)="select('ear')" [class]="btnClass('ear')">
        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] shrink-0">hearing</mat-icon>
        <span class="truncate">Ear &amp; Earrings</span>
      </button>

      <!-- Facial Hair + Glasses -->
      <div class="grid grid-cols-2 gap-2">
        <button type="button" (click)="select('facialHair')" [class]="btnClass('facialHair')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <circle cx="14" cy="13" r="9" fill="none" stroke="currentColor" stroke-width="1.8" />
            <path d="M6.5,14.5 C7,20 11,22 14,22 C17,22 21,20 21.5,14.5 C19,17 16,17.5 14,17 C12,17.5 9,17 6.5,14.5 Z" fill="currentColor" />
          </svg>
          <span class="truncate">Beard</span>
        </button>

        <button type="button" (click)="select('glasses')" [class]="btnClass('glasses')">
          <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
            <circle cx="8.5" cy="14" r="4.5" fill="none" stroke="currentColor" stroke-width="2" />
            <circle cx="19.5" cy="14" r="4.5" fill="none" stroke="currentColor" stroke-width="2" />
            <line x1="13" y1="14" x2="15" y2="14" stroke="currentColor" stroke-width="2" />
          </svg>
          <span class="truncate">Glasses</span>
        </button>
      </div>

      <!-- Face Paint (UGC) -->
      <button type="button" (click)="select('facePaint')" [class]="btnClass('facePaint')">
        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] shrink-0 text-rose-500">brush</mat-icon>
        <span class="truncate">Face Paint (UGC)</span>
      </button>

      <!-- Body & Dresses -->
      <button type="button" (click)="select('body')" [class]="btnClass('body')">
        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] shrink-0">checkroom</mat-icon>
        <span class="truncate">Body &amp; Dresses</span>
      </button>

      <!-- Skeleton Rigging (.rig) -->
      <button type="button" (click)="select('rigging')" [class]="btnClass('rigging')">
        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] shrink-0 text-sky-600">accessibility_new</mat-icon>
        <span class="truncate">Rigging &amp; Poses</span>
      </button>

      <!-- Favorite Color + Profile -->
      <button type="button" (click)="select('favoriteColor')" [class]="btnClass('favoriteColor')">
        <svg viewBox="0 0 28 28" class="w-5 h-5 shrink-0" aria-hidden="true">
          <polygon
            points="14,3.5 17.2,10.2 24.5,11.2 19.2,16.3 20.5,23.5 14,20 7.5,23.5 8.8,16.3 3.5,11.2 10.8,10.2"
            fill="#F97316"
            stroke="#EA580C"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
        </svg>
        <span class="truncate">Favorite Color</span>
      </button>

      <button type="button" (click)="select('profile')" [class]="btnClass('profile')">
        <mat-icon class="!text-[20px] !w-[20px] !h-[20px] shrink-0">badge</mat-icon>
        <span class="truncate">Name &amp; Voice</span>
      </button>
    </nav>
  `,
})
export class CategoryNav {
  protected readonly store = inject(TriiStore);

  protected select(id: TriiCategoryId): void {
    this.store.selectCategory(id);
  }

  protected btnClass(id: TriiCategoryId): string {
    const active = this.store.activeCategory() === id;
    const base =
      'w-full flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-[14px] font-semibold transition-all duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500';
    if (active) {
      return `${base} bg-[#E8F2FF] text-slate-900 border-2 border-[#4A90E2] shadow-[0_4px_14px_rgba(74,144,226,0.18)]`;
    }
    return `${base} bg-white/95 text-slate-700 border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.05)] hover:bg-white hover:border-slate-300 hover:translate-x-0.5`;
  }
}
