import { describe, expect, it } from 'vitest';
import { OMGEVING_AAN_TAFEL, OMGEVING_IN_GESPREK, omgevingsNiveau } from './horn';

describe('omgevingsgeluid (7.1, 8.1)', () => {
  it('vol op straat, zachter in een gesprek, bijna stil aan tafel', () => {
    expect(omgevingsNiveau({ gesprek: false, tafel: false })).toBe(1);
    expect(omgevingsNiveau({ gesprek: true, tafel: false })).toBe(OMGEVING_IN_GESPREK);
    expect(omgevingsNiveau({ gesprek: true, tafel: true })).toBe(OMGEVING_AAN_TAFEL);
    expect(omgevingsNiveau({ gesprek: false, tafel: true })).toBe(OMGEVING_AAN_TAFEL);
    expect(OMGEVING_AAN_TAFEL).toBe(0.1);
  });
});
