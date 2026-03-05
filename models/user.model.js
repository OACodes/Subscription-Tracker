import mongoose from "mongoose";

// usually have model + schema for each route file
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Username is required'],
        trim: true,
        minLength: 2,
        maxLength: 50,
    },

    email: {
        type: String,
        required: [true, "User Email is required"],
        unique: true,
        trim: true,
        lowercase: true,
        // string followed by @ sign, followed by sign and then '.' and then string
        match: [/\S+@\S+\.\S+/, 'Please fill in a valid email address'],
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minLength: 6,
    }
}, { timestamps: true });

// Creating new mode off the schema
const User = mongoose.model('User', userSchema);

export default User;

// Example user: (can be created using User.create{ ... })
// { name: 'John Doe', email: 'johnny@email.com', password: 'pass123' }