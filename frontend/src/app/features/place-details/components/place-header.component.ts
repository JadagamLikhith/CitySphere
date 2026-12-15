import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BadgeComponent, ButtonComponent } from '../../../shared/ui';
import { PlaceDetailsRecord, PlaceSectionId, PlaceSectionTab } from '../place-details.data';

@Component({
  selector: 'app-place-header',
  imports: [RouterLink, BadgeComponent, ButtonComponent],
  templateUrl: './place-header.component.html',
  styleUrl: './place-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceHeaderComponent {
  readonly place = input.required<PlaceDetailsRecord>();
  readonly tabs = input.required<readonly PlaceSectionTab[]>();
  readonly activeSection = input.required<PlaceSectionId>();
  readonly isSaved = input<boolean>(false);
  readonly saveStatusMessage = input<string>('');

  readonly saveToggled = output<void>();
  readonly sectionSelected = output<{
    readonly event: Event;
    readonly sectionId: PlaceSectionId;
  }>();
}
