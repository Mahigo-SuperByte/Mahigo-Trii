import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TriiStore } from '../services/trii-store';

@Component({
  selector: 'app-face-paint-editor',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Custom UGC face paint studio"
      class="bg-white/95 rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 flex flex-col gap-3"
    >
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 class="font-display text-base font-bold text-slate-900">Custom Face Paint (UGC)</h2>
          <p class="text-[11px] text-slate-500">Paint directly onto your Trii face mask</p>
        </div>
        <button
          type="button"
          (click)="clearPaint()"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
        >
          <mat-icon class="!text-[15px] !w-[15px] !h-[15px]">delete_sweep</mat-icon>
          <span>Clear</span>
        </button>
      </div>

      <!-- Canvas Face Guide + Drawing Surface -->
      <div class="relative mx-auto w-[216px] h-[210px] rounded-2xl border-2 border-slate-200 bg-slate-50 overflow-hidden shadow-inner">
        <svg viewBox="0 0 216 210" class="pointer-events-none absolute inset-0 w-full h-full opacity-55" aria-hidden="true">
          <path
            d="M24,95 C24,25 192,25 192,95 C192,162 152,192 108,192 C64,192 24,162 24,95 Z"
            [attr.fill]="store.character().skinColor"
            stroke="#64748B"
            stroke-width="2"
            stroke-dasharray="4 3"
          />
          <circle cx="71" cy="95" r="10" fill="none" stroke="#64748B" stroke-width="1.4" stroke-dasharray="3 2" />
          <circle cx="145" cy="95" r="10" fill="none" stroke="#64748B" stroke-width="1.4" stroke-dasharray="3 2" />
          <path d="M88,150 Q108,162 128,150" fill="none" stroke="#64748B" stroke-width="1.5" stroke-dasharray="3 2" />
        </svg>

        <canvas
          #paintCanvas
          width="216"
          height="210"
          (pointerdown)="startStroke($event)"
          (pointermove)="moveStroke($event)"
          (pointerup)="endStroke()"
          (pointerleave)="endStroke()"
          class="relative z-10 w-full h-full touch-none cursor-crosshair"
        ></canvas>
      </div>

      <!-- Brush Color Swatches & Tools -->
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          @for (c of palette; track c) {
            <button
              type="button"
              (click)="selectBrushColor(c)"
              [attr.aria-label]="'Paint color ' + c"
              class="w-6 h-6 rounded-full cursor-pointer transition-transform"
              [style.backgroundColor]="c"
              [class.ring-2]="brushColor() === c && !eraser()"
              [class.ring-sky-500]="brushColor() === c && !eraser()"
              [class.ring-offset-1]="brushColor() === c && !eraser()"
              [class.scale-110]="brushColor() === c && !eraser()"
            ></button>
          }
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            (click)="eraser.set(!eraser())"
            [attr.aria-pressed]="eraser()"
            class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer"
            [class.bg-sky-50]="eraser()"
            [class.border-sky-400]="eraser()"
            [class.text-sky-900]="eraser()"
            [class.bg-slate-50]="!eraser()"
            [class.border-slate-200]="!eraser()"
            [class.text-slate-600]="!eraser()"
          >
            Eraser
          </button>
          <button
            type="button"
            (click)="mirror.set(!mirror())"
            [attr.aria-pressed]="mirror()"
            class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer"
            [class.bg-sky-50]="mirror()"
            [class.border-sky-400]="mirror()"
            [class.text-sky-900]="mirror()"
            [class.bg-slate-50]="!mirror()"
            [class.border-slate-200]="!mirror()"
            [class.text-slate-600]="!mirror()"
          >
            Mirror
          </button>
        </div>
      </div>

      <!-- Brush Size & Quick UGC Stamps -->
      <div class="flex items-center gap-2">
        <span class="text-[11px] font-semibold text-slate-500 shrink-0">Size {{ brushSize() }}px</span>
        <input
          type="range"
          min="2"
          max="18"
          step="1"
          [value]="brushSize()"
          (input)="onSizeChange($event)"
          class="trii-slider"
        />
      </div>

      <div class="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          (click)="applyStamp('whiskers')"
          class="py-1.5 px-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
        >
          Cat Whiskers
        </button>
        <button
          type="button"
          (click)="applyStamp('stars')"
          class="py-1.5 px-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
        >
          Star Cheeks
        </button>
        <button
          type="button"
          (click)="applyStamp('hero-mask')"
          class="py-1.5 px-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
        >
          Hero Visor
        </button>
      </div>
    </section>
  `,
})
export class FacePaintEditor implements AfterViewInit {
  protected readonly store = inject(TriiStore);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('paintCanvas');

  protected readonly palette = ['#1E293B', '#E11D48', '#2563EB', '#10B981', '#F59E0B', '#FFFFFF'];
  protected readonly brushColor = signal<string>('#E11D48');
  protected readonly brushSize = signal<number>(6);
  protected readonly eraser = signal<boolean>(false);
  protected readonly mirror = signal<boolean>(true);

  private drawing = false;
  private lastX = 0;
  private lastY = 0;

  ngAfterViewInit(): void {
    const existing = this.store.character().facePaintDataUrl;
    const canvas = this.canvasRef()?.nativeElement;
    if (existing && canvas && typeof Image !== 'undefined') {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = existing;
      }
    }
  }

  protected selectBrushColor(hex: string): void {
    this.brushColor.set(hex);
    this.eraser.set(false);
  }

  protected onSizeChange(event: Event): void {
    const val = Number.parseInt((event.target as HTMLInputElement).value, 10);
    if (Number.isFinite(val)) this.brushSize.set(val);
  }

  protected startStroke(event: PointerEvent): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.lastX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    this.lastY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    this.drawing = true;
    this.drawLine(this.lastX, this.lastY, this.lastX + 0.1, this.lastY + 0.1);
  }

  protected moveStroke(event: PointerEvent): void {
    if (!this.drawing) return;
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    this.drawLine(this.lastX, this.lastY, x, y);
    this.lastX = x;
    this.lastY = y;
  }

  protected endStroke(): void {
    if (!this.drawing) return;
    this.drawing = false;
    this.syncToCharacter();
  }

  protected clearPaint(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    this.store.patchCharacter({ facePaintDataUrl: null });
  }

  protected applyStamp(stamp: 'whiskers' | 'stars' | 'hero-mask'): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';

    if (stamp === 'whiskers') {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(32, 114);
      ctx.lineTo(68, 120);
      ctx.moveTo(28, 128);
      ctx.lineTo(66, 129);
      ctx.moveTo(34, 142);
      ctx.lineTo(68, 137);
      ctx.moveTo(184, 114);
      ctx.lineTo(148, 120);
      ctx.moveTo(188, 128);
      ctx.lineTo(150, 129);
      ctx.moveTo(182, 142);
      ctx.lineTo(148, 137);
      ctx.stroke();
    } else if (stamp === 'stars') {
      ctx.fillStyle = '#F59E0B';
      this.drawStar(ctx, 56, 126, 12);
      this.drawStar(ctx, 160, 126, 12);
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(36, 72, 144, 44, 18);
      ctx.fill();
    }

    this.syncToCharacter();
  }

  private drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(angle) * rad;
      const py = cy + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  private drawLine(x1: number, y1: number, x2: number, y2: number): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = this.brushSize();
    if (this.eraser()) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = this.brushColor();
    }

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (this.mirror()) {
      ctx.beginPath();
      ctx.moveTo(canvas.width - x1, y1);
      ctx.lineTo(canvas.width - x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private syncToCharacter(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    this.store.patchCharacter({ facePaintDataUrl: url }, false);
  }
}
