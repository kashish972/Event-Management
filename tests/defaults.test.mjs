import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultLandingSections, defaultFormFields, makeSection } from '../src/lib/defaults.ts';

test('default landing sections include required core sections', () => {
  const sections = defaultLandingSections('My Event');
  assert.ok(sections.length >= 8);
  const types = sections.map((s) => s.type);
  for (const t of ['hero', 'about', 'highlights', 'schedule', 'speakers', 'venue', 'faq', 'cta']) {
    assert.ok(types.includes(t), `missing ${t}`);
  }
  assert.equal(new Set(sections.map((s) => s.id)).size, sections.length);
  assert.equal(sections[0].type, 'hero');
  assert.equal(sections[0].data.heading, 'My Event');
});

test('makeSection creates visible section with id', () => {
  const s = makeSection('sponsors');
  assert.equal(s.type, 'sponsors');
  assert.equal(s.visible, true);
  assert.equal(typeof s.id, 'string');
  assert.ok(s.id.length > 0);
});

test('default form fields include name/email/phone', () => {
  const fields = defaultFormFields();
  const types = fields.map((f) => f.type);
  assert.ok(types.includes('email'));
  assert.ok(types.includes('phone'));
  assert.ok(types.includes('short_text'));
  assert.ok(fields.every((f) => typeof f.id === 'string' && f.label));
});
