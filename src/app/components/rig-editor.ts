import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RIG_POSE_PRESETS } from '../core/trii-presets';
import { TriiBoneRig } from '../core/trii-types';
import { TriiStore } from '../services/trii-store';

interface BoneControl {
  key: Exclude<keyof TriiBoneRig, 'name'>;
  label: string;
  min: number;
  max: number;
}

@Component({
  selector: 'app-rig-editor',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Mii skeleton rigging editor"
      class="bg-white/95 rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-slate-200/80 flex flex-col gap-3"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="font-display text-base font-bold text-slate-900">Skeleton Rigging (.rig)</h2>
          <p class="text-[11px] text-slate-500">11-bone pose editor · Import &amp; Export .rig</p>
        </div>

        <button
          type="button"
          (click)="store.toggleSkeleton()"
          [attr.aria-pressed]="store.showSkeleton()"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer"
          [class.bg-sky-50]="store.showSkeleton()"
          [class.border-sky-400]="store.showSkeleton()"
          [class.text-sky-900]="store.showSkeleton()"
          [class.bg-slate-50]="!store.showSkeleton()"
          [class.border-slate-200]="!store.showSkeleton()"
          [class.text-slate-600]="!store.showSkeleton()"
        >
          <mat-icon class="!text-[15px] !w-[15px] !h-[15px]">accessibility_new</mat-icon>
          <span>{{ store.showSkeleton() ? 'Bones On' : 'Show Bones' }}</span>
        </button>
      </div>

      <!-- Pose Name & Presets -->
      <div class="flex items-center gap-2">
        <input
          type="text"
          maxlength="24"
          [value]="rig().name"
          (input)="onPoseNameChange($event)"
          aria-label="Pose name"
          placeholder="Pose name"
          class="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <button
          type="button"
          (click)="store.saveCustomRig()"
          class="px-2.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
        >
          Save Pose
        </button>
        <button
          type="button"
          (click)="store.resetRig()"
          class="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div class="grid grid-cols-3 gap-1.5">
        @for (preset of posePresets; track preset.name) {
          <button
            type="button"
            (click)="store.applyRigPreset(preset)"
            class="py-1.5 px-2 rounded-xl border text-[11px] font-semibold truncate cursor-pointer transition-colors"
            [class.bg-[#E8F2FF]]="rig().name === preset.name"
            [class.border-[#4A90E2]]="rig().name === preset.name"
            [class.text-sky-900]="rig().name === preset.name"
            [class.bg-slate-50]="rig().name !== preset.name"
            [class.border-slate-200]="rig().name !== preset.name"
            [class.text-slate-700]="rig().name !== preset.name"
          >
            {{ preset.name }}
          </button>
        }
      </div>

      @if (store.customRigs().length > 0) {
        <div class="flex flex-wrap gap-1.5">
          @for (custom of store.customRigs(); track custom.name) {
            <button
              type="button"
              (click)="store.applyRigPreset(custom)"
              class="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-semibold cursor-pointer"
            >
              ★ {{ custom.name }}
            </button>
          }
        </div>
      }

      <!-- 11 Bone Joint Sliders -->
      <div class="grid grid-cols-2 gap-x-3 gap-y-2 max-h-[225px] overflow-y-auto pr-1">
        @for (bone of boneControls; track bone.key) {
          <div
            class="flex flex-col gap-0.5 p-1 rounded-xl transition-all"
            [class.bg-amber-50]="store.selectedBone() === bone.key"
            [class.ring-1]="store.selectedBone() === bone.key"
            [class.ring-amber-400]="store.selectedBone() === bone.key"
          >
            <div class="flex items-center justify-between text-[11px]">
              <label
                [attr.for]="'rig-' + bone.key"
                class="font-semibold text-slate-600 transition-colors"
                [class.text-amber-900]="store.selectedBone() === bone.key"
              >
                {{ bone.label }}
              </label>
              <span
                class="font-mono text-slate-400 transition-colors"
                [class.text-amber-800]="store.selectedBone() === bone.key"
                [class.font-bold]="store.selectedBone() === bone.key"
              >
                {{ rig()[bone.key] }}
              </span>
            </div>
            <input
              [id]="'rig-' + bone.key"
              type="range"
              class="trii-slider"
              [min]="bone.min"
              [max]="bone.max"
              step="1"
              [value]="rig()[bone.key]"
              (input)="onBoneInput(bone.key, $event)"
              (focus)="store.selectBone(bone.key)"
            />
          </div>
        }
      </div>

      <!-- Export / Import .rig custom file format -->
      <div class="flex items-center gap-2 pt-1 border-t border-slate-100">
        <button
          type="button"
          (click)="store.downloadRigFile()"
          class="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">download</mat-icon>
          <span>Export .rig</span>
        </button>

        <label
          class="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
        >
          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">upload_file</mat-icon>
          <span>Import .rig</span>
          <input
            type="file"
            accept=".rig,text/plain"
            (change)="onImportRig($event)"
            class="sr-only"
          />
        </label>
      </div>
    </section>
  `,
})
export class RigEditor {
  protected readonly store = inject(TriiStore);
  protected readonly posePresets = RIG_POSE_PRESETS;

  protected readonly boneControls: BoneControl[] = [
    { key: 'hipY', label: 'Hip Elevation', min: -26, max: 20 },
    { key: 'spineTilt', label: 'Spine Tilt', min: -25, max: 25 },
    { key: 'headTilt', label: 'Head Tilt', min: -30, max: 30 },
    { key: 'leftUpperArm', label: 'L Shoulder', min: -160, max: 160 },
    { key: 'leftForearm', label: 'L Elbow', min: -120, max: 120 },
    { key: 'rightUpperArm', label: 'R Shoulder', min: -160, max: 160 },
    { key: 'rightForearm', label: 'R Elbow', min: -120, max: 120 },
    { key: 'leftThigh', label: 'L Hip', min: -60, max: 45 },
    { key: 'leftShin', label: 'L Knee', min: -45, max: 70 },
    { key: 'rightThigh', label: 'R Hip', min: -45, max: 60 },
    { key: 'rightShin', label: 'R Knee', min: -70, max: 45 },
  ];

  protected rig(): TriiBoneRig {
    return this.store.character().rig;
  }

  protected onPoseNameChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.store.patchRig({ name: val }, false);
  }

  protected onBoneInput(key: Exclude<keyof TriiBoneRig, 'name'>, event: Event): void {
    const val = Number.parseFloat((event.target as HTMLInputElement).value);
    if (!Number.isFinite(val)) return;
    this.store.patchRig({ [key]: val });
  }

  protected async onImportRig(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      await this.store.importRigFile(file);
      input.value = '';
    }
  }
}
