// backend/src/config/db.js
import mongoose from "mongoose";

const connectDB = async (mongoUri) => {
  const uri = mongoUri || process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not defined. Add it to your .env file.");
  }

  try {
    // Mongoose options -- mongoose v7+ no longer needs useNewUrlParser/useUnifiedTopology but harmless
    await mongoose.connect(uri, {
      // these options are safe; mongoose v7 ignores them if deprecated
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected:", mongoose.connection.host);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    throw err;
  }
};

export default connectDB;
