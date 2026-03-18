import mongoose from "mongoose"
import User from '../models/user.model.js'
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/env.js";

// What is a req body?
//  - req.body: object containing data from the client (specifically when have POST request)

export const signUp = async(req, res, next) => {
    const session = await mongoose.startSession();
    // startSession is used to create a client session for performing related database operations, primarily for managing transactions across multiple queries

    // Performancing Atomic Operations
    // Atomic Operations: Database operations either all work completion or doesn't
    // This means that when error occurs in operation it will stop midway and cancel the entirely

    session.startTransaction();
    try{
        // Create a new user
        const { name, email, password } = req.body;
        // chcek if a user already exists
        // console.log(email);
        // console.log(name);
        // console.log(password);
        // console.log(JWT_SECRET, JWT_EXPIRES_IN);
        const existingUser =  await User.findOne({ email });

        if (existingUser){
            const error = new Error('User already exists');
            error.statusCode = 409;
            throw error;
        }

        // If doesn't exists: Hash Password
        // Hash Password?: Means securing the password (NEVER PUT PLAIN TEXT PASSWORD into Database)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUsers = await User.create([{ name, email, password: hashedPassword }], { session });

        // attach json web token to the newly created user with certain id
        // fix id convention from userId
        const token = jwt.sign({ userId: newUsers[0]._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        await session.commitTransaction();
        session.endSession();

        // give the res json and status
        res.status(201).json({
            success: true,
            message: 'User created sucessfully',
            data: {
                token,
                user: newUsers[0],
            }
        })
    }
    catch(error){
        // This means that when error occurs in operation it will abort the transaction
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const signIn = async(req, res, next) => {

    try {
        const { email, password } = req.body;

        // Validate email and password entry
        const user = await User.findOne({ email });

        if(!user){
            const error = new Error('User not found!');
            error.statusCode = 404;
            throw error;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid){
            const error = new Error('Invalid Password');
            error.statusCode = 401;
            throw error;
        }

        // If Valid: get new token
        const token = jwt.sign({ userId: user._id }, JWT_SECRET,  { expiresIn: JWT_EXPIRES_IN });

        // don't have a sessionTransaction or destructing the first element of new User as we aren't
        // creating any user on validating if the login credientials are correct

        res.status(200).json({
            success: true,
            message: 'User signed in successfully!',
            data: {
                token,
                user,
            }
        });
    }
    catch(error){
        next(error);
    }
}

export const signOut = async(req, res, next) => {
    // Implement sign out logic here
}