import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../../shared/ui';
import { ShowcaseCardItem } from '../../home.data';

@Component({
  selector: 'app-city-highlight-card',
  imports: [RouterLink, CardComponent],
  templateUrl: './city-highlight-card.component.html',
  styleUrl: './city-highlight-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityHighlightCardComponent {
  readonly item = input.required<ShowcaseCardItem>();
  readonly priority = input<boolean>(false);
}
