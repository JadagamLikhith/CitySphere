import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders brand, navigation groups, and copyright notice', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('CitySphere');
    expect(el.textContent).toContain('Discover');
    expect(el.textContent).toContain('Plan smarter');
    expect(el.textContent).toContain('© 2026 CitySphere. Made for Andhra Pradesh.');
  });
});
