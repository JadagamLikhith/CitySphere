import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldIdService } from '../field-id.service';

@Component({
  selector: 'app-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxComponent),
      multi: true,
    },
  ],
})
export class CheckboxComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly indeterminate = model<boolean>(false);
  readonly inputId = input<string | null>(null);

  readonly checked = model<boolean>(false);

  private readonly generatedId = inject(FieldIdService).nextId('cs-checkbox');
  protected readonly resolvedId = computed(() => this.inputId() ?? this.generatedId);
  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.hint()) {
      ids.push(`${this.resolvedId()}-hint`);
    }
    if (this.error()) {
      ids.push(`${this.resolvedId()}-error`);
    }
    return ids.length > 0 ? ids.join(' ') : null;
  });

  private onChange: (checked: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: boolean | null): void {
    this.checked.set(Boolean(value));
  }

  registerOnChange(fn: (checked: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected handleChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (this.indeterminate()) {
      this.indeterminate.set(false);
      inputEl.indeterminate = false;
    }
    const nextChecked = inputEl.checked;
    this.checked.set(nextChecked);
    this.onChange(nextChecked);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
