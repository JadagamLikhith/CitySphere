import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-place-details',
  template: `
    <section class="cs-container" style="padding-block: var(--cs-space-12)">
      <div class="cs-card" style="padding: var(--cs-space-8)">
        <span class="cs-pill">Screen 05 · Place Details</span>
        <h1 style="margin-top: var(--cs-space-3)">Place: {{ slug() }}</h1>
        <p class="cs-lead" style="margin-top: var(--cs-space-2)">
          Route shell ready for Phase 4 implementation.
        </p>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceDetailsComponent {
  readonly slug = input.required<string>();
}
