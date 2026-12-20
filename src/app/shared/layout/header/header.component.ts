import { ToolHoverDirective } from '../../directives/tool-hover.directive';
import { TileNotationService } from '../../../core/tile-notation.service';
import { HeaderNavigationComponent } from './header-navigation.component';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  PRIMARY_OUTLET,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { IconComponent } from '../../components/icon/icon.component';
import { GlobalSettingsComponent } from './global-settings.component';
import { ProgressMenuComponent } from './progress-menu.component';

@Component({
  selector: 'hwh-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ToolHoverDirective,
    HeaderNavigationComponent,
    RouterLink,
    RouterLinkActive,
    IconComponent,
    GlobalSettingsComponent,
    ProgressMenuComponent,
  ],
  host: { '(document:keydown.escape)': 'closeMenu(true)' },
})
export class HeaderComponent {
  readonly notation = inject(TileNotationService);
  private readonly router = inject(Router);
  readonly hasPageBackdrop = signal(this.needsPageBackdrop(this.router.url));
  readonly isMenuOpen = signal(false);
  protected readonly isMobile = signal(false);
  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.hasPageBackdrop.set(this.needsPageBackdrop(event.urlAfterRedirects));
        this.closeMenu();
      }
    });

    afterNextRender(() => {
      const desktop = window.matchMedia('(min-width: 900px)');
      const onChange = () => {
        this.isMobile.set(!desktop.matches);
        if (desktop.matches) this.closeMenu();
      };
      desktop.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => desktop.removeEventListener('change', onChange));
      onChange();
    });
  }

  private needsPageBackdrop(url: string): boolean {
    const segments = this.router.parseUrl(url).root.children[PRIMARY_OUTLET]?.segments;
    return segments?.[0]?.path !== 'maps' || segments.length === 1;
  }

  toggleMenu() {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(restoreFocus = false) {
    if (!this.isMenuOpen()) return;
    this.isMenuOpen.set(false);
    if (restoreFocus) this.menuButton()?.nativeElement.focus();
  }
}
