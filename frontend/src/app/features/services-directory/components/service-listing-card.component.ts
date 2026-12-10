import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BadgeComponent, CardComponent } from '../../../shared/ui';
import { ServiceDirectoryEntry } from '../services-directory.data';

@Component({
  selector: 'app-service-listing-card',
  imports: [RouterLink, CardComponent, BadgeComponent],
  templateUrl: './service-listing-card.component.html',
  styleUrl: './service-listing-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceListingCardComponent {
  readonly service = input.required<ServiceDirectoryEntry>();
}
