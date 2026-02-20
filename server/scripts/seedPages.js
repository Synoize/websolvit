import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import mongoose from 'mongoose';
import { seedPages } from '../src/config/seedPages.js';
import User from '../src/models/User.js';

const runSeeder = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Database connected');
    
    // Find admin user
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error('No admin user found. Please register an admin first.');
      process.exit(1);
    }
    
    console.log(`Found admin user: ${adminUser.email}`);
    
    // Run seeder
    await seedPages(adminUser._id);
    
    console.log('Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

runSeeder();
