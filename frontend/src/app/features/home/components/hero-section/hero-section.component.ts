import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../shared/ui';
import {
  HERO_POPULAR_CITIES,
  HERO_PREVIEW_CITY,
  HERO_TRUST_SIGNALS,
  resolveLandingSearchRoute,
} from '../../home.data';

@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, ButtonComponent],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  private readonly router = inject(Router);

  protected readonly searchQuery = signal('');
  protected readonly heroPreviewCity = HERO_PREVIEW_CITY;
  protected readonly popularCities = HERO_POPULAR_CITIES;
  protected readonly trustSignals = HERO_TRUST_SIGNALS;

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    const target = resolveLandingSearchRoute(this.searchQuery());
    void this.router.navigate([...target.commands], {
      queryParams: target.queryParams,
    });
  }
}
