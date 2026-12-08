import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CardComponent } from '../card/card.component';
import { DividerComponent } from '../divider/divider.component';
import { SectionHeadingComponent } from '../section-heading/section-heading.component';

@Component({
  imports: [CardComponent, SectionHeadingComponent, DividerComponent],
  template: `
    <app-card tone="pale" padding="lg" [interactive]="true">
      <app-section-heading
        eyebrow="DISCOVER"
        title="Find your next city"
        subtitle="Four cities. Endless ways to belong."
        actionLabel="Explore all cities"
        actionLink="/explore"
      />
      <app-divider label="Details" />
      <p>Body content</p>
    </app-card>
  `,
})
class SurfaceHostComponent {}

describe('CardComponent, SectionHeadingComponent, and DividerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurfaceHostComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders Card surface variants and SectionHeading action link', () => {
    const fixture = TestBed.createComponent(SurfaceHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const card = el.querySelector('.cs-ui-card');
    expect(card?.classList).toContain('cs-ui-card--pale');
    expect(card?.classList).toContain('cs-ui-card--pad-lg');
    expect(card?.classList).toContain('cs-ui-card--interactive');

    expect(el.querySelector('.cs-eyebrow')?.textContent?.trim()).toBe('DISCOVER');
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Find your next city');
    expect(el.querySelector('.cs-heading__link')?.getAttribute('href')).toBe('/explore');
  });

  it('renders horizontal and vertical Divider with separator role', () => {
    const fixture = TestBed.createComponent(SurfaceHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const separator = el.querySelector('[role="separator"]');
    expect(separator?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(separator?.textContent?.trim()).toBe('Details');

    const verticalFixture = TestBed.createComponent(DividerComponent);
    verticalFixture.componentRef.setInput('orientation', 'vertical');
    verticalFixture.detectChanges();
    expect(
      verticalFixture.nativeElement
        .querySelector('[role="separator"]')
        ?.getAttribute('aria-orientation'),
    ).toBe('vertical');
  });
});
