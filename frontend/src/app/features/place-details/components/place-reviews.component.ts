import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ButtonComponent, CardComponent, EmptyStateComponent } from '../../../shared/ui';
import { PlaceDetailsRecord } from '../place-details.data';

@Component({
  selector: 'app-place-reviews',
  imports: [ButtonComponent, CardComponent, EmptyStateComponent],
  templateUrl: './place-reviews.component.html',
  styleUrl: './place-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceReviewsComponent {
  readonly place = input.required<PlaceDetailsRecord>();
  protected readonly reviewComposerOpen = signal(false);

  protected toggleReviewComposer(): void {
    this.reviewComposerOpen.update((open) => !open);
  }
}
