import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../button/button.component';
import { HeadingLevel } from '../section-heading/section-heading.component';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink, ButtonComponent],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly headingLevel = input<HeadingLevel>('h3');
  readonly actionLabel = input<string | null>(null);
  readonly actionLink = input<string | readonly unknown[] | null>(null);

  readonly actionClick = output<void>();
}
