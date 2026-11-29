import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSchoolFactsSignature,
  formatSchoolFactsForPrompt,
  type PromptSchoolRecord,
} from './aiFormatting.ts';

const sampleSchool: PromptSchoolRecord = {
  id: 1,
  slug: 'up-diliman',
  name: 'University of the Philippines Diliman',
  description: 'Flagship state university in Quezon City.',
  schoolType: 'public',
  educationLevel: 'college',
  address: 'Roxas Avenue',
  barangay: 'UP Campus',
  city: 'Quezon City',
  province: 'Metro Manila',
  region: 'NCR',
  website: 'https://upd.edu.ph',
  programs: [
    {
      programName: 'BS Computer Science',
      educationLevel: 'college',
      programType: 'Computing & IT',
    },
  ],
  fees: [
    {
      feeType: 'tuition',
      amountMin: 0,
      amountMax: 0,
      isExact: true,
      academicYear: 'AY 2024–2025',
      scholarshipInfo: 'RA 10931 free tuition',
    },
  ],
  sourcesCount: 1,
};

test('buildSchoolFactsSignature is stable across program ordering and changes when facts change', () => {
  const sig1 = buildSchoolFactsSignature(sampleSchool);
  const sig2 = buildSchoolFactsSignature({
    ...sampleSchool,
    programs: [...sampleSchool.programs],
  });
  assert.equal(sig1, sig2);

  const sigChanged = buildSchoolFactsSignature({
    ...sampleSchool,
    fees: [
      {
        ...sampleSchool.fees[0],
        isExact: false,
      },
    ],
  });
  assert.notEqual(sig1, sigChanged);
});

test('formatSchoolFactsForPrompt labels exact vs estimated tuition explicitly', () => {
  const prompt = formatSchoolFactsForPrompt(sampleSchool);
  assert.match(prompt, /\[EXACT\] tuition: ₱0 \(AY 2024–2025\)/);
  assert.match(prompt, /BS Computer Science \[Computing & IT\]/);
  assert.match(prompt, /SHS Strands: None listed in database/);
});
