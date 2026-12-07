import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-route-placeholder',
  imports: [RouterLink],
  template: `
    <section class="cs-container placeholder-shell">
      <div class="cs-card placeholder-shell__card">
        <span class="cs-pill">{{ screenLabel() }}</span>
        <h1>{{ title() }}</h1>
        <p class="cs-lead">{{ description() }}</p>
        @if (backLink(); as link) {
          <a class="placeholder-shell__link" [routerLink]="link">{{ backLabel() }}</a>
        }
      </div>
    </section>
  `,
  styles: `
    .placeholder-shell {
      padding-block: var(--cs-space-12);
    }

    .placeholder-shell__card {
      display: grid;
      gap: var(--cs-space-3);
      justify-items: start;
      padding: var(--cs-space-8);
    }

    .placeholder-shell__link {
      color: var(--cs-blue);
      font-size: 0.875rem;
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoutePlaceholderComponent {
  readonly screenLabel = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input<string>('Route shell ready for screen implementation.');
  readonly backLink = input<string | null>(null);
  readonly backLabel = input<string>('Back');
}
