const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateTrip } = require('../app_api/controllers/validateTrip');
const { createTripsController } = require('../app_api/controllers/trips');
const demo = require('../public/trips.json')[0];

function response() {
  return {
    code: 200, body: undefined,
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; }
  };
}

test('normalizes a valid trip and ignores unexpected fields', () => {
  assert.deepEqual(validateTrip({ ...demo, code: ' GALE ', admin: true }), demo);
});

test('rejects invalid data and impossible dates', () => {
  for (const patch of [{ name: '' }, { length: 0 }, { length: 1.5 },
    { perPerson: -1 }, { perPerson: '200' }, { start: '2027-02-30' }, { code: 'bad/code' }]) {
    assert.throws(() => validateTrip({ ...demo, ...patch }));
  }
});

test('accepts a free trip and leap-day date', () => {
  assert.equal(validateTrip({ ...demo, perPerson: 0, start: '2028-02-29' }).perPerson, 0);
});

test('list returns records', async () => {
  const c = createTripsController({ find: async () => [demo] });
  const res = response();
  await c.tripsList({}, res);
  assert.deepEqual(res.body, [demo]);
});

test('lookup missing trip returns 404', async () => {
  const c = createTripsController({ findOne: async () => null });
  const res = response();
  await c.tripsFindByCode({ params: { tripCode: 'UNKNOWN' } }, res);
  assert.equal(res.code, 404);
});

test('create returns 201', async () => {
  const c = createTripsController({ create: async value => value });
  const res = response();
  await c.tripsAddTrip({ body: demo }, res);
  assert.equal(res.code, 201);
  assert.deepEqual(res.body, demo);
});

test('invalid creation returns 400 without writing', async () => {
  const c = createTripsController({ create: async () => assert.fail('unexpected write') });
  const res = response();
  await c.tripsAddTrip({ body: { ...demo, length: -2 } }, res);
  assert.equal(res.code, 400);
});

test('duplicate creation returns 409', async () => {
  const c = createTripsController({ create: async () => { throw { code: 11000 }; } });
  const res = response();
  await c.tripsAddTrip({ body: demo }, res);
  assert.equal(res.code, 409);
});

test('updates by trip code using validated fields', async () => {
  const modified = { ...demo, perPerson: 300 };
  const c = createTripsController({ findOneAndUpdate: async (query, patch, options) => {
    assert.deepEqual(query, { code: demo.code });
    assert.equal(patch.$set.perPerson, 300);
    assert.equal(options.runValidators, true);
    return modified;
  } });
  const res = response();
  await c.tripsUpdateTrip({ params: { tripCode: demo.code }, body: modified }, res);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, modified);
});

test('rejects changed trip code', async () => {
  const c = createTripsController({});
  const res = response();
  await c.tripsUpdateTrip({ params: { tripCode: demo.code }, body: { ...demo, code: 'OTHER' } }, res);
  assert.equal(res.code, 400);
});

test('delete returns 204 or 404', async () => {
  for (const [result, status] of [[demo, 204], [null, 404]]) {
    const c = createTripsController({ findOneAndDelete: async () => result });
    const res = response();
    await c.tripsDeleteTrip({ params: { tripCode: demo.code } }, res);
    assert.equal(res.code, status);
  }
});

test('database errors return a generic 500', async () => {
  const c = createTripsController({ find: async () => { throw new Error('internal'); } });
  const res = response();
  await c.tripsList({}, res);
  assert.equal(res.code, 500);
  assert.equal(res.body.message, 'Unable to process trip request');
});
