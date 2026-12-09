import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../../shared/ui';
import { ExplorerDestinationItem } from '../../city-explorer.data';

@Component({
  selector: 'app-explorer-destination-card',
  imports: [RouterLink, CardComponent],
  templateUrl: './explorer-destination-card.component.html',
  styleUrl: './explorer-destination-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorerDestinationCardComponent {
  readonly destination = input.required<ExplorerDestinationItem>();
}
