import type { ServiceCategorySlug } from './service.models';

export interface PlaceHoursDto {
  readonly day: string;
  readonly hours: string;
}

export interface PlaceReviewDto {
  readonly id: string;
  readonly authorName: string;
  readonly rating: number;
  readonly comment: string;
  readonly createdAt: string;
}

export interface PlaceDetailDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly citySlug: string;
  readonly cityName: string;
  readonly category: ServiceCategorySlug;
  readonly address: string;
  readonly phone?: string;
  readonly website?: string;
  readonly description: string;
  readonly rating: number;
  readonly reviewCount: number;
  readonly verified: boolean;
  readonly galleryUrls: readonly string[];
  readonly facilities: readonly string[];
  readonly openingHours: readonly PlaceHoursDto[];
  readonly reviews: readonly PlaceReviewDto[];
  readonly coordinates: {
    readonly lat: number;
    readonly lng: number;
  };
}
