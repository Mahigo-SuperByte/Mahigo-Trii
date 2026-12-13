import { Injectable, OnDestroy, signal } from '@angular/core';

export type ControllerButtonId =
  | 'a'
  | 'b'
  | 'x'
  | 'y'
  | 'l'
  | 'r'
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'plus';

@Injectable({ providedIn: 'root' })
export class TriiGamepad implements OnDestroy {
  readonly isConnected = signal<boolean>(false);
  readonly connectedName = signal<string>('No Controller Connected');
  readonly lastButton = signal<string>('None');
  readonly leftStick = signal<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly rightStick = signal<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly gamepadEnabled = signal<boolean>(true);

  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private prevButtons: boolean[] = [];
  private actionListener: ((btn: ControllerButtonId) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('gamepadconnected', this.handleConnect);
      window.addEventListener('gamepaddisconnected', this.handleDisconnect);
      this.startPolling();
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('gamepadconnected', this.handleConnect);
      window.removeEventListener('gamepaddisconnected', this.handleDisconnect);
    }
    this.stopPolling();
  }

  registerActionListener(cb: (btn: ControllerButtonId) => void): void {
    this.actionListener = cb;
  }

  setGamepadEnabled(enabled: boolean): void {
    this.gamepadEnabled.set(enabled);
  }

  triggerVirtualButton(btn: ControllerButtonId): void {
    this.lastButton.set(btn.toUpperCase());
    if (this.gamepadEnabled()) {
      this.actionListener?.(btn);
    }
  }

  private readonly handleConnect = (event: GamepadEvent): void => {
    this.isConnected.set(true);
    this.connectedName.set(event.gamepad.id || 'Pro Gamepad Connected');
  };

  private readonly handleDisconnect = (): void => {
    this.isConnected.set(false);
    this.connectedName.set('No Controller Connected');
    this.leftStick.set({ x: 0, y: 0 });
    this.rightStick.set({ x: 0, y: 0 });
  };

  private startPolling(): void {
    if (this.pollTimer || typeof window === 'undefined') return;
    this.pollTimer = setInterval(() => this.poll(), 60);
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private poll(): void {
    if (!this.gamepadEnabled() || typeof navigator === 'undefined' || !navigator.getGamepads) {
      return;
    }
    const pads = navigator.getGamepads();
    const pad = Array.from(pads).find((p): p is Gamepad => p !== null);
    if (!pad) {
      if (this.isConnected()) {
        this.handleDisconnect();
      }
      return;
    }

    if (!this.isConnected()) {
      this.isConnected.set(true);
      this.connectedName.set(pad.id || 'Pro Controller');
    }

    const deadzone = (v: number) => (Math.abs(v) < 0.14 ? 0 : Number(v.toFixed(2)));
    this.leftStick.set({
      x: deadzone(pad.axes[0] ?? 0),
      y: deadzone(pad.axes[1] ?? 0),
    });
    this.rightStick.set({
      x: deadzone(pad.axes[2] ?? 0),
      y: deadzone(pad.axes[3] ?? 0),
    });

    const map: Record<number, ControllerButtonId> = {
      0: 'b',
      1: 'a',
      2: 'y',
      3: 'x',
      4: 'l',
      5: 'r',
      9: 'plus',
      12: 'up',
      13: 'down',
      14: 'left',
      15: 'right',
    };

    for (const [idxStr, btn] of Object.entries(map)) {
      const idx = Number(idxStr);
      const pressed = Boolean(pad.buttons[idx]?.pressed);
      const wasPressed = Boolean(this.prevButtons[idx]);
      if (pressed && !wasPressed) {
        this.lastButton.set(btn.toUpperCase());
        this.actionListener?.(btn);
      }
      this.prevButtons[idx] = pressed;
    }
  }
}
