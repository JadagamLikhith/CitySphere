export interface AppEnvironment {
  readonly production: boolean;
  readonly apiBaseUrl: string;
  readonly useMockData: boolean;
}

export const environment: AppEnvironment = {
  production: true,
  apiBaseUrl: '/api',
  useMockData: true,
};
