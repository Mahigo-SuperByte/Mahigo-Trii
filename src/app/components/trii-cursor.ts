import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TriiStore } from '../services/trii-store';

interface TrailPoint {
  x: number;
  y: number;
  life: number;
  size: number;
}

@Component({
  selector: 'app-trii-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.cursorEnabled() && !isTouch()) {
      <div #overlayRef class="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
        <canvas #trailCanvas class="absolute inset-0 w-full h-full block"></canvas>

        @if (visible()) {
          <div
            #ringEl
            class="fixed top-0 left-0 rounded-full border-2 will-change-transform transition-[width,height,border-color,background-color] duration-75"
            style="transform: translate3d(-100px, -100px, 0) translate(-50%, -50%)"
            [style.width.px]="hoveringInteractive() ? 30 : 20"
            [style.height.px]="hoveringInteractive() ? 30 : 20"
            [style.borderColor]="hoveringInteractive() ? '#0EA5E9' : '#0F172A'"
            [style.background]="hoveringInteractive() ? 'rgba(14,165,233,0.14)' : 'rgba(255,255,255,0.2)'"
          ></div>
          <div
            #dotEl
            class="fixed top-0 left-0 w-2 h-2 rounded-full bg-sky-500 shadow-xs will-change-transform"
            style="transform: translate3d(-100px, -100px, 0) translate(-50%, -50%)"
          ></div>
        }
      </div>
    }
  `,
})
export class TriiCursor implements AfterViewInit, OnDestroy {
  protected readonly store = inject(TriiStore);
  private readonly overlayRef = viewChild<ElementRef<HTMLDivElement>>('overlayRef');
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('trailCanvas');
  private readonly ringElRef = viewChild<ElementRef<HTMLDivElement>>('ringEl');
  private readonly dotElRef = viewChild<ElementRef<HTMLDivElement>>('dotEl');

  protected readonly visible = signal(false);
  protected readonly isTouch = signal(false);
  protected readonly hoveringInteractive = signal(false);

  private targetX = -100;
  private targetY = -100;
  private ringX = -100;
  private ringY = -100;
  private points: TrailPoint[] = [];
  private rafId = 0;
  private canvasHasPaint = false;
  private lastDpr = 1;
  private lastCssWidth = 0;
  private lastCssHeight = 0;

  constructor() {
    effect(() => {
      const enabled = this.store.cursorEnabled();
      const touch = this.isTouch();
      this.canvasRef();
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('trii-cursor-active', enabled && !touch);
      }
      if (enabled && !touch) {
        queueMicrotask(() => this.syncCanvasDimensions());
      } else {
        this.points = [];
      }
    });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('pointerdown', this.onMove, { passive: true });
    window.addEventListener('pointerleave', this.onLeave);
    window.addEventListener('resize', this.syncCanvasDimensions);
    this.syncCanvasDimensions();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerdown', this.onMove);
    window.removeEventListener('pointerleave', this.onLeave);
    window.removeEventListener('resize', this.syncCanvasDimensions);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('trii-cursor-active');
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private scheduleTick(): void {
    if (typeof window === 'undefined' || this.rafId) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly syncCanvasDimensions = (): void => {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas || typeof window === 'undefined') return;
    const rect = this.overlayRef()?.nativeElement.getBoundingClientRect() ?? canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width || window.innerWidth));
    const cssH = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (
      canvas.width !== targetW ||
      canvas.height !== targetH ||
      this.lastDpr !== dpr ||
      this.lastCssWidth !== cssW ||
      this.lastCssHeight !== cssH
    ) {
      canvas.width = targetW;
      canvas.height = targetH;
      this.lastDpr = dpr;
      this.lastCssWidth = cssW;
      this.lastCssHeight = cssH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
  };

  private applyCursorTransforms(): void {
    const dotEl = this.dotElRef()?.nativeElement;
    if (dotEl) {
      dotEl.style.transform = `translate3d(${this.targetX.toFixed(1)}px, ${this.targetY.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
    const ringEl = this.ringElRef()?.nativeElement;
    if (ringEl) {
      ringEl.style.transform = `translate3d(${this.ringX.toFixed(1)}px, ${this.ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      this.isTouch.set(true);
      return;
    }
    this.isTouch.set(false);
    this.syncCanvasDimensions();

    const overlay = this.overlayRef()?.nativeElement;
    const rect = overlay?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : e.clientX;
    const y = rect ? e.clientY - rect.top : e.clientY;

    if (!this.visible()) {
      this.ringX = x;
      this.ringY = y;
      this.visible.set(true);
    }

    this.targetX = x;
    this.targetY = y;

    const target = e.target as HTMLElement | null;
    const interactive = Boolean(
      target?.closest('button, a, input, select, textarea, label, [role="button"], [data-bone]')
    );
    this.hoveringInteractive.set(interactive);

    if (this.store.cursorTrailsEnabled()) {
      const last = this.points[this.points.length - 1];
      const dist = last ? Math.hypot(x - last.x, y - last.y) : 99;
      if (dist >= 1.5) {
        this.points.push({
          x,
          y,
          life: 1,
          size: interactive ? 5.5 : 4.2,
        });
        if (this.points.length > 24) {
          this.points.shift();
        }
      }
    }

    this.applyCursorTransforms();
    this.scheduleTick();
  };

  private readonly onLeave = (): void => {
    this.visible.set(false);
  };

  private readonly tick = (): void => {
    this.rafId = 0;
    this.syncCanvasDimensions();

    this.ringX += (this.targetX - this.ringX) * 0.56;
    this.ringY += (this.targetY - this.ringY) * 0.56;
    this.applyCursorTransforms();

    const canvas = this.canvasRef()?.nativeElement;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (this.canvasHasPaint || this.points.length > 0) {
          ctx.clearRect(0, 0, this.lastCssWidth || canvas.width, this.lastCssHeight || canvas.height);
          this.canvasHasPaint = false;
        }
        if (this.store.cursorEnabled() && this.store.cursorTrailsEnabled() && this.points.length > 0) {
          // Connect segments smoothly right into exact pointer center (targetX, targetY)
          for (let i = 0; i < this.points.length; i++) {
            const p = this.points[i];
            p.life -= 0.075;
            if (p.life <= 0) continue;

            const next = i < this.points.length - 1 ? this.points[i + 1] : null;
            if (next && next.life > 0) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(next.x, next.y);
              ctx.strokeStyle = `rgba(14, 165, 233, ${(p.life * 0.34).toFixed(3)})`;
              ctx.lineWidth = Math.max(1.5, p.size * 1.15 * p.life);
              ctx.lineCap = 'round';
              ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.9, p.size * 0.65 * p.life), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(56, 189, 248, ${(p.life * 0.45).toFixed(3)})`;
            ctx.fill();
            this.canvasHasPaint = true;
          }

          const head = this.points[this.points.length - 1];
          if (head && head.life > 0.1 && this.visible()) {
            ctx.beginPath();
            ctx.moveTo(head.x, head.y);
            ctx.lineTo(this.targetX, this.targetY);
            ctx.strokeStyle = `rgba(14, 165, 233, ${(head.life * 0.4).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.8, head.size * head.life);
            ctx.lineCap = 'round';
            ctx.stroke();
            this.canvasHasPaint = true;
          }

          this.points = this.points.filter((p) => p.life > 0.05);
        } else {
          this.points = [];
        }
      }
    }

    const ringDist = Math.hypot(this.targetX - this.ringX, this.targetY - this.ringY);
    if (this.points.length > 0 || this.canvasHasPaint || ringDist > 0.4) {
      this.scheduleTick();
    }
  };
}
