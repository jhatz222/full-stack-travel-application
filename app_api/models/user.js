const mongoose = require('mongoose');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  name: { type: String, required: true },
  hash: { type: String, required: true },
  salt: { type: String, required: true }
});

userSchema.methods.setPassword = function (password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  this.hash = crypto.scryptSync(password, this.salt, 64).toString('hex');
};

userSchema.methods.validPassword = function (password) {
  const candidate = crypto.scryptSync(password, this.salt, 64);
  const stored = Buffer.from(this.hash, 'hex');
  return stored.length === candidate.length && crypto.timingSafeEqual(stored, candidate);
};

userSchema.methods.generateJwt = function () {
  return jwt.sign({ sub: this.id, email: this.email, name: this.name },
                  process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1h' });
};

module.exports = mongoose.model('User', userSchema, 'users');
