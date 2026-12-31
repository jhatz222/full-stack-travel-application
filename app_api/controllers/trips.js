const { validateTrip } = require('./validateTrip');

// Dependency injection keeps controller tests independent of MongoDB.
function createTripsController(Trip) {
  const fail = (res, error) => {
    if (error.code === 11000) return res.status(409).json({ message: 'Trip code already exists' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: 'Invalid trip' });
    return res.status(500).json({ message: 'Unable to process trip request' });
  };

  async function tripsList(req, res) {
    try {
      return res.json(await Trip.find({}));
    } catch (error) {
      return fail(res, error);
    }
  }
  async function tripsFindByCode(req, res) {
    try {
      const trip = await Trip.findOne({ code: req.params.tripCode });
      if (!trip) return res.status(404).json({ message: 'Trip not found' });
      return res.json(trip);
    } catch (error) {
      return fail(res, error);
    }
  }
  async function tripsAddTrip(req, res) {
    let trip;
    try {
      trip = validateTrip(req.body);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
    try {
      return res.status(201).json(await Trip.create(trip));
    } catch (error) {
      return fail(res, error);
    }
  }
  async function tripsUpdateTrip(req, res) {
    let trip;
    try {
      trip = validateTrip(req.body);
      if (trip.code !== req.params.tripCode) throw new Error('Trip code cannot be changed');
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
    try {
      const { code, ...fields } = trip;
      const updated = await Trip.findOneAndUpdate({ code }, { $set: fields },
                                                  { new: true, runValidators: true });
      if (!updated) return res.status(404).json({ message: 'Trip not found' });
      return res.json(updated);
    } catch (error) {
      return fail(res, error);
    }
  }
  async function tripsDeleteTrip(req, res) {
    try {
      const trip = await Trip.findOneAndDelete({ code: req.params.tripCode });
      if (!trip) return res.status(404).json({ message: 'Trip not found' });
      return res.status(204).end();
    } catch (error) {
      return fail(res, error);
    }
  }

  return { tripsList, tripsFindByCode, tripsAddTrip, tripsUpdateTrip, tripsDeleteTrip };
}

module.exports = { createTripsController };
