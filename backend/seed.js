const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

dotenv.config();

const SEED_HUBS = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Bengaluru Tech Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: true,
  },
  {
    name: 'Delhi North Hub',
    city: 'Delhi',
    pincode: '110001',
    isOperational: false,
  },
  {
    name: 'Pune West Hub',
    city: 'Pune',
    pincode: '411001',
    isOperational: true,
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required in .env to run seed script');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  for (const hubData of SEED_HUBS) {
    await Hub.findOneAndUpdate(
      { name: hubData.name },
      { $set: hubData },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`Seeded ${SEED_HUBS.length} hubs (including non-operational hub).`);

  const agentPassword = await bcrypt.hash('agent123', 10);
  await Customer.findOneAndUpdate(
    { email: 'agent@swiftparcel.in' },
    {
      $setOnInsert: {
        name: 'Hub Operations Agent',
        email: 'agent@swiftparcel.in',
        password: agentPassword,
        phone: '9876500001',
        role: 'agent',
      },
    },
    { upsert: true, new: true }
  );

  const customerPassword = await bcrypt.hash('customer123', 10);
  await Customer.findOneAndUpdate(
    { email: 'customer@swiftparcel.in' },
    {
      $setOnInsert: {
        name: 'Aarav Mehta',
        email: 'customer@swiftparcel.in',
        password: customerPassword,
        phone: '9876543210',
        role: 'customer',
      },
    },
    { upsert: true, new: true }
  );

  console.log('Seeded test accounts:');
  console.log('  Agent:    agent@swiftparcel.in / agent123');
  console.log('  Customer: customer@swiftparcel.in / customer123');

  await mongoose.disconnect();
  console.log('Seeding complete.');
}

seed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
