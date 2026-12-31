const express = require('express');
const Trip = require('../models/tripsModel');
const { createTripsController } = require('../controllers/trips');
const { login } = require('../controllers/authentication');
const { requireAuth } = require('../config/passport');

const router = express.Router();
const trips = createTripsController(Trip);

router.post('/login', login);
router.route('/trips')
  .get(trips.tripsList)
  .post(requireAuth, trips.tripsAddTrip);
router.route('/trips/:tripCode')
  .get(trips.tripsFindByCode)
  .put(requireAuth, trips.tripsUpdateTrip)
  .delete(requireAuth, trips.tripsDeleteTrip);

module.exports = router;
