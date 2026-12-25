import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { findPhone } from '../src/shared/phone'
import { redact } from '../src/shared/assistant'

test('years, dates and budgets are not phone numbers', () => {
  for (const s of [
    '2024-2025-2026',
    'Seasons (2024) (2025) (2026)',
    '2024-25 2025-26 2026-27',
    '1.250.000 - 1.500.000 TL',
    '1.250.000-1.500.000 TL',
    '1.250.000 - 1.500.000',
    '1.250.000.000 TL',
    '₺1 250 000 - 1 500 000',
    '1250000 - 1500000 USD',
    '1,250,000 - 1,500,000',
    '2026-12-24 2027-01-05',
    '24.12.2026 - 05.01.2027',
    '2026-12-24\n2027-01-05',
  ]) {
    assert.equal(findPhone(s), undefined, s)
    assert.equal(redact(s), s)
  }
})
test('phone numbers are still caught, and doubt counts as a phone number', () => {
  for (const s of [
    '0532 123 45 67',
    '05321234567',
    '532 123 4567 TL',
    '5321234567 TL',
    '0532.123.45.67',
    '0 (532) 123 45 67',
    '+90 532 123 45 67',
    '+905321234567',
    '+90 (212) 555-01-23',
    '(248) 555-0142 ext',
    '248.555.0142',
    '532.123-456.789',
    '212.555.123 4567',
    '2026 0532 123 45 67',
    '2024 532 1234567',
    'try 34 612 345 678',
    '34 612 345 678 try after 5pm',
    '34 612 345 678 TRY',
  ]) {
    assert.ok(findPhone('Call ' + s + ' today'), s)
    assert.doesNotMatch(redact('Call ' + s + ' today'), /\d{3}/, s)
  }
  assert.equal(redact('Call 0532 123 45 67, on 2026-12-24.'), 'Call [phone removed], on 2026-12-24.')
})
