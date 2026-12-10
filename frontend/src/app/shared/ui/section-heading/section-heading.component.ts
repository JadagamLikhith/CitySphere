import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type HeadingLevel = 'h1' | 'h2' | 'h3';

@Component({
  selector: 'app-section-heading',
  imports: [RouterLink],
  templateUrl: './section-heading.component.html',
  styleUrl: './section-heading.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeadingComponent {
  readonly title = input.required<string>();
  readonly headingId = input<string | null>(null);
  readonly subtitle = input<string | null>(null);
  readonly eyebrow = input<string | null>(null);
  readonly headingLevel = input<HeadingLevel>('h2');
  readonly actionLabel = input<string | null>(null);
  readonly actionLink = input<string | readonly unknown[] | null>(null);
  readonly actionQueryParams = input<Readonly<Record<string, string>> | null>(null);
}
