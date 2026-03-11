import Subscription from "../models/subscription.model.js";

export const createSubscription = async (req, res, next) => {
    try{
        const subscription = await Subscription.create({
            ...req.body,
            user: req.user._id, // comes from auth middleware to ensure that unauthorized user can't
        });

        res.status(201).json({ success: true, data: subscription });
    }catch(err){
        next(err);
    }
}