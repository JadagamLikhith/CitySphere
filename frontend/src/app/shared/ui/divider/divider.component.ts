import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerSpacing = 'none' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-divider',
  template: `
    <div
      role="separator"
      [attr.aria-orientation]="orientation()"
      [class]="'cs-divider cs-divider--' + orientation() + ' cs-divider--space-' + spacing()"
      [class.cs-divider--labeled]="!!label()"
    >
      @if (orientation() === 'horizontal' && label()) {
        <span class="cs-divider__label">{{ label() }}</span>
      }
    </div>
  `,
  styleUrl: './divider.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerComponent {
  readonly orientation = input<DividerOrientation>('horizontal');
  readonly label = input<string | null>(null);
  readonly spacing = input<DividerSpacing>('md');
}
