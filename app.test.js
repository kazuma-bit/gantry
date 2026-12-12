const test = require('node:test');
const assert = require('node:assert/strict');

const { PRODUCTS } = require('./data.js');
const {
  calcConfigPrice,
  buildCartLine,
  clampCartEntries,
  calculateTotals,
  getUsers,
  registerUser,
  authenticateUser,
  getSession,
  normalizeFieldValue,
  validateCardExpiry,
  getAuthValidationRules
} = require('./app.js');

test('calcConfigPrice adds RAM and SSD upgrade costs with no extra charge for Windows', () => {
  const t480 = PRODUCTS.find(p => p.id === 't480');
  assert.equal(calcConfigPrice(t480, { ram: 16, ssd: 512, os: 'Linux' }), 249);
  assert.equal(calcConfigPrice(t480, { ram: 16, ssd: 512, os: 'Windows' }), 249);
  assert.equal(calcConfigPrice(t480, { ram: 32, ssd: 1024, os: 'Windows' }), 249 + 55 + 60);
});

test('calculateTotals handles empty cart, $300 free-shipping threshold, and 8% tax rounding', () => {
  assert.deepEqual(calculateTotals([]), { subtotal: 0, shipping: 0, tax: 0, total: 0 });

  const under = calculateTotals([{ price: 299, qty: 1 }]);
  assert.deepEqual(under, { subtotal: 299, shipping: 15, tax: 23.92, total: 337.92 });

  const atMin = calculateTotals([{ price: 300, qty: 1 }]);
  assert.deepEqual(atMin, { subtotal: 300, shipping: 0, tax: 24, total: 324 });
});

test('clampCartEntries enforces shared stock across different laptop configs and rejects invalid items', () => {
  // e840 has stock 3 in data.js
  const lines = clampCartEntries([
    { key: 'e840|16|512|Linux', qty: 2 },
    { key: 'e840|32|1024|Windows', qty: 5 },
    { key: 'e840|16|512|Linux', qty: 1 }, // duplicate key ignored
    { key: 'e840|99|512|Linux', qty: 1 }, // invalid RAM option ignored
    { key: 'nv5', qty: 2 } // non-laptop upgrade valid
  ]);

  assert.equal(lines.length, 3);
  assert.equal(lines[0].qty, 2);
  assert.equal(lines[1].qty, 1); // clamped to remaining 1 of 3
  assert.equal(lines[2].product.id, 'nv5');
  assert.equal(lines[2].qty, 2);
});

test('buildCartLine accepts non-laptop upgrades and rejects non-positive quantities', () => {
  const line = buildCartLine('nv5', 2);
  assert.equal(line.price, 49);
  assert.equal(line.qty, 2);
  assert.equal(buildCartLine('nv5', 0), null);
  assert.equal(buildCartLine('missing-id', 1), null);
});

test('validateCardExpiry rejects malformed and expired dates, accepts current and future months', () => {
  const dec2026 = new Date(2026, 11, 8);
  assert.notEqual(validateCardExpiry('13/28', dec2026), '');
  assert.notEqual(validateCardExpiry('01/20', dec2026), '');
  assert.notEqual(validateCardExpiry('11/26', dec2026), '');
  assert.equal(validateCardExpiry('12/26', dec2026), '');
  assert.equal(validateCardExpiry('01/27', dec2026), '');
});

test('password normalization preserves spaces and catches confirm mismatch', () => {
  assert.equal(normalizeFieldValue('text', '  ada@example.com  '), 'ada@example.com');
  assert.equal(normalizeFieldValue('password', 'pass123 '), 'pass123 ');

  const rules = getAuthValidationRules(false);
  const fakeForm = { elements: { password: { value: 'pass123 ' } } };
  assert.notEqual(rules.confirm('pass123', fakeForm), '');
  assert.equal(rules.confirm('pass123 ', fakeForm), '');
  assert.notEqual(rules.password('abcdef'), '');
  assert.equal(rules.password('abcde1'), '');
});

function createMemoryStorage(shouldFailWrites = false) {
  const store = new Map();
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => {
      if (shouldFailWrites) throw new Error('QuotaExceededError');
      store.set(key, String(val));
    },
    removeItem: key => store.delete(key)
  };
}

test('account registration, sign-in, malformed storage, and blocked storage behave safely', () => {
  const prevStorage = globalThis.localStorage;
  try {
    globalThis.localStorage = createMemoryStorage();

    // Demo account works case-insensitively
    assert.equal(authenticateUser('DEMO@gantry.store', 'gantry123').ok, true);
    assert.equal(getSession().email, 'demo@gantry.store');

    // Register new account and block duplicate emails
    const reg = registerUser({ name: 'Ada Lovelace', email: 'Ada@Example.com', password: 'secret1' });
    assert.equal(reg.ok, true);
    assert.equal(getSession().name, 'Ada Lovelace');
    assert.equal(registerUser({ name: 'Other', email: 'ada@example.com', password: 'secret2' }).ok, false);
    assert.equal(authenticateUser('ada@example.com', 'secret1').ok, true);
    assert.equal(authenticateUser('ada@example.com', 'wrong1').ok, false);

    // Corrupted localStorage entries do not crash readers
    globalThis.localStorage.setItem('gantry-users', JSON.stringify([null, { name: 'Broken' }, { email: 123 }]));
    globalThis.localStorage.setItem('gantry-session', JSON.stringify({ email: 'only@email.test' }));
    assert.equal(getUsers()[0].email, 'demo@gantry.store');
    assert.equal(getSession(), null);

    // Blocked storage surfaces errors instead of faking sign-in
    globalThis.localStorage = createMemoryStorage(true);
    assert.equal(registerUser({ name: 'Grace', email: 'grace@example.com', password: 'secret1' }).ok, false);
    assert.equal(authenticateUser('demo@gantry.store', 'gantry123').ok, false);
  } finally {
    globalThis.localStorage = prevStorage;
  }
});
