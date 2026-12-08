import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FieldIdService {
  private readonly counters = new Map<string, number>();

  nextId(prefix: string): string {
    const next = (this.counters.get(prefix) ?? 0) + 1;
    this.counters.set(prefix, next);
    return `${prefix}-${next}`;
  }
}
