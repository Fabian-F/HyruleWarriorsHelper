import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TileNotationService } from '../../../core/tile-notation.service';

@Component({
  selector: 'nav[hwhNavigation]',
  imports: [RouterLink, RouterLinkActive],
  template: `
    @for (link of links; track link.path) {
      <a
        [routerLink]="link.path"
        routerLinkActive="active"
        ariaCurrentWhenActive="page"
        (click)="navigated.emit()"
        [queryParams]="notation.linkParams()"
        >{{ link.label }}</a
      >
    }
  `,
  styleUrl: './header-navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderNavigationComponent {
  readonly navigated = output<void>();
  protected readonly notation = inject(TileNotationService);
  protected readonly links = [
    { path: '/legend', label: 'Legend Mode' },
    { path: '/maps', label: 'Adventure Maps' },
    { path: '/characters', label: 'Characters' },
    { path: '/enemies', label: 'Enemies' },
    { path: '/my-fairy', label: 'My Fairy' },
  ];
}
