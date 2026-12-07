export type UserRole = 'user' | 'admin';

export interface AuthUserDto {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  readonly role: UserRole;
  readonly preferredCityName?: string;
  readonly preferredState?: string;
}

export interface LoginPayloadDto {
  readonly email: string;
  readonly password: string;
  readonly rememberMe?: boolean;
}

export interface RegisterPayloadDto {
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly acceptedTerms: boolean;
}

export interface ForgotPasswordPayloadDto {
  readonly email: string;
}
