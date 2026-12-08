import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { FieldIdService } from '../field-id.service';
import { RadioComponent } from '../radio/radio.component';
import { SelectComponent, SelectOption } from '../select/select.component';
import { TextareaComponent } from '../textarea/textarea.component';
import { InputComponent } from './input.component';

@Component({
  imports: [
    ReactiveFormsModule,
    InputComponent,
    TextareaComponent,
    SelectComponent,
    CheckboxComponent,
    RadioComponent,
  ],
  template: `
    <form [formGroup]="form">
      <app-input
        label="Email address"
        type="email"
        placeholder="you@example.com"
        [error]="emailError()"
        formControlName="email"
      />
      <app-input
        label="Password"
        type="password"
        [showPasswordToggle]="true"
        formControlName="password"
      />
      <app-textarea label="Notes" formControlName="notes" />
      <app-select
        label="City"
        placeholder="Choose a city"
        [options]="cityOptions"
        formControlName="city"
      />
      <app-checkbox
        label="Remember me"
        [hint]="rememberHint()"
        [error]="rememberError()"
        [(indeterminate)]="rememberIndeterminate"
        formControlName="remember"
      />
      <app-radio
        name="profile"
        value="student"
        label="Student"
        [hint]="profileHint()"
        [error]="profileError()"
        formControlName="profile"
      />
      <app-radio
        name="profile"
        value="professional"
        label="Young professional"
        formControlName="profile"
      />
    </form>
  `,
})
class FormHostComponent {
  readonly emailError = signal<string | null>(null);
  readonly rememberHint = signal<string | null>(null);
  readonly rememberError = signal<string | null>(null);
  readonly rememberIndeterminate = signal(false);
  readonly profileHint = signal<string | null>(null);
  readonly profileError = signal<string | null>(null);
  readonly cityOptions: readonly SelectOption[] = [
    { label: 'Vijayawada', value: 'vijayawada' },
    { label: 'Visakhapatnam', value: 'visakhapatnam' },
  ];
  readonly form = new FormGroup({
    email: new FormControl('ananya@example.com', { nonNullable: true }),
    password: new FormControl('secret123', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
    city: new FormControl('', { nonNullable: true }),
    remember: new FormControl(false, { nonNullable: true }),
    profile: new FormControl('student', { nonNullable: true }),
  });
}

describe('Shared UI Form Controls (ControlValueAccessor)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormHostComponent],
    }).compileComponents();
  });

  it('binds Input, Textarea, Select, Checkbox, and Radio to Reactive Forms', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;

    const emailInput = el.querySelector('input[type="email"]') as HTMLInputElement;
    expect(emailInput.value).toBe('ananya@example.com');
    emailInput.value = 'new@citysphere.test';
    emailInput.dispatchEvent(new Event('input'));
    expect(host.form.controls.email.value).toBe('new@citysphere.test');

    const textarea = el.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = 'Near Benz Circle';
    textarea.dispatchEvent(new Event('input'));
    expect(host.form.controls.notes.value).toBe('Near Benz Circle');

    const select = el.querySelector('select') as HTMLSelectElement;
    select.value = 'vijayawada';
    select.dispatchEvent(new Event('change'));
    expect(host.form.controls.city.value).toBe('vijayawada');

    const checkbox = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(host.form.controls.remember.value).toBe(true);

    const radios = el.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(radios[0].checked).toBe(true);
    radios[1].click();
    fixture.detectChanges();
    expect(host.form.controls.profile.value).toBe('professional');
  });

  it('toggles password visibility and displays accessible error state', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.componentInstance.emailError.set('This field is required.');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const emailInput = el.querySelector('input[type="email"]') as HTMLInputElement;
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe('This field is required.');

    const toggleBtn = el.querySelector('.cs-input__toggle') as HTMLButtonElement;
    const passwordEl = el
      .querySelectorAll('app-input')[1]
      .querySelector('input') as HTMLInputElement;
    expect(passwordEl.type).toBe('password');
    toggleBtn.click();
    fixture.detectChanges();
    expect(passwordEl.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('supports programmatic writeValue and setDisabledState across all 5 controls', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;

    host.form.setValue({
      email: 'updated@citysphere.test',
      password: 'newpassword',
      notes: 'Guntur highway corridor',
      city: 'visakhapatnam',
      remember: true,
      profile: 'professional',
    });
    fixture.detectChanges();

    const emailInput = el.querySelector('input[type="email"]') as HTMLInputElement;
    const textarea = el.querySelector('textarea') as HTMLTextAreaElement;
    const select = el.querySelector('select') as HTMLSelectElement;
    const checkbox = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const radios = el.querySelectorAll<HTMLInputElement>('input[type="radio"]');

    expect(emailInput.value).toBe('updated@citysphere.test');
    expect(textarea.value).toBe('Guntur highway corridor');
    expect(select.value).toBe('visakhapatnam');
    expect(checkbox.checked).toBe(true);
    expect(radios[0].checked).toBe(false);
    expect(radios[1].checked).toBe(true);

    host.form.controls.city.setValue('');
    host.form.controls.remember.setValue(false);
    host.form.controls.profile.setValue('student');
    fixture.detectChanges();
    expect(select.value).toBe('');
    expect(checkbox.checked).toBe(false);
    expect(radios[0].checked).toBe(true);
    expect(radios[1].checked).toBe(false);

    host.form.disable();
    fixture.detectChanges();
    expect(emailInput.disabled).toBe(true);
    expect(textarea.disabled).toBe(true);
    expect(select.disabled).toBe(true);
    expect(checkbox.disabled).toBe(true);
    expect(radios[0].disabled).toBe(true);
    expect(radios[1].disabled).toBe(true);
    expect((el.querySelector('.cs-input__toggle') as HTMLButtonElement).disabled).toBe(true);
    expect(el.querySelector('.cs-check--disabled')).not.toBeNull();
    expect(el.querySelector('.cs-radio--disabled')).not.toBeNull();

    host.form.enable();
    fixture.detectChanges();
    expect(emailInput.disabled).toBe(false);
    expect(textarea.disabled).toBe(false);
    expect(select.disabled).toBe(false);
    expect(checkbox.disabled).toBe(false);
    expect(radios[0].disabled).toBe(false);
  });

  it('connects Checkbox and Radio hints/errors via aria-describedby and clears checkbox indeterminate on change', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    const host = fixture.componentInstance;
    host.rememberHint.set('Keep you signed in on this device.');
    host.rememberError.set('Please confirm this option.');
    host.rememberIndeterminate.set(true);
    host.profileHint.set('Choose your relocation profile.');
    host.profileError.set('Profile selection is required.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const checkbox = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const checkboxLabel = checkbox.closest('label');
    const checkboxDescribedBy = checkbox.getAttribute('aria-describedby') ?? '';
    const checkHintId = `${checkbox.id}-hint`;
    const checkErrorId = `${checkbox.id}-error`;
    const checkHintEl = el.querySelector(`#${checkHintId}`);

    expect(checkbox.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.indeterminate).toBe(true);
    expect(checkboxDescribedBy.split(' ')).toEqual([checkHintId, checkErrorId]);
    expect(checkboxLabel?.textContent?.trim()).toBe('Remember me');
    expect(checkboxLabel?.contains(checkHintEl)).toBe(false);
    expect(checkHintEl?.textContent?.trim()).toBe('Keep you signed in on this device.');
    expect(el.querySelector(`#${checkErrorId}`)?.textContent?.trim()).toBe(
      'Please confirm this option.',
    );

    checkbox.click();
    fixture.detectChanges();
    expect(host.rememberIndeterminate()).toBe(false);
    expect(checkbox.indeterminate).toBe(false);

    const radio = el.querySelectorAll<HTMLInputElement>('input[type="radio"]')[0];
    const radioLabel = radio.closest('label');
    const radioDescribedBy = radio.getAttribute('aria-describedby') ?? '';
    const radioHintId = `${radio.id}-hint`;
    const radioErrorId = `${radio.id}-error`;
    const radioHintEl = el.querySelector(`#${radioHintId}`);
    expect(radio.getAttribute('aria-invalid')).toBe('true');
    expect(radioDescribedBy.split(' ')).toEqual([radioHintId, radioErrorId]);
    expect(radioLabel?.textContent?.trim()).toBe('Student');
    expect(radioLabel?.contains(radioHintEl)).toBe(false);
    expect(radioHintEl?.textContent?.trim()).toBe('Choose your relocation profile.');
    expect(el.querySelector(`#${radioErrorId}`)?.textContent?.trim()).toBe(
      'Profile selection is required.',
    );
    expect(el.querySelector('.cs-radio__circle--error')).not.toBeNull();
  });

  it('generates deterministic per-injector field IDs for SSR hydration parity', () => {
    const firstRender = TestBed.createComponent(FormHostComponent);
    firstRender.detectChanges();
    const firstRenderIds = firstRender.nativeElement.querySelectorAll('app-input input');
    expect(firstRenderIds[0]?.id).toBe('cs-input-1');
    expect(firstRenderIds[1]?.id).toBe('cs-input-2');
    expect(TestBed.inject(FieldIdService).nextId('cs-input')).toBe('cs-input-3');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [FormHostComponent] });
    const freshRender = TestBed.createComponent(FormHostComponent);
    freshRender.detectChanges();
    const freshRenderIds = freshRender.nativeElement.querySelectorAll('app-input input');
    expect(freshRenderIds[0]?.id).toBe('cs-input-1');
    expect(freshRenderIds[1]?.id).toBe('cs-input-2');
  });
});
