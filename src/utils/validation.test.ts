import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFileSize,
  sanitizeFilename,
  validateLoginForm,
  validatePdfFile,
  validateRegisterForm,
} from './validation';

test('validatePdfFile accepts valid PDF and rejects non-PDF or empty files', () => {
  assert.equal(
    validatePdfFile({ name: 'paper.pdf', type: 'application/pdf', size: 1024 }).valid,
    true
  );
  assert.equal(
    validatePdfFile({ name: 'notes.docx', type: 'application/msword', size: 1024 }).valid,
    false
  );
  assert.equal(
    validatePdfFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }).valid,
    false
  );
  assert.equal(
    validatePdfFile({ name: 'huge.pdf', type: 'application/pdf', size: 30 * 1024 * 1024 }).valid,
    false
  );
});

test('validateLoginForm catches invalid email and short passwords', () => {
  const bad = validateLoginForm('not-an-email', '123');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.password);

  const ok = validateLoginForm('researcher@university.edu', 'secret123');
  assert.equal(ok.valid, true);
});

test('validateRegisterForm enforces matching passwords and institution', () => {
  const mismatch = validateRegisterForm({
    name: 'Dr. Ada',
    email: 'ada@mit.edu',
    password: 'password123',
    confirmPassword: 'password999',
    institution: 'MIT',
  });
  assert.equal(mismatch.valid, false);
  assert.ok(mismatch.errors.confirmPassword);

  const ok = validateRegisterForm({
    name: 'Dr. Ada',
    email: 'ada@mit.edu',
    password: 'password123',
    confirmPassword: 'password123',
    institution: 'MIT',
  });
  assert.equal(ok.valid, true);
});

test('formatFileSize and sanitizeFilename behave predictably', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(sanitizeFilename('Attention Is All You Need!'), 'Attention_Is_All_You_Need');
});
