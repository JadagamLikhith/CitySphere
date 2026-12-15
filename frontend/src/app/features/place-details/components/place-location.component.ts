import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../shared/ui';
import { PlaceDetailsRecord } from '../place-details.data';

@Component({
  selector: 'app-place-location',
  imports: [RouterLink, CardComponent],
  templateUrl: './place-location.component.html',
  styleUrl: './place-location.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceLocationComponent {
  readonly place = input.required<PlaceDetailsRecord>();

  private readonly customLocalitySlug = signal<string | null>(null);

  protected readonly selectedLocality = computed(() => {
    const localities = this.place().localities;
    const requested = this.customLocalitySlug();
    return localities.find((loc) => loc.slug === requested) ?? localities[0] ?? null;
  });

  protected onLocalitySelect(event: Event): void {
    this.customLocalitySlug.set((event.target as HTMLSelectElement).value);
  }
}
