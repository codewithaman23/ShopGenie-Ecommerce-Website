import mongoose from "mongoose";

/**
 * Connects the Express server to MongoDB using Mongoose.
 * It reads the database URI from the .env configuration file.
 */
const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shopgenie";

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Force IPv4 to prevent DNS/IPv6 hangs on Windows with MongoDB Atlas
    });

    console.log(`✅ [MongoDB Connected] Host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ [MongoDB Connection Failed] ${error.message}`);
    console.log(
      "💡 Fix: Go to MongoDB Atlas -> Network Access -> Add IP Address -> 'Allow Access from Anywhere' (0.0.0.0/0), and ensure your cluster is not paused."
    );
  }
};

export default connectDB;
