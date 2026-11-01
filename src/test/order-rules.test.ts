import { describe,it,expect } from 'vitest';
import { canCancel } from '@/lib/order-rules';
describe('Cancelaciones',()=>{
  it('permite solicitar en pendiente',()=>expect(canCancel('pendiente')).toBe(true));
  it('no permite cancelar en preparación',()=>expect(canCancel('en preparación')).toBe(false));
  it('no permite cancelar entregados',()=>expect(canCancel('entregado')).toBe(false));
});