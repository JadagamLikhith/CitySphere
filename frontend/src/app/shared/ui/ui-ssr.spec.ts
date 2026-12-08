import { ChangeDetectionStrategy, Component, destroyPlatform, getPlatform } from '@angular/core';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter } from '@angular/router';
import {
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  CheckboxComponent,
  DividerComponent,
  EmptyStateComponent,
  ErrorStateComponent,
  InputComponent,
  RadioComponent,
  SectionHeadingComponent,
  SelectComponent,
  SkeletonComponent,
  SpinnerComponent,
  TextareaComponent,
} from './index';

@Component({
  selector: 'app-ui-ssr-host',
  imports: [
    ButtonComponent,
    InputComponent,
    TextareaComponent,
    SelectComponent,
    CheckboxComponent,
    RadioComponent,
    BadgeComponent,
    CardComponent,
    SectionHeadingComponent,
    AvatarComponent,
    DividerComponent,
    SpinnerComponent,
    SkeletonComponent,
    EmptyStateComponent,
    ErrorStateComponent,
  ],
  template: `
    <app-card>
      <app-section-heading title="CitySphere UI" subtitle="SSR check" />
      <app-button variant="primary">Explore</app-button>
      <app-input label="Email" placeholder="you@example.com" />
      <app-textarea label="Notes" />
      <app-select label="City" [options]="[{ label: 'Vijayawada', value: 'vja' }]" />
      <app-checkbox label="Accept" />
      <app-radio name="role" value="user" label="User" />
      <app-badge variant="brand" [showDot]="true">Verified</app-badge>
      <app-avatar name="Ananya Rao" status="online" />
      <app-divider label="Or" />
      <app-spinner label="Loading" />
      <app-skeleton [lines]="2" />
      <app-empty-state title="No items" />
      <app-error-state message="Sample error" code="ERR_500" />
    </app-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class UiSsrHostComponent {}

describe('Shared UI SSR compatibility', () => {
  afterEach(() => {
    if (getPlatform()) {
      destroyPlatform();
    }
  });

  it('renders all 15 UI primitives to HTML via @angular/platform-server', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          UiSsrHostComponent,
          { providers: [provideServerRendering(), provideRouter([])] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-ui-ssr-host></app-ui-ssr-host></body></html>',
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );

    expect(html).toContain('cs-ui-card');
    expect(html).toContain('cs-heading');
    expect(html).toContain('cs-btn--primary');
    expect(html).toContain('cs-field__control');
    expect(html).toContain('cs-textarea__control');
    expect(html).toContain('cs-select__control');
    expect(html).toContain('cs-check__box');
    expect(html).toContain('cs-radio__circle');
    expect(html).toContain('cs-badge--brand');
    expect(html).toContain('AR');
    expect(html).toContain('Status: online');
    expect(html).toContain('id="cs-input-1"');
    expect(html).toContain('id="cs-textarea-1"');
    expect(html).toContain('id="cs-select-1"');
    expect(html).toContain('id="cs-checkbox-1"');
    expect(html).toContain('id="cs-radio-1"');
    expect(html).toContain('cs-divider--labeled');
    expect(html).toContain('cs-spinner');
    expect(html).toContain('cs-skeleton');
    expect(html).toContain('cs-empty');
    expect(html).toContain('cs-error');

    destroyPlatform();

    const secondHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          UiSsrHostComponent,
          { providers: [provideServerRendering(), provideRouter([])] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-ui-ssr-host></app-ui-ssr-host></body></html>',
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );

    expect(secondHtml).toContain('id="cs-input-1"');
    expect(secondHtml).toContain('id="cs-checkbox-1"');
  });
});
