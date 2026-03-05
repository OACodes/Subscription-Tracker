import mongoose from "mongoose";

import { DB_URI, NODE_ENV } from '../config/env.js';

if (!DB_URI){
    throw new Error('Please define the MONGODB_URI environment variable inside .env<development/production>.local');
}

// connect to mongoDB
// want to use an async function
const connectToDatabase =  async () => {
    try {
        await mongoose.connect(DB_URI);
        console.log(`Conneted to database in ${NODE_ENV} mode`);
    } catch(error){
        console.error('Error connecting to database: ', error);
        process.exit(1); // ends process and tells it is a failure
    }
}

export default connectToDatabase;