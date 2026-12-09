import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../../shared/ui';
import { ExplorerCityItem } from '../../city-explorer.data';

@Component({
  selector: 'app-explorer-city-card',
  imports: [RouterLink, CardComponent],
  templateUrl: './explorer-city-card.component.html',
  styleUrl: './explorer-city-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorerCityCardComponent {
  readonly city = input.required<ExplorerCityItem>();
  readonly priority = input<boolean>(false);
}
