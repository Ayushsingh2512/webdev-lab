/* eslint-disable @typescript-eslint/no-require-imports */
const mongoose = require("mongoose");

let memoryServer = null;
let connectionPromise = null;

/**
 * Connects to MongoDB using process.env.MONGODB_URI when provided,
 * or falls back to an in-memory MongoDB instance via mongodb-memory-server.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    let uri = process.env.MONGODB_URI;

    if (!uri) {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log("[db] Started mongodb-memory-server");
    }

    await mongoose.connect(uri);
    console.log("[db] Connected to MongoDB");
    return mongoose.connection;
  })();

  try {
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    throw err;
  }
}

/**
 * Gracefully closes Mongoose and stops any in-memory MongoDB server.
 */
async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionPromise = null;
}

/**
 * Returns a human-readable connection status for health checks.
 */
function getDbStatus() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
}

module.exports = {
  connectDB,
  disconnectDB,
  getDbStatus,
};
