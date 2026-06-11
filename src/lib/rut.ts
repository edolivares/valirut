export type RutFormat = 'plain' | 'dots' | 'compact';

export type RutValidation = {
  original: string;
  normalized: string;
  body: string;
  verifier: string;
  isValid: boolean;
  reason?: string;
};

export function parseRutList(value: string) {
  return value
    .split(/[\s,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeRut(value: string) {
  return value.replace(/\./g, '').replace(/\s/g, '').toUpperCase();
}

export function calculateVerifier(body: string) {
  let multiplier = 2;
  let sum = 0;

  for (let index = body.length - 1; index >= 0; index -= 1) {
    sum += Number(body[index]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = 11 - (sum % 11);

  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';
  return String(remainder);
}

export function validateRut(original: string): RutValidation {
  const normalized = normalizeRut(original);
  const match = normalized.match(/^(\d{1,8})-?([\dK])$/);

  if (!match) {
    return {
      original,
      normalized,
      body: '',
      verifier: '',
      isValid: false,
      reason: 'Formato incompleto o caracteres no permitidos',
    };
  }

  const [, body, verifier] = match;
  const expectedVerifier = calculateVerifier(body);
  const isValid = expectedVerifier === verifier;

  return {
    original,
    normalized,
    body,
    verifier,
    isValid,
    reason: isValid ? undefined : `DV esperado: ${expectedVerifier}`,
  };
}

export function formatRut(body: string, verifier: string, format: RutFormat) {
  if (format === 'compact') {
    return `${body}${verifier}`;
  }

  if (format === 'plain') {
    return `${body}-${verifier}`;
  }

  return `${body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${verifier}`;
}
