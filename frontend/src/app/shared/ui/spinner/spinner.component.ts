import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SpinnerSize = 'sm' | 'md' | 'lg';
export type SpinnerTone = 'blue' | 'white' | 'muted';

@Component({
  selector: 'app-spinner',
  template: `
    <span
      role="status"
      [attr.aria-label]="label()"
      [class]="'cs-spinner cs-spinner--' + size() + ' cs-spinner--' + tone()"
    >
      <span class="cs-sr-only">{{ label() }}</span>
    </span>
  `,
  styleUrl: './spinner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  readonly size = input<SpinnerSize>('md');
  readonly tone = input<SpinnerTone>('blue');
  readonly label = input<string>('Loading');
}
