import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { HeadingLevel } from '../section-heading/section-heading.component';

@Component({
  selector: 'app-error-state',
  imports: [ButtonComponent],
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  readonly title = input<string>('Something went wrong');
  readonly message = input.required<string>();
  readonly code = input<string | null>(null);
  readonly headingLevel = input<HeadingLevel>('h3');
  readonly retryLabel = input<string | null>('Try again');

  readonly retry = output<void>();
}
