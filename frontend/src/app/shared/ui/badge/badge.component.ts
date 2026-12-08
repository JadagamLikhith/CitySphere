import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeVariant = 'brand' | 'neutral' | 'navy' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md';

@Component({
  selector: 'app-badge',
  template: `
    <span [class]="'cs-badge cs-badge--' + variant() + ' cs-badge--' + size()">
      @if (showDot()) {
        <span class="cs-badge__dot" aria-hidden="true"></span>
      }
      <ng-content />
    </span>
  `,
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('brand');
  readonly size = input<BadgeSize>('md');
  readonly showDot = input<boolean>(false);
}
