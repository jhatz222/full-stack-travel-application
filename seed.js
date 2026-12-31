require('dotenv').config();
const mongoose = require('mongoose');
const Trip = require('./app_api/models/tripsModel');
const User = require('./app_api/models/user');
const { validateTrip } = require('./app_api/controllers/validateTrip');
const trips = require('./public/trips.json');

async function seed() {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  if (!email || !password || password.length < 12 || password.length > 256) {
    throw new Error('Set DEMO_ADMIN_EMAIL and a demo password of 12–256 characters');
  }
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/travlr',
                         { serverSelectionTimeoutMS: 5000 });
  try {
    for (const record of trips) {
      const trip = validateTrip(record);
      await Trip.updateOne({ code: trip.code }, { $setOnInsert: trip }, { upsert: true });
    }
    if (!(await User.findOne({ email: email.trim().toLowerCase() }))) {
      const user = new User({ email: email.trim().toLowerCase(), name: 'Demo administrator' });
      user.setPassword(password);
      await user.save();
    }
    console.log('Sample trips and local demo administrator are ready.');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(error => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
