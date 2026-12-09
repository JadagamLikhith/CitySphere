import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../../shared/ui';

@Component({
  selector: 'app-promo-banners',
  imports: [RouterLink, CardComponent],
  templateUrl: './promo-banners.component.html',
  styleUrl: './promo-banners.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromoBannersComponent {}
