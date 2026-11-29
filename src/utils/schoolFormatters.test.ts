import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEducationLevel,
  formatSchoolType,
  formatTuitionSummary,
  getSchoolMonogram,
  sanitizeExternalUrl,
} from './schoolFormatters.ts';

test('sanitizeExternalUrl allows http/https and blocks javascript/data schemes', () => {
  assert.equal(
    sanitizeExternalUrl('https://upd.edu.ph/admissions'),
    'https://upd.edu.ph/admissions',
  );
  assert.equal(sanitizeExternalUrl('http://example.edu.ph'), 'http://example.edu.ph/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), null);
  assert.equal(sanitizeExternalUrl('not a url'), null);
  assert.equal(sanitizeExternalUrl(null), null);
});

test('formatTuitionSummary clearly distinguishes exact vs estimated figures', () => {
  assert.equal(
    formatTuitionSummary({ amountMin: 0, amountMax: 0, isExact: true }),
    'Exact: ₱0 tuition',
  );
  assert.equal(
    formatTuitionSummary({ amountMin: 180000, amountMax: 240000, isExact: false }),
    'Estimated: ₱180,000 – ₱240,000',
  );
  assert.equal(
    formatTuitionSummary({ amountMin: 65000, amountMax: null, isExact: false }),
    'Estimated: from ₱65,000',
  );
  assert.equal(
    formatTuitionSummary({ amountMin: 45000, amountMax: 45000, isExact: true }),
    'Exact: ₱45,000',
  );
});

test('formatEducationLevel and formatSchoolType map canonical values cleanly', () => {
  assert.equal(formatEducationLevel('shs'), 'Senior High School');
  assert.equal(formatEducationLevel('college'), 'College');
  assert.equal(formatEducationLevel('both'), 'SHS & College');
  assert.equal(formatSchoolType('public'), 'Public');
  assert.equal(formatSchoolType('private'), 'Private');
});

test('getSchoolMonogram extracts meaningful two-letter initials', () => {
  assert.equal(
    getSchoolMonogram('University of the Philippines Diliman'),
    'UP',
  );
  assert.equal(getSchoolMonogram('Ateneo de Manila University'), 'AM');
  assert.equal(getSchoolMonogram('Mapúa University'), 'MU');
});
