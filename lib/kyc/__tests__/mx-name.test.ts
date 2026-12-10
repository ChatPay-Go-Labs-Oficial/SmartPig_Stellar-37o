import { describe, expect, it } from '@jest/globals';
import { checkCurpName, joinLastNames, splitLastNames } from '../mx-name';
import { isValidCurp } from '../validation';

const name = (firstName: string, lastName: string, secondLastName = '') => ({
  firstName,
  lastName,
  secondLastName,
});

describe('nome do México e CURP', () => {
  it('os CURPs dos exemplos são válidos', () => {
    for (const curp of [
      'LOGA950314MDFPNN03',
      'LOXA950314MDFPXN01',
      'CUPJ880512HDFRRN09',
      'NUGM900101MDFXMR08',
    ]) {
      expect(isValidCurp(curp)).toBe(true);
    }
  });

  it('confere com o nome completo, com acento e em minúsculas', () => {
    expect(checkCurpName('LOGA950314MDFPNN03', name('Ana', 'López', 'González'))).toBe('ok');
    expect(checkCurpName('LOGA950314MDFPNN03', name(' ana ', 'lopez', 'gonzalez'))).toBe('ok');
  });

  it('falta o segundo sobrenome', () => {
    expect(checkCurpName('LOGA950314MDFPNN03', name('Ana', 'López'))).toBe(
      'missingSecondLastName',
    );
  });

  it('sem segundo sobrenome no CURP (X): confere sem ele, não com ele', () => {
    expect(checkCurpName('LOXA950314MDFPXN01', name('Ana', 'López'))).toBe('ok');
    expect(checkCurpName('LOXA950314MDFPXN01', name('Ana', 'López', 'González'))).toBe(
      'mismatch',
    );
  });

  it('outro nome ou sobrenome não confere', () => {
    expect(checkCurpName('LOGA950314MDFPNN03', name('Carla', 'López', 'González'))).toBe(
      'mismatch',
    );
    expect(checkCurpName('LOGA950314MDFPNN03', name('Ana', 'Lara', 'González'))).toBe(
      'mismatch',
    );
    // Os sobrenomes trocados.
    expect(checkCurpName('LOGA950314MDFPNN03', name('Ana', 'González', 'López'))).toBe(
      'mismatch',
    );
  });

  it('pula "de la" no sobrenome composto e María ou José no nome composto', () => {
    // Juan de la Cruz Pérez: CRUZ e PEREZ; o nome é JUAN.
    expect(checkCurpName('CUPJ880512HDFRRN09', name('Juan', 'de la Cruz', 'Pérez'))).toBe('ok');
    // José Juan: vale o Juan.
    expect(checkCurpName('CUPJ880512HDFRRN09', name('José Juan', 'de la Cruz', 'Pérez'))).toBe(
      'ok',
    );
  });

  it('Ñ vira X', () => {
    // Mariana Núñez Gómez: a consoante de NUÑEZ é o Ñ, que o CURP escreve X.
    expect(checkCurpName('NUGM900101MDFXMR08', name('Mariana', 'Núñez', 'Gómez'))).toBe('ok');
  });

  it('CURP incompleto: não confere ainda', () => {
    expect(checkCurpName('LOGA95', name('Ana', 'López'))).toBe('ok');
  });

  it('sobrenomes juntos e separados de novo', () => {
    expect(joinLastNames(' López ', ' González ')).toBe('López González');
    expect(joinLastNames('López', '')).toBe('López');
    expect(splitLastNames('López González')).toEqual({ first: 'López', second: 'González' });
    expect(splitLastNames('López')).toEqual({ first: 'López', second: '' });
    // A preposição fica com o sobrenome seguinte; juntos, ficam iguais ao enviado.
    expect(splitLastNames('de la Cruz Pérez')).toEqual({ first: 'de la Cruz', second: 'Pérez' });
    expect(splitLastNames('López de la Cruz')).toEqual({ first: 'López', second: 'de la Cruz' });
    const parts = splitLastNames('de la Cruz Pérez');
    expect(joinLastNames(parts.first, parts.second)).toBe('de la Cruz Pérez');
  });
});
