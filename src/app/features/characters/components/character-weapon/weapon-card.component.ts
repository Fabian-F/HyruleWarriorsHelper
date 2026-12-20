import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TileNotationService } from '../../../../core/tile-notation.service';
import { IconComponent } from '../../../../shared/components/icon/icon.component';
import { ElementTagComponent } from '../../../../shared/components/element-tag/element-tag.component';
import type { CharacterWeaponView } from '../../../../../domain/characters/characters-page';
import { getWeaponSrc } from '../../../../shared/assets';

@Component({
  selector: 'hwh-weapon-card',
  imports: [ElementTagComponent, IconComponent],
  templateUrl: './weapon-card.component.html',
  styleUrl: './weapon-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeaponCardComponent {
  private readonly notation = inject(TileNotationService);
  readonly weaponData = input.required<CharacterWeaponView>({ alias: 'weapon' });
  readonly rewardsLoaded = input(false);
  readonly expanded = input(false);
  readonly linked = input(false);
  readonly toggleRequested = output<void>();
  readonly copyStatus = signal('');
  readonly copied = signal(false);
  private readonly router = inject(Router);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private copyTimeout?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimeout));
    afterRenderEffect((onCleanup) => {
      const linked = this.linked();
      this.rewardsLoaded();
      if (!linked) return;
      const timeout = setTimeout(() => {
        this.element.nativeElement.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
          block: 'start',
        });
      }, 260);
      onCleanup(() => clearTimeout(timeout));
    });
  }

  async copyLink(): Promise<void> {
    clearTimeout(this.copyTimeout);
    const weapon = this.weaponData();
    const url = this.notation.shareUrl(
      this.router.createUrlTree(['/characters', weapon.characterId], {
        queryParams: { weapon: weapon.id },
      }),
    );
    try {
      await navigator.clipboard.writeText(url);
      if (this.destroyRef.destroyed) return;
      this.copied.set(true);
      this.copyStatus.set('Link copied');
    } catch {
      if (this.destroyRef.destroyed) return;
      this.copied.set(false);
      this.copyStatus.set('Could not copy link. Please try again.');
    }
    this.copyTimeout = setTimeout(() => {
      this.copied.set(false);
      this.copyStatus.set('');
    }, 3000);
  }
  readonly weaponSrc = getWeaponSrc;
  readonly missingImages = signal<ReadonlySet<string>>(new Set());

  hideMissingImage(src: string): void {
    this.missingImages.update((missing) => new Set([...missing, src]));
  }
}
