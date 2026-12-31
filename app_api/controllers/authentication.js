const { passport } = require('../config/passport');

function login(req, res, next) {
  if (typeof req.body?.email !== 'string' || typeof req.body?.password !== 'string' ||
      !req.body.email.trim() || !req.body.password || req.body.password.length > 256) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  return passport.authenticate('local', { session: false }, (error, user) => {
    if (error) return next(error);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    return res.json({ token: user.generateJwt() });
  })(req, res, next);
}

module.exports = { login };
