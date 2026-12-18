import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validateRegistration } from '../src/utils/validation.js';
import { toCsv } from '../src/utils/csv.js';

const VALID = {
  fullName: 'أحمد محمد',
  age: '22',
  education: 'طالب هندسة',
  email: 'Student@Example.com',
  phone: '0782333118',
};

test('accepts a complete valid registration and normalizes it', () => {
  const result = validateRegistration(VALID);
  assert.equal(result.valid, true);
  assert.equal(result.data.email, 'student@example.com');
  assert.equal(result.data.age, 22);
  assert.equal(result.data.phone, '0782333118');
});

test('requires every field', () => {
  const result = validateRegistration({ fullName: '', age: '', education: '', email: '', phone: '' });
  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['age', 'education', 'email', 'fullName', 'phone']);
});

test('requires a first and last name', () => {
  assert.ok(validateRegistration({ ...VALID, fullName: 'أحمد' }).errors.fullName);
  assert.ok(validateRegistration({ ...VALID, fullName: 'Ahmad123 Ali' }).errors.fullName);
});

test('rejects invalid ages and accepts Arabic-Indic digits', () => {
  assert.ok(validateRegistration({ ...VALID, age: '5' }).errors.age);
  assert.ok(validateRegistration({ ...VALID, age: '150' }).errors.age);
  assert.ok(validateRegistration({ ...VALID, age: 'abc' }).errors.age);
  assert.equal(validateRegistration({ ...VALID, age: '٢٢' }).valid, true);
});

test('validates email format', () => {
  assert.ok(validateRegistration({ ...VALID, email: 'not-an-email' }).errors.email);
  assert.ok(validateRegistration({ ...VALID, email: 'a@b' }).errors.email);
});

test('normalizes Jordanian phone numbers and rejects others', () => {
  assert.equal(normalizePhone('0782333118'), '0782333118');
  assert.equal(normalizePhone('078 233 3118'), '0782333118');
  assert.equal(normalizePhone('+962782333118'), '0782333118');
  assert.equal(normalizePhone('962782333118'), '0782333118');
  assert.equal(normalizePhone('00962 79 123 4567'), '0791234567');
  assert.equal(normalizePhone('0612345678'), null); // not a mobile prefix
  assert.equal(normalizePhone('0781234'), null); // too short
  assert.equal(normalizePhone('+15551234567'), null);
  assert.equal(normalizePhone(''), null);
});

test('CSV escapes quotes, commas and formula-like cells', () => {
  const csv = toCsv(
    [{ name: 'Ali, "Coder"', phone: '0782333118', formula: '=HYPERLINK("x")' }],
    [
      { key: 'name', label: 'Name' },
      { key: 'phone', label: 'Phone' },
      { key: 'formula', label: 'F' },
    ],
  );
  assert.ok(csv.startsWith('﻿'));
  assert.ok(csv.includes('"Ali, ""Coder"""'));
  assert.ok(csv.includes("'=HYPERLINK"));
});
