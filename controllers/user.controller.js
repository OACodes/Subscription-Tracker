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


export const updateUser = async (req, res, next) => {
    try{
        let user = await User.findById(req.params.id);

        if (!user){
            const error = new Error('User does not exist');
            error.statusCode(404);
            throw error;
        }

        // Note: already authorize that user is logged in
        // Want to check that user is trying to update its own data only
        // Compare id in the user found in database to the one in request
        if (user._id.toString() !== req.user._id.toString()){
            const error = new Error('User is not allowed access this user data information');
            error.statusCode(403);
            throw error;
        }

        user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

        res.status(200).json({ success: true, data: user });
    }
    catch(error){
        next(error);
    }
}