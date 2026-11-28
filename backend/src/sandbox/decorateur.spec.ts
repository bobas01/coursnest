import { describe, it, expect } from 'vitest';
import { Machine, Nom } from './decorateur.js';

@Nom('Voiture')
class Auto {}

describe('décorateur Nom', () => {
  it('ajoute la propriété nom à la classe Machine', () => {
    expect((Machine as unknown as { nom?: string }).nom).toBe('Robot');
  });

  it('fonctionne avec une autre classe', () => {
    expect((Auto as unknown as { nom?: string }).nom).toBe('Voiture');
  });
});
