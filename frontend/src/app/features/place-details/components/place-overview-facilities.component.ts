import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CardComponent } from '../../../shared/ui';
import { PlaceDetailsRecord } from '../place-details.data';

@Component({
  selector: 'app-place-overview-facilities',
  imports: [CardComponent],
  templateUrl: './place-overview-facilities.component.html',
  styleUrl: './place-overview-facilities.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceOverviewFacilitiesComponent {
  readonly place = input.required<PlaceDetailsRecord>();
}
