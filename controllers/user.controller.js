import mongoose from "mongoose";
import User from '../models/user.model.js';
export const getUsers = async (req, res, next) => {
    try{
        // fetch users
        const users = await User.find();

        res.status(200).json({ success: true, data: users });
    }
    catch(error){
        next(error);
    }
}
    
export const getUser = async (req, res, next) => {
    try{
        // fetch users
        // as it is used in a GET request based on specific ID, We can
        // extract the id from the req paramters
        const user = await User.findById(req.params.id).select('-password');

        // check if user doesn't exist
        if (!user){
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({ success: true, data: user });
    }
    catch(error){
        next(error);
    }
}