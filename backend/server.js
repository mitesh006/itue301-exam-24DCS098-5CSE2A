const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({
    success: true,
    service: 'SwiftParcel API',
    status: 'ok',
  });
});

async function startServer() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.error('MongoDB connection error:', err.message);
      process.exit(1);
    }
  } else {
    console.warn('MONGO_URI not set — starting server without database connection');
  }

  app.listen(PORT, () => {
    console.log(`SwiftParcel backend running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
