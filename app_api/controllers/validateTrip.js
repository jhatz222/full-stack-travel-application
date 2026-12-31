// Normalize user input before handing it to the database.
function validateTrip(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('A trip object is required');
  }

  const result = {};
  const fields = { code: 20, name: 100, resort: 100, description: 2000 };
  for (const [field, limit] of Object.entries(fields)) {
    if (typeof body[field] !== 'string' || !body[field].trim() ||
        body[field].trim().length > limit) {
      throw new Error(`Invalid ${field}`);
    }
    result[field] = body[field].trim();
  }
  if (!/^[A-Za-z0-9-]+$/.test(result.code)) throw new Error('Invalid code');

  if (typeof body.start !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.start)) {
    throw new Error('Invalid start date');
  }
  const date = new Date(body.start + 'T00:00:00Z');
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== body.start) {
    throw new Error('Invalid start date');
  }
  result.start = body.start;

  if (typeof body.length !== 'number' || !Number.isSafeInteger(body.length) || body.length < 1) {
    throw new Error('Length must be a positive whole number');
  }
  if (typeof body.perPerson !== 'number' || !Number.isFinite(body.perPerson) || body.perPerson < 0) {
    throw new Error('Price must be a non-negative number');
  }
  result.length = body.length;
  result.perPerson = body.perPerson;
  return result;
}

module.exports = { validateTrip };
