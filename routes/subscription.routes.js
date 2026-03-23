import { Router } from "express";
import authorize from '../middlewares/auth.middleware.js'
import { createSubscription, deleteSubscription, getUserSubscriptions, getSubscriptions, updateSubscription } from "../controllers/subscription.controller.js";
const subscriptionRouter = Router(); // creates Router;

subscriptionRouter.get('/', authorize, getSubscriptions);

subscriptionRouter.get('/:id', (req, res) => {
    res.send({title: 'get user subscription details'});
})

subscriptionRouter.post('/', authorize, createSubscription);

subscriptionRouter.put('/:id', authorize, updateSubscription);

subscriptionRouter.delete('/:id', authorize, deleteSubscription);

subscriptionRouter.get('/user/:id', authorize, getUserSubscriptions);

subscriptionRouter.put('/:id/cancel', (req, res) => {
    res.send({ title: 'CANCEL subscription '});
});

subscriptionRouter.get('/upcoming-renewals', (req, res) => {
    res.send({ title: 'GET upcoming renewals'});
});

export default subscriptionRouter;