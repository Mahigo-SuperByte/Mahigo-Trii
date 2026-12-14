import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CategoryNav } from './components/category-nav';
import { CharacterStage } from './components/character-stage';
import { FeatureInspector } from './components/feature-inspector';
import { GeminiBooth } from './components/gemini-booth';
import { PlazaModal } from './components/plaza-modal';
import { SettingsModal } from './components/settings-modal';
import { StudioHeader } from './components/studio-header';
import { TriiCursor } from './components/trii-cursor';
import { UtilitiesModal } from './components/utilities-modal';
import { exportTriiCardPng } from './core/trii-export';
import { TriiAudio } from './services/trii-audio';
import { TriiStore } from './services/trii-store';

@Component({
  selector: 'app-root',
  imports: [
    StudioHeader,
    CategoryNav,
    CharacterStage,
    FeatureInspector,
    PlazaModal,
    GeminiBooth,
    SettingsModal,
    UtilitiesModal,
    TriiCursor,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onKeyDown($event)',
  },
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(TriiStore);
  private readonly audio = inject(TriiAudio);
  protected readonly exportStatus = signal<string | null>(null);

  protected async handleExportCard(): Promise<void> {
    this.audio.playChime();
    const ok = await exportTriiCardPng(this.store.character());
    if (ok) {
      this.exportStatus.set(`Exported ${this.store.character().name} card PNG`);
      setTimeout(() => this.exportStatus.set(null), 2600);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.store.boothOpen()) {
        this.store.closeBooth();
        return;
      }
      if (this.store.utilitiesOpen()) {
        this.store.closeUtilities();
        return;
      }
      if (this.store.settingsOpen()) {
        this.store.closeSettings();
        return;
      }
      if (this.store.plazaOpen()) {
        if (this.store.showCreateChooser()) {
          this.store.closeCreateChooser();
        } else if (this.store.plazaRoster().length > 0) {
          this.store.closePlaza();
        }
        return;
      }
    }

    const isMod = event.metaKey || event.ctrlKey;
    if (!isMod) return;
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (event.key.toLowerCase() === 'z' && !event.shiftKey) {
      event.preventDefault();
      this.store.undo();
    } else if (
      (event.key.toLowerCase() === 'z' && event.shiftKey) ||
      event.key.toLowerCase() === 'y'
    ) {
      event.preventDefault();
      this.store.redo();
    }
  }
}
