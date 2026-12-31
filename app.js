require('dotenv').config();
const express = require('express');
const path = require('node:path');
const mongoose = require('mongoose');
const cors = require('cors');

function createApp() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a random value of at least 32 characters');
  }
  const { passport } = require('./app_api/config/passport');
  const Trip = require('./app_api/models/tripsModel');
  const appApiRoutes = require('./app_api/routes');
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use(cors({ origin: process.env.ADMIN_ORIGIN || 'http://localhost:4200' }));
  app.use(passport.initialize());
  app.set('views', path.join(__dirname, 'app_server', 'views'));
  app.set('view engine', 'hbs');
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/', (req, res) => res.render('index', { title: 'Travlr Getaways' }));
  app.get('/about', (req, res) => res.render('about', { title: 'About Travlr' }));
  app.get('/travel', async (req, res, next) => {
    try {
      const trips = await Trip.find({}).lean();
      res.render('travel', { title: 'Travel packages', trips });
    } catch (error) {
      next(error);
    }
  });

  app.use('/api', appApiRoutes);
  app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found' }));
  app.use((req, res) => res.status(404).render('error', { title: 'Page not found' }));
  app.use((err, req, res, next) => {
    const status = err.status === 400 ? 400 : 500;
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(status).json({ message: status === 400 ? 'Invalid request' : 'Server error' });
    }
    return res.status(status).render('error', { title: 'Unable to load page' });
  });
  return app;
}

async function start() {
  const app = createApp();
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/travlr',
                         { serverSelectionTimeoutMS: 5000 });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log(`Travlr: http://127.0.0.1:${port}`));
}

module.exports = { createApp, start };
