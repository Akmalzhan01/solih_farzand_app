import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string);
    console.log(`MongoDB ulandi: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB ulanish xatosi:', error);
    process.exit(1);
  }
};

export default connectDB;
