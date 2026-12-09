require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error('FATAL: JWT_SECRET environment variable is missing.');
    process.exit(1);
  }
  await connectDB();
  app.listen(PORT, () => {
    console.log(`CampusLoop API server listening on http://localhost:${PORT}`);
  });
}

start();
