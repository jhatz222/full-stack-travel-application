const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, immutable: true },
  name: { type: String, required: true, trim: true },
  length: { type: Number, required: true, min: 1 },
  start: { type: String, required: true },
  resort: { type: String, required: true, trim: true },
  perPerson: { type: Number, required: true, min: 0 },
  description: { type: String, required: true, trim: true }
});

module.exports = mongoose.model('Trip', tripSchema, 'trips');
