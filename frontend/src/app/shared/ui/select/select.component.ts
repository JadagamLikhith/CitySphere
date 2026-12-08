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

export interface SelectOption<T extends string = string> {
  readonly label: string;
  readonly value: T;
  readonly disabled?: boolean;
}

@Component({
  selector: 'app-select',
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
})
export class SelectComponent<T extends string = string> implements ControlValueAccessor {
  readonly label = input<string | null>(null);
  readonly options = input<readonly SelectOption<T>[]>([]);
  readonly placeholder = input<string | null>(null);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly selectId = input<string | null>(null);

  readonly value = model<T | ''>('');

  private readonly generatedId = inject(FieldIdService).nextId('cs-select');
  protected readonly resolvedId = computed(() => this.selectId() ?? this.generatedId);
  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.hint() && !this.error()) {
      ids.push(`${this.resolvedId()}-hint`);
    }
    if (this.error()) {
      ids.push(`${this.resolvedId()}-error`);
    }
    return ids.length > 0 ? ids.join(' ') : null;
  });

  private onChange: (value: T | '') => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: T | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: T | '') => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected handleChange(event: Event): void {
    const nextValue = (event.target as HTMLSelectElement).value as T | '';
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
