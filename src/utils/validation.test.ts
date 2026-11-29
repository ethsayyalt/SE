import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareSchoolsSchema,
  formatZodError,
  loginSchema,
  noteUpsertSchema,
  prosConsRequestSchema,
  registerSchema,
  themeSchema,
} from './validation.ts';

test('registerSchema accepts valid username and matching passwords', () => {
  const parsed = registerSchema.safeParse({
    username: '  juan_delacruz.11 ',
    password: 'StrongPassword123',
    confirmPassword: 'StrongPassword123',
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.username, 'juan_delacruz.11');
  }
});

test('registerSchema rejects invalid username characters', () => {
  const parsed = registerSchema.safeParse({
    username: 'juan@email.com',
    password: 'StrongPassword123',
    confirmPassword: 'StrongPassword123',
  });
  assert.equal(parsed.success, false);
});

test('registerSchema rejects mismatched passwords', () => {
  const parsed = registerSchema.safeParse({
    username: 'maria_shs',
    password: 'StrongPassword123',
    confirmPassword: 'DifferentPassword123',
  });
  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.equal(formatZodError(parsed.error), 'Passwords do not match.');
  }
});

test('registerSchema rejects short passwords', () => {
  const parsed = registerSchema.safeParse({
    username: 'maria_shs',
    password: 'short',
    confirmPassword: 'short',
  });
  assert.equal(parsed.success, false);
});

test('loginSchema trims username and requires password', () => {
  const parsed = loginSchema.safeParse({
    username: '  student_ph ',
    password: 'my-password',
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.username, 'student_ph');
  }
});

test('themeSchema accepts only light or dark', () => {
  assert.equal(themeSchema.safeParse({ theme: 'light' }).success, true);
  assert.equal(themeSchema.safeParse({ theme: 'dark' }).success, true);
  assert.equal(themeSchema.safeParse({ theme: 'sepia' }).success, false);
});

test('noteUpsertSchema trims valid content and rejects blank or oversized notes', () => {
  const valid = noteUpsertSchema.safeParse({
    content: '  Check scholarship deadline in October.  ',
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.content, 'Check scholarship deadline in October.');
  }

  assert.equal(noteUpsertSchema.safeParse({ content: '    ' }).success, false);
  assert.equal(
    noteUpsertSchema.safeParse({ content: 'a'.repeat(5001) }).success,
    false,
  );
});

test('compareSchoolsSchema rejects identical school IDs and accepts two distinct schools', () => {
  assert.equal(
    compareSchoolsSchema.safeParse({ schoolAId: 1, schoolBId: 1 }).success,
    false,
  );
  const valid = compareSchoolsSchema.safeParse({
    schoolAId: '1',
    schoolBId: '2',
    focus: '  BS Computer Science  ',
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.schoolAId, 1);
    assert.equal(valid.data.schoolBId, 2);
    assert.equal(valid.data.focus, 'BS Computer Science');
  }

  assert.equal(prosConsRequestSchema.safeParse({}).success, true);
});


