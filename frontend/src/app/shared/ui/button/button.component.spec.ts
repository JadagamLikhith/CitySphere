import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent, ButtonVariant } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <app-button
      [variant]="variant()"
      [loading]="loading()"
      [disabled]="disabled()"
      [fullWidth]="fullWidth()"
      (click)="clicked = clicked + 1"
    >
      Explore cities
    </app-button>
  `,
})
class ButtonHostComponent {
  readonly variant = signal<ButtonVariant>('primary');
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly fullWidth = signal(false);
  clicked = 0;
}

describe('ButtonComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonHostComponent],
    }).compileComponents();
  });

  it('renders projected label and applies variant classes', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.textContent?.trim()).toBe('Explore cities');
    expect(btn.classList).toContain('cs-btn--primary');

    for (const variant of ['secondary', 'outline', 'ghost', 'danger'] as const) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();
      expect(btn.classList).toContain(`cs-btn--${variant}`);
    }
  });

  it('disables button and exposes aria-busy while loading', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.fullWidth.set(true);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute('aria-busy')).toBe('true');
    expect(btn.classList).toContain('cs-btn--full');
    expect(btn.querySelector('.cs-btn__spinner')).not.toBeNull();
  });
});
