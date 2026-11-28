const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

mongoose.set('strictQuery', true);

let ready = false;
let stopping = false;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Create every collection and index the app needs. Safe to run on every start:
 * works on an empty / nonexistent database and is a no-op when things exist.
 */
async function initializeDatabase() {
  for (const model of [Student, Course, Enrollment]) {
    try {
      await model.createCollection();
    } catch (err) {
      if (err.code !== 48) throw err; // 48 = NamespaceExists
    }
    await model.syncIndexes();
  }
}

/** Connect to MongoDB, retrying until it is available, then initialize collections/indexes. */
async function connectDatabase(uri, { retryDelayMs = 5000 } = {}) {
  mongoose.connection.on('disconnected', () => {
    if (ready && !stopping) console.warn('MongoDB disconnected. Waiting for it to come back...');
  });
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected.'));

  while (!stopping) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initializeDatabase();
      ready = true;
      const { host, port, name } = mongoose.connection;
      console.log(`Connected to MongoDB at ${host}:${port}/${name} (collections and indexes ready).`);
      return;
    } catch (err) {
      console.error(`Could not connect to MongoDB (${err.message}). Retrying in ${retryDelayMs / 1000}s...`);
      await mongoose.disconnect().catch(() => {});
      await sleep(retryDelayMs);
    }
  }
}

function isDatabaseReady() {
  return ready && mongoose.connection.readyState === 1;
}

async function disconnectDatabase() {
  stopping = true;
  await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase, isDatabaseReady };
