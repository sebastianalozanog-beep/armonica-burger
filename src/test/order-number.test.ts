import { describe, expect, it } from 'vitest';
import { formatOrderNumber } from '@/lib/order-rules';

describe('Consecutivo visible del pedido', () => {
  it('presenta el primer número como #A0001', () => {
    expect(formatOrderNumber(1)).toBe('#A0001');
  });
  it('presenta el siguiente número como #A0002', () => {
    expect(formatOrderNumber(2)).toBe('#A0002');
  });
  it('no recorta números después de cuatro dígitos', () => {
    expect(formatOrderNumber(10000)).toBe('#A10000');
  });
});