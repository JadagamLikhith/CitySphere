import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionHeadingComponent } from '../../../../shared/ui';
import { LandingCategoryItem } from '../../home.data';

@Component({
  selector: 'app-service-categories',
  imports: [RouterLink, SectionHeadingComponent],
  templateUrl: './service-categories.component.html',
  styleUrl: './service-categories.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceCategoriesComponent {
  readonly categories = input.required<readonly LandingCategoryItem[]>();
}
