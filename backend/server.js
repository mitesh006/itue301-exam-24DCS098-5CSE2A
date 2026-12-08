const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

// Register async event listeners once at server startup
require('./listeners/notificationListener');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Global middlewares (exact order: cors -> requestLogger -> express.json)
app.use(cors());
app.use(requestLogger);
app.use(express.json());

// 2. API v1 routes
app.get('/api/v1/health', (req, res) => {
  res.json({
    success: true,
    service: 'SwiftParcel API',
    status: 'ok',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 3. 404 & global error handler (registered last)
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`SwiftParcel backend running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
