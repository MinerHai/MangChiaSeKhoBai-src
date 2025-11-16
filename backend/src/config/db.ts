import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.CONNECT_DATABASE_URL;

  if (!uri) {
    console.error("❌ Missing CONNECT_DATABASE_URL in environment variables");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      // recommended production config
      autoIndex: false,
      serverSelectionTimeoutMS: 10000, // 10s timeout
    });

    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);

    // Thoát process để Render restart đúng cách
    process.exit(1);
  }
};

export default connectDB;
