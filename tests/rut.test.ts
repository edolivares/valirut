import { describe, it, expect } from 'vitest';
import { parseRutList, normalizeRut, validateRut } from '../src/lib/rut';

describe('RUT Utils', () => {
  describe('parseRutList', () => {
    it('splits multiple lines correctly', () => {
      const input = '11.111.111-1\n22.222.222-2\n33.333.333-3';
      expect(parseRutList(input)).toEqual([
        '11.111.111-1',
        '22.222.222-2',
        '33.333.333-3',
      ]);
    });

    it('keeps a single RUT with commas and spaces as one item', () => {
      const input = '19, 155.14 5-7';
      expect(parseRutList(input)).toEqual(['19, 155.14 5-7']);
    });

    it('splits a CSV-like list of complete RUTs (with hyphens) on a single line', () => {
      const input = '11111111-1, 22222222-2, 33333333-3';
      expect(parseRutList(input)).toEqual([
        '11111111-1',
        '22222222-2',
        '33333333-3',
      ]);
    });

    it('splits a CSV-like list of complete compact RUTs (without hyphens) on a single line', () => {
      const input = '111111111, 222222222, 333333333';
      expect(parseRutList(input)).toEqual([
        '111111111',
        '222222222',
        '333333333',
      ]);
    });

    it('splits CSV fields with non-RUT text', () => {
      const input = 'Eduardo, 19155145-7';
      expect(parseRutList(input)).toEqual(['Eduardo', '19155145-7']);
    });

    it('does not split a single RUT with thousands separator commas', () => {
      const input = '12,345,678-K';
      expect(parseRutList(input)).toEqual(['12,345,678-K']);
    });
  });

  describe('normalizeRut', () => {
    it('removes spaces, dots, and commas and converts to uppercase', () => {
      expect(normalizeRut('19, 155.14 5-7')).toBe('19155145-7');
      expect(normalizeRut('12,345,678-K')).toBe('12345678-K');
      expect(normalizeRut('11.111.111-1')).toBe('11111111-1');
    });
  });

  describe('validateRut', () => {
    it('validates a correct RUT', () => {
      const result = validateRut('11.111.111-1');
      expect(result.isValid).toBe(true);
      expect(result.body).toBe('11111111');
      expect(result.verifier).toBe('1');
    });

    it('identifies an invalid RUT due to wrong verifier', () => {
      const result = validateRut('11.111.111-2');
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('DV esperado: 1');
    });

    it('identifies an invalid RUT due to bad formatting', () => {
      const result = validateRut('not-a-rut');
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('Formato incompleto o caracteres no permitidos');
    });
  });
});
