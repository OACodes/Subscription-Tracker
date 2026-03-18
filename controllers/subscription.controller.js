import { Error } from "mongoose";
import Subscription from "../models/subscription.model.js";

export const createSubscription = async (req, res, next) => {
    try{
        const subscription = await Subscription.create({
            ...req.body,
            user: req.user._id, // comes from auth middleware to ensure that unauthorized user can't
        });
        console.log(req.user);


        res.status(201).json({ success: true, data: subscription });
    }catch(error){
        next(error);
    }
}

export const getUserSubscriptions = async (req, res, next) => {
    try{
        // checks if user is the same as the one in the token
        if (req.user.id !== req.params.id){
            const error = new Error('You are not the owner of this account');
            error.statusCode(401);
            throw error;
        }
        const subscriptions = await Subscription.find({ user: req.params.id });

        res.status(200).json({ success: true, data: subscriptions });
    }
    catch(error){
        next(error);
    }
}

export const deleteSubscription = async (req, res, next) => {
    try{
        const subscription = await Subscription.findById(req.params.id);
        if (!subscription){
            const error = new Error('Subscription not found');
            error.statusCode(404);
            throw error;
        }

        // ownership check to make sure that htey are allowed to delete this subscription
        // Done by checking if the user_id for that subscription is the same as the one in the requqest
        if (subscription.user.toString() !== req.user._id.toString()){
            const error = new Error('You are not authorized to delete this subscription');
            error.statusCode(404);
            throw error;
        }
        
        await Subscription.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Subscription deleted' });
    }
    catch(error){
        next(error);
    }
}