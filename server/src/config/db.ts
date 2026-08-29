import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

enum MongoState {
  disconnected = 'disconnected',
  connected = 'connected',
  connecting = 'connecting',
  disconnecting = 'disconnecting',
}

let memoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) return;

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dreamhouse';

    if (!process.env.MONGODB_URI) {
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log('MongoDB connected using in-memory server');
      return;
    }

    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected');
    });

    mongoose.connection.on('error', (error) => {
      console.error('MongoDB connection error:', error);
    });

    await mongoose.connect(mongoUri);
    console.log('MongoDB connection state:', Number(mongoose.connection.readyState) === 1 ? MongoState.connected : MongoState.disconnected);
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
};
