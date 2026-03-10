import express from 'express';
import cookieParser from 'cookie-parser';
import { PORT } from './config/env.js';

import  userRouter  from './routes/user.routes.js';
import  authRouter  from './routes/auth.routes.js';
import  subscriptionRouter from './routes/subscription.routes.js';
import connectToDatabase from './database/mongodb.js'
import errorMiddleware from './middlewares/error.middleware.js';
import arcjetMiddleware from './middlewares/arcjet.middleware.js';


const app = express(); // creating express app()

// express has built in middlewares

// handles json data sent in requests and API Calls
app.use(express.json());
// helps process form data from html forms in simple format
app.use(express.urlencoded({ extended: false }));

// reads cookies from incoming requests
app.use(cookieParser());

// Rate Limiting Middleware (arcjet)
app.use(arcjetMiddleware);


// .use(): to say which routes you want to use and typically done with some middleware
app.use('/api/v1/auth', authRouter);
// you can get to authenication only if you are first at /api/v1/auth
app.use('/api/v1/users', userRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);

app.use(errorMiddleware);

// example route:
// app.HTTPmethod('route', request and response callback func.)
app.get('/', (req, res) => {
    res.send('Welcome to Subscription tracker API!');
});

app.listen(PORT, async () => {
    console.log(`Subscription API tracker running on http//:localhost:${PORT}`);

    await connectToDatabase();
});

export default app;