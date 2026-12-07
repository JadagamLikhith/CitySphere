export type ServiceCategorySlug =
  | 'hospitals'
  | 'colleges'
  | 'schools'
  | 'pgs-hostels'
  | 'restaurants'
  | 'shopping'
  | 'transport'
  | 'government';

export interface ServiceCategoryDto {
  readonly slug: ServiceCategorySlug;
  readonly label: string;
  readonly count: number;
}

export interface ServiceListingDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly citySlug: string;
  readonly cityName: string;
  readonly locality: string;
  readonly category: ServiceCategorySlug;
  readonly rating: number;
  readonly reviewCount: number;
  readonly summary: string;
  readonly verified: boolean;
  readonly coordinates?: {
    readonly lat: number;
    readonly lng: number;
  };
}
