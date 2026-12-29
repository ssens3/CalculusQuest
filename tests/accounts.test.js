import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, configProblem, explain } from '../src/store/firebase-save.js';
import { adopt, blankState, mergeStates } from '../src/store/store.js';

const snippet = `// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD-1_x",
  authDomain: "quest-1.firebaseapp.com",
  projectId: "quest-1",
  storageBucket: "quest-1.firebasestorage.app",
  messagingSenderId: "123",
  appId: "1:123:web:abc"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);`;
const wanted = {
  apiKey: 'AIzaSyD-1_x',
  authDomain: 'quest-1.firebaseapp.com',
  projectId: 'quest-1',
  storageBucket: 'quest-1.firebasestorage.app',
  messagingSenderId: '123',
  appId: '1:123:web:abc',
};
describe('public/firebase-config.json', () => {
  it('is empty or complete', () => {
    const problem = configProblem(readFileSync('public/firebase-config.json', 'utf8'));
    expect(problem, `public/firebase-config.json: ${problem}`).toBe(null);
  });
});
describe('Firebase settings', () => {
  it('are read from the pasted console snippet and from JSON', () => {
    expect(readConfig(snippet)).toEqual(wanted);
    expect(readConfig(JSON.stringify(wanted, null, 2))).toEqual(wanted);
    expect(configProblem(snippet)).toBe(null);
  });
  it('are off for an empty file or a web page', () => {
    for (const t of ['', '{}', ' { } \n']) {
      expect(readConfig(t)).toEqual({});
      expect(configProblem(t)).toBe(null);
    }
    expect(readConfig('<!doctype html><title>404</title>')).toEqual({});
  });
  it('are refused when something is missing', () => {
    expect(configProblem(snippet.replace(/ {2}projectId.*\n/, ''))).toMatch(/missing: projectId/);
    expect(configProblem('hello')).toMatch(/no Firebase settings/);
    expect(configProblem(snippet.replace('AIzaSyD-1_x', 'YOUR_API_KEY'))).toMatch(/placeholder/);
  });
  it('turn error codes into instructions', () => {
    expect(explain({ code: 'permission-denied', message: 'x' }).message).toMatch(/rules/);
    expect(explain({ code: 'auth/network-request-failed', message: 'x' }).message).toMatch(/No connection/);
    expect(explain({ code: 'other', message: 'Something else' }).message).toBe('Something else');
  });
});
describe('merging with an account', () => {
  const at = (updated, x) => ({ ...blankState(), updated, ...x }),
    named = name => ({ ...blankState().profile, name });
  it('adds what a guest played and keeps the account’s character', () => {
    const s = adopt(
      at(90, { ledger: { b: [5, 1] }, settings: { ...blankState().settings, theme: 'dark' } }),
      at(10, { ledger: { a: [5, 1] }, profile: named('Ada'), position: 'numbers' }),
    );
    expect(Object.keys(s.ledger).sort()).toEqual(['a', 'b']);
    expect([s.profile.name, s.settings.theme, s.position]).toEqual(['Ada', 'auto', 'numbers']);
  });
  it('takes the guest’s name when the account has none', () =>
    expect(adopt(at(90, { profile: named('Guest') }), at(10)).profile.name).toBe('Guest'));
  it('never brings back a save that was erased', () => {
    const erased = at(50, { era: 50 }),
      old = at(99, { ledger: { a: [5, 1] } });
    expect(mergeStates(old, erased).ledger).toEqual({});
    expect(mergeStates(erased, old).ledger).toEqual({});
  });
  it('does not let a guest’s fresh start erase an account', () => {
    const s = adopt(at(99, { era: 99 }), at(10, { ledger: { a: [5, 1] } }));
    expect(Object.keys(s.ledger)).toEqual(['a']);
  });
});
