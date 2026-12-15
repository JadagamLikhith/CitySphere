import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent, CardComponent } from '../../../shared/ui';
import { PlaceDetailsRecord } from '../place-details.data';

@Component({
  selector: 'app-place-sidebar',
  imports: [RouterLink, ButtonComponent, CardComponent],
  templateUrl: './place-sidebar.component.html',
  styleUrl: './place-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceSidebarComponent {
  readonly place = input.required<PlaceDetailsRecord>();
  protected readonly reportSubmitted = signal(false);

  protected toggleReportNotice(): void {
    this.reportSubmitted.update((value) => !value);
  }
}
