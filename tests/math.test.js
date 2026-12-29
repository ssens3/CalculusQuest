import { describe, it, expect } from 'vitest';
import { parse, evaluate, tex, latexToPlain, normalize } from '../src/math/parser.js';
import { checkAnswer, compare } from '../src/math/evaluator.js';
import * as N from '../src/math/numeric.js';
import { evaluate as mjEval } from 'mathjs';
import { toLib } from '../src/math/parser.js';

const st = (a, b, o) => checkAnswer(a, b, o).status;
describe('parser', () => {
  it('reads student notation', () => {
    expect(evaluate('2x sin x', { x: 1 })).toBeCloseTo(2 * Math.sin(1));
    expect(evaluate('sin^2 x + cos^2 x', { x: 0.7 })).toBeCloseTo(1);
    expect(evaluate('sin^-1(1/2)')).toBeCloseTo(Math.PI / 6);
    expect(evaluate('-x^2', { x: 3 })).toBe(-9);
    expect(evaluate('x(x+1)', { x: 3 })).toBe(12);
    expect(evaluate('|x-5|x', { x: 2 })).toBe(6);
    expect(evaluate('e^-x', { x: 1 })).toBeCloseTo(Math.exp(-1));
    expect(evaluate('log_2(8)')).toBeCloseTo(3);
    expect(evaluate('x^(1/3)', { x: -8 })).toBeCloseTo(-2);
    expect(evaluate('5!')).toBe(120);
    expect(evaluate('xy^2', { x: 2, y: 3 })).toBe(18);
    expect(evaluate('x²', { x: 3 })).toBe(9);
    expect(evaluate('sin(x)cos(x)', { x: 1 })).toBeCloseTo(Math.sin(1) * Math.cos(1));
    expect(evaluate('1/2x', { x: 4 })).toBe(2);
    expect(evaluate('2pi r', { r: 1 })).toBeCloseTo(2 * Math.PI);
  });
  it('reads LaTeX from the math field', () => {
    expect(evaluate('\\frac{1}{2}x^{2}', { x: 4 })).toBe(8);
    expect(evaluate('\\frac12\\sqrt{x}', { x: 16 })).toBe(2);
    expect(evaluate('\\sin^{-1}\\left(\\frac{1}{2}\\right)')).toBeCloseTo(Math.PI / 6);
    expect(evaluate('\\exponentialE^{2x}', { x: 1 })).toBeCloseTo(Math.exp(2));
    expect(evaluate('\\sqrt[3]{x}', { x: 27 })).toBeCloseTo(3);
    expect(normalize('\\left\\langle1,2\\right\\rangle')).toBe('<1,2>');
  });
  it('rejects ambiguous or broken input with a message', () => {
    expect(() => parse('x2')).toThrow(/ambiguous/);
    expect(() => parse('(x+1')).toThrow(/bracket/);
    expect(() => parse('sin')).toThrow();
  });
  it('agrees with mathjs on random expressions', () => {
    for (const s of [
      'x^3-2x+1/x',
      'sin(2x)/ln(x+3)',
      'sqrt(x^2+1)e^(-x)',
      'atan(x)^2+cosh(x)',
      '(x+2)/(x^2+4)',
      'sec(x)tan(x)',
      'log(x)',
    ])
      for (const x of [0.3, 1.1, 2.4])
        expect(evaluate(s, { x })).toBeCloseTo(mjEval(toLib(parse(s)), { x }), 9);
  });
  it('prints LaTeX', () => {
    expect(tex('(x+1)/2')).toBe('\\frac{x+1}{2}');
    expect(tex('2(x+1)')).toContain('2');
  });
});
describe('answer evaluation', () => {
  it('accepts equivalent algebra', () => {
    for (const [a, b] of [
      ['2x+2', '2(x+1)'],
      ['1/2', '0.5'],
      ['3/6', '1/2'],
      ['sin(2x)', '2sin(x)cos(x)'],
      ['(x+1)^2', 'x^2+2x+1'],
      ['1/sqrt(2)', 'sqrt(2)/2'],
      ['ln(x^2)', '2ln(x)'],
      ['tan x', 'sin x/cos x'],
      ['e^(2ln x)', 'x^2'],
      ['y=2x', '2x'],
      ['2^10', '1024'],
    ])
      expect([a, st(a, b)]).toEqual([a, 'correct']);
  });
  it('rejects different expressions', () => {
    for (const [a, b] of [
      ['2x+1', '2(x+1)'],
      ['1/3', '0.5'],
      ['sin(x^2)', 'sin(x)^2'],
      ['x', 'abs(x)'],
      ['ln(x+1)', 'ln x + 1'],
      ['-x', 'x'],
      ['x+1e-3', 'x'],
    ])
      expect([a, st(a, b)]).toEqual([a, 'incorrect']);
  });
  it('handles antiderivative constants', () => {
    expect(st('x^2/2 + C', 'x^2/2', { constant: true })).toBe('correct');
    expect(st('sin(x)^2/2', '-cos(x)^2/2', { constant: true })).toBe('correct');
    expect(st('x^2/2 + 5', 'x^2/2')).toBe('incorrect');
    expect(st('x^2', 'x^2/2', { constant: true })).toBe('incorrect');
  });
  it('handles decimals, words, vectors, sets and intervals', () => {
    expect(st('0.3333', '1/3')).toBe('correct');
    expect(st('0.33', '1/3')).toBe('close');
    expect(st('0.4', '1/3')).toBe('incorrect');
    expect(st('dne', 'DNE')).toBe('correct');
    expect(st('5', 'DNE')).toBe('incorrect');
    expect(st('DNE', '5')).toBe('incorrect');
    expect(st('inf', 'inf')).toBe('correct');
    expect(st('-inf', 'inf')).toBe('incorrect');
    expect(st('<1,2,3>', '<1,2,3>')).toBe('correct');
    expect(st('(1,2,3)', '<1,2,3>')).toBe('correct');
    expect(st('<1,2,4>', '<1,2,3>')).toBe('incorrect');
    expect(st('x=3, x=-2', '{-2,3}')).toBe('correct');
    expect(st('3', '{-2,3}')).toBe('incorrect');
    expect(st('(-1,1]', '(-1,1]')).toBe('correct');
    expect(st('(-1,1)', '(-1,1]')).toBe('incorrect');
    expect(st('(-inf,2)', '(-inf,2)')).toBe('correct');
    expect(st('(-inf,1) U (1,inf)', '(-inf,1) U (1,inf)')).toBe('correct');
  });
  it('never guesses', () => {
    expect(st('x+', '2')).toBe('invalid');
    expect(st('', '2')).toBe('invalid');
    expect(st('sqrt(-1-x^2)', 'ln(-1-x^2)')).toBe('unsure');
  });
  it('gives diagnostic messages', () => {
    expect(checkAnswer('-3', '3').message).toMatch(/sign/);
    expect(checkAnswer('2', '1/2').message).toMatch(/reciprocal/);
  });
  it('compare notes domain differences', () =>
    expect(compare(parse('ln(x^2)'), parse('2ln(x)')).domain).toBe(true));
});
describe('numerics', () => {
  it('differentiates and integrates', () => {
    expect(N.derivative(Math.sin, 1)).toBeCloseTo(Math.cos(1), 9);
    expect(N.nthDerivative(Math.exp, 0, 3)).toBeCloseTo(1, 3);
    expect(N.integrate(x => x * x, 0, 3)).toBeCloseTo(9, 9);
    expect(N.integrate(x => Math.exp(-x * x), -Infinity, Infinity)).toBeCloseTo(Math.sqrt(Math.PI), 7);
    expect(N.integrate(x => 1 / Math.sqrt(x), 0, 1)).toBeCloseTo(2, 4);
    expect(N.integrate(x => 1 / x, 0, 1)).toBeNaN();
    expect(N.riemann(x => x * x, 0, 1, 2, 'simpson')).toBeCloseTo(1 / 3);
  });
  it('estimates limits', () => {
    expect(N.limit(x => Math.sin(x) / x, 0)).toBeCloseTo(1, 5);
    expect(N.limit(x => (x * x - 1) / (x - 1), 1)).toBeCloseTo(2, 5);
    expect(N.limit(x => Math.abs(x) / x, 0)).toBeNaN();
    expect(N.limit(x => 1 / (x * x), 0)).toBe(Infinity);
    expect(N.limit(x => Math.sin(1 / x), 0)).toBeNaN();
    expect(N.limit(x => (3 * x * x + 1) / (x * x - 5), Infinity)).toBeCloseTo(3, 5);
  });
  it('finds roots, extrema and nice forms', () => {
    expect(N.roots(x => x * x - 2, -5, 5).map(r => +r.toFixed(6))).toEqual([-1.414214, 1.414214]);
    expect(N.roots(x => (x - 1) ** 2, -5, 5)).toHaveLength(1);
    expect(N.extrema(x => x ** 3 - 3 * x, -3, 3).map(e => e.type)).toEqual(['max', 'min']);
    expect(N.niceTex(0.5)).toBe('\\frac{1}{2}');
    expect(N.niceTex(Math.PI / 3)).toBe('\\frac{\\pi}{3}');
  });
});
