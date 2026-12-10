import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../shared/ui';
import { CityPopularPlaceItem } from '../city-details.data';

@Component({
  selector: 'app-city-place-card',
  imports: [RouterLink, CardComponent],
  templateUrl: './city-place-card.component.html',
  styleUrl: './city-place-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityPlaceCardComponent {
  readonly place = input.required<CityPopularPlaceItem>();
  readonly priority = input<boolean>(false);
}
