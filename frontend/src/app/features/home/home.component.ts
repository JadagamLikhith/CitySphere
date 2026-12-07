import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <section class="cs-container home-stub">
      <div class="cs-card home-stub__card">
        <span class="cs-pill">CitySphere · Landing Page</span>
        <h1>Discover Your City. Simplify Your Life.</h1>
        <p class="cs-lead">
          Angular 22 SSR shell, design tokens, and routing foundation initialized.
        </p>
      </div>
    </section>
  `,
  styles: `
    .home-stub {
      padding-block: var(--cs-space-16);
    }

    .home-stub__card {
      display: grid;
      gap: var(--cs-space-4);
      justify-items: start;
      padding: var(--cs-space-8);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
