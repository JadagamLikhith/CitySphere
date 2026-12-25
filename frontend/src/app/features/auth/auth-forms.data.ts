import { CityImagePaths, getCityImagePaths } from '../../shared/data/cities.data';
import { UserRole } from '../../core/api/models/auth.models';

export interface AuthShowcaseConfig {
  readonly citySlug: 'vijayawada' | 'visakhapatnam';
  readonly eyebrow: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly body: string;
  readonly images: CityImagePaths;
}

export const AUTH_SHOWCASE_LOGIN: AuthShowcaseConfig = {
  citySlug: 'vijayawada',
  eyebrow: 'VIJAYAWADA / ANDHRA PRADESH',
  titleLine1: 'Your city.',
  titleLine2: 'Your next chapter.',
  body: 'Find everyday essentials, save places you love and feel at home in a new city.',
  images: getCityImagePaths('vijayawada'),
};

export const AUTH_SHOWCASE_REGISTER: AuthShowcaseConfig = {
  citySlug: 'visakhapatnam',
  eyebrow: 'VISAKHAPATNAM / ANDHRA PRADESH',
  titleLine1: 'A world of possibilities.',
  titleLine2: 'Closer to you.',
  body: 'One account for thoughtful city discovery, smarter plans and personal collections.',
  images: getCityImagePaths('visakhapatnam'),
};

export const AUTH_SHOWCASE_FORGOT: AuthShowcaseConfig = {
  citySlug: 'vijayawada',
  eyebrow: 'VIJAYAWADA / ANDHRA PRADESH',
  titleLine1: 'A simpler way back',
  titleLine2: 'to your city.',
  body: 'Your saved places and city plans will be here when you return.',
  images: getCityImagePaths('vijayawada'),
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_PATTERN = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export function validateEmailAddress(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return 'This field is required.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validateRequiredName(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return 'This field is required.';
  }
  if (trimmed.length < 2) {
    return 'Enter at least 2 characters.';
  }
  return null;
}

export function validateOptionalMobile(rawValue: string): string | null {
  const compact = rawValue.trim().replace(/\s+/g, '');
  if (!compact) {
    return null;
  }
  if (!INDIAN_MOBILE_PATTERN.test(compact)) {
    return 'Enter a valid 10-digit Indian mobile number or leave blank.';
  }
  return null;
}

export function validateLoginPassword(rawValue: string): string | null {
  if (!rawValue) {
    return 'This field is required.';
  }
  return null;
}

export function validateNewPassword(rawValue: string): string | null {
  if (!rawValue) {
    return 'This field is required.';
  }
  if (rawValue.length < 8 || !/\d/.test(rawValue)) {
    return 'Use at least 8 characters, including a number.';
  }
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) {
    return 'This field is required.';
  }
  if (password !== confirm) {
    return 'Passwords do not match.';
  }
  return null;
}

const INTERNAL_ORIGIN = 'https://citysphere.invalid';
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;
const MAX_DECODE_PASSES = 3;

function hasUnsafePathSegments(rawPath: string): boolean {
  let candidate = rawPath;
  for (let pass = 0; pass < MAX_DECODE_PASSES; pass++) {
    if (CONTROL_CHAR_PATTERN.test(candidate) || candidate.includes('\\')) {
      return true;
    }
    const pathOnly = candidate.split(/[?#]/, 1)[0] ?? '';
    const segments = pathOnly.split('/');
    for (const seg of segments) {
      if (seg === '.' || seg === '..' || seg.includes(':')) {
        return true;
      }
    }
    if (!candidate.includes('%')) {
      return false;
    }
    let decoded: string;
    try {
      decoded = decodeURIComponent(candidate);
    } catch {
      return true;
    }
    if (decoded === candidate) {
      return false;
    }
    candidate = decoded;
  }
  return true;
}

export function resolveSafeAuthReturnUrl(rawReturnUrl: unknown, role: UserRole): string {
  const defaultTarget = role === 'admin' ? '/admin' : '/dashboard';
  if (typeof rawReturnUrl !== 'string') {
    return defaultTarget;
  }

  const trimmed = rawReturnUrl.trim();
  if (!trimmed || !trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return defaultTarget;
  }

  if (hasUnsafePathSegments(trimmed)) {
    return defaultTarget;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, INTERNAL_ORIGIN);
  } catch {
    return defaultTarget;
  }

  if (parsed.origin !== INTERNAL_ORIGIN || hasUnsafePathSegments(parsed.pathname)) {
    return defaultTarget;
  }

  const allowedPrefix = role === 'admin' ? '/admin' : '/dashboard';
  const matchesRolePrefix =
    parsed.pathname === allowedPrefix || parsed.pathname.startsWith(`${allowedPrefix}/`);

  if (!matchesRolePrefix) {
    return defaultTarget;
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
