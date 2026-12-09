import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SectionHeadingComponent } from '../../shared/ui';
import { CityHighlightCardComponent } from './components/city-highlight-card/city-highlight-card.component';
import { HeroSectionComponent } from './components/hero-section/hero-section.component';
import { PromoBannersComponent } from './components/promo-banners/promo-banners.component';
import { ServiceCategoriesComponent } from './components/service-categories/service-categories.component';
import { FEATURED_CITIES, FEATURED_DESTINATIONS, SERVICE_CATEGORIES } from './home.data';

@Component({
  selector: 'app-home',
  imports: [
    SectionHeadingComponent,
    HeroSectionComponent,
    CityHighlightCardComponent,
    ServiceCategoriesComponent,
    PromoBannersComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly featuredCities = FEATURED_CITIES;
  protected readonly serviceCategories = SERVICE_CATEGORIES;
  protected readonly featuredDestinations = FEATURED_DESTINATIONS;
}
