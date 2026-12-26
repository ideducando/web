// Pruebas del aviso «¿Querías decir…?» de Mi mochila: npm test.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { sugerirCorreo } from '../../src/lib/correo-mal-escrito.mjs';

const MAL = {
  // el correo que rebotó el 21/12/2026 acababa así
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmali.com': 'gmail.com',
  'gmil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.es': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'gamil.con': 'gmail.com',
  gmail: 'gmail.com',
  gmailcom: 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.es': 'hotmail.es',
  'homail.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'hotmail.ess': 'hotmail.es',
  'hotamil.es': 'hotmail.es',
  'outlok.es': 'outlook.es',
  'outlook.cmo': 'outlook.com',
  'yaho.es': 'yahoo.es',
  'yahooo.com': 'yahoo.com',
  'iclod.com': 'icloud.com',
  'murciaeduca.com': 'murciaeduca.es',
  'murcieduca.es': 'murciaeduca.es',
  'colegio.con': 'colegio.com',
};

const BIEN = [
  'gmail.com', 'GMAIL.com', 'googlemail.com', 'hotmail.com', 'hotmail.es', 'hotmail.fr', 'hotmail.co.uk', 'outlook.com',
  'outlook.es', 'outlook.com.ar', 'yahoo.com', 'yahoo.es', 'yahoo.com.ve', 'yahoo.com.mx', 'ymail.com', 'mail.com',
  'email.com', 'icloud.com', 'me.com', 'live.com', 'live.es', 'msn.com', 'murciaeduca.es', 'alu.murciaeduca.es', 'um.es',
  'carm.es', 'ucam.edu', 'telefonica.net', 'ono.com', 'educa.madrid.org', 'edu.gva.es', 'juntadeandalucia.es',
  'educa.jcyl.es', 'xtec.cat', 'gmx.es', 'proton.me', 'protonmail.com', 'cloud.com', 'colegio.com', 'colegio.co',
  'ideducando.es',
];

describe('Mi mochila: «¿Querías decir…?»', () => {
  for (const [mal, bien] of Object.entries(MAL)) {
    test(`${mal} pasa a ${bien}`, () => assert.equal(sugerirCorreo(`ana.lopez@${mal}`), `ana.lopez@${bien}`));
  }

  test('no pregunta por los correos que están bien', () => {
    for (const dominio of BIEN) assert.equal(sugerirCorreo(`ana@${dominio}`), '', dominio);
  });

  test('respeta lo que va delante de la @ y quita los espacios de los lados', () => {
    assert.equal(sugerirCorreo('  Ana.Lopez+cole@Gamil.com '), 'Ana.Lopez+cole@gmail.com');
  });

  test('lo que propone ya no se vuelve a preguntar', () => {
    for (const mal of Object.keys(MAL)) assert.equal(sugerirCorreo(sugerirCorreo(`ana@${mal}`)), '', mal);
  });

  test('no dice nada si el correo está a medias: de eso ya avisa el navegador', () => {
    for (const texto of ['', 'ana', 'ana@', '@gamil.com', undefined, null]) assert.equal(sugerirCorreo(texto), '');
  });
});
