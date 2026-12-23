import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';

type TransferKind = 'plan' | 'inventory';

@Component({
  selector: 'hwh-fairy-save-dialog',
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-save-dialog.component.html',
  styleUrls: ['../fairy-controls.scss', './fairy-save-dialog.component.scss'],
})
export class FairySaveDialogComponent {
  readonly changes = input.required<readonly { label: string; status: string }[]>();
  readonly autoSaveEnabled = input<boolean | null>(null);
  readonly busy = input(false);
  readonly pendingKind = input<TransferKind | null>(null);
  readonly storageMessage = input<string | null>(null);
  readonly canDelete = input(false);
  readonly damaged = input(false);
  readonly reviewDamaged = output<void>();
  readonly hasPreviousPlan = input(false);
  readonly restorePrevious = output<void>();
  readonly hasSavedDraft = input(false);
  readonly closed = output<void>();
  readonly autoSaveChanged = output<boolean>();
  readonly importFile = output<{ kind: TransferKind; input: HTMLInputElement }>();
  readonly exportData = output<TransferKind>();
  readonly discardImport = output<void>();
  readonly applyImport = output<void>();
  readonly deleteDraft = output<void>();
  readonly restoreDraft = output<void>();
  readonly saveDraft = output<void>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('saveDialog');

  showModal(): void {
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }
}
