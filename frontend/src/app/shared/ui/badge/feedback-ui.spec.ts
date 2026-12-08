import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AvatarComponent } from '../avatar/avatar.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { ErrorStateComponent } from '../error-state/error-state.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { BadgeComponent } from './badge.component';

describe('Feedback, Identity, and Loading UI primitives', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BadgeComponent,
        AvatarComponent,
        SpinnerComponent,
        SkeletonComponent,
        EmptyStateComponent,
        ErrorStateComponent,
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('BadgeComponent renders variant class and optional status dot', () => {
    const fixture = TestBed.createComponent(BadgeComponent);
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('showDot', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.cs-badge--success')).not.toBeNull();
    expect(el.querySelector('.cs-badge__dot')).not.toBeNull();
  });

  it('AvatarComponent computes initials, exposes status outside role=img, and resets failed image on src change', () => {
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('name', 'Ananya Rao');
    fixture.componentRef.setInput('status', 'online');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const wrapper = el.querySelector('.cs-avatar') as HTMLElement;
    const initials = el.querySelector('.cs-avatar__initials') as HTMLElement;
    expect(wrapper.getAttribute('role')).toBeNull();
    expect(initials.getAttribute('role')).toBe('img');
    expect(initials.textContent?.trim()).toBe('AR');
    expect(el.querySelector('.cs-avatar__status--online svg')).not.toBeNull();
    expect(el.querySelector('.cs-avatar__sr-only')?.textContent?.trim()).toBe('Status: online');
    expect(initials.contains(el.querySelector('.cs-avatar__sr-only'))).toBe(false);

    fixture.componentRef.setInput('src', '/missing-avatar.png');
    fixture.detectChanges();
    const img = el.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('.cs-avatar__initials')?.textContent?.trim()).toBe('AR');

    fixture.componentRef.setInput('src', '/recovered-avatar.png');
    fixture.componentRef.setInput('status', 'busy');
    fixture.detectChanges();
    const recoveredImg = el.querySelector('img') as HTMLImageElement;
    expect(recoveredImg).not.toBeNull();
    expect(recoveredImg.getAttribute('src')).toBe('/recovered-avatar.png');
    expect(el.querySelector('.cs-avatar__sr-only')?.textContent?.trim()).toBe('Status: busy');
  });

  it('SpinnerComponent and SkeletonComponent render accessible status and placeholder lines', () => {
    const spinFixture = TestBed.createComponent(SpinnerComponent);
    spinFixture.componentRef.setInput('label', 'Loading cities');
    spinFixture.detectChanges();
    expect(spinFixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Loading cities',
    );

    const skelFixture = TestBed.createComponent(SkeletonComponent);
    skelFixture.componentRef.setInput('lines', 3);
    skelFixture.detectChanges();
    expect(skelFixture.nativeElement.querySelectorAll('.cs-skeleton').length).toBe(3);
  });

  it('EmptyStateComponent and ErrorStateComponent support configurable headings and keep retry outside alert', () => {
    const emptyFixture = TestBed.createComponent(EmptyStateComponent);
    emptyFixture.componentRef.setInput('title', 'No saved places yet');
    emptyFixture.componentRef.setInput('headingLevel', 'h2');
    emptyFixture.componentRef.setInput('actionLabel', 'Browse services');
    let actionCount = 0;
    emptyFixture.componentInstance.actionClick.subscribe(() => {
      actionCount++;
    });
    emptyFixture.detectChanges();
    expect(emptyFixture.nativeElement.querySelector('h2.cs-empty__title')?.textContent).toBe(
      'No saved places yet',
    );
    emptyFixture.nativeElement.querySelector('button')?.click();
    expect(actionCount).toBe(1);

    const errFixture = TestBed.createComponent(ErrorStateComponent);
    errFixture.componentRef.setInput('message', 'Unable to load city estimates.');
    errFixture.componentRef.setInput('code', 'HTTP_503');
    errFixture.componentRef.setInput('headingLevel', 'h2');
    let retryCount = 0;
    errFixture.componentInstance.retry.subscribe(() => {
      retryCount++;
    });
    errFixture.detectChanges();

    const alertRegion = errFixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    const retryBtn = errFixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(alertRegion).not.toBeNull();
    expect(alertRegion.querySelector('h2.cs-error__title')).not.toBeNull();
    expect(alertRegion.contains(retryBtn)).toBe(false);
    expect(errFixture.nativeElement.textContent).toContain('HTTP_503');
    retryBtn.click();
    expect(retryCount).toBe(1);
  });
});
