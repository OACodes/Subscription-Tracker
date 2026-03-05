
// err: information that happens before the request (req)
// next: information that happens after

// this middleware intercepts the error and finds out more information about that error
const errorMiddleware = (err, req, res, next) => {
    try{
        let error  = { ...err };

        error.message = err.message;

        console.error(err);

        // common errors
        // Mongoose bad ObjectId
        if (err.name === 'CastError'){
            const message = 'Resource not found';
            error = new Error(message);
            error.statusCode = 404;
        }

        // Mongoose duplicate key (trying to creat esomething with same key)
        if (err.code === 11000){
            const message = 'Duplicate field value entered';
            error = new Error(message);
            error.statusCode = 400;
        }

        // Mongoose validation errors
        if (err.name === 'ValidationError'){
            // found message by maping over the error message for each value
            const message = Object.values(err.errors).map(val => val.message);
            error = new Error(message);
            error.statusCode = 400;
        }

        res.status(error.statusCode || 500).json({ success: false, error: error.message || 'Server Error' });
    }
    catch (error){
        next(error);
    }
};

export default errorMiddleware;

// >E.g. create a subscription -> middleware (check for renewal date) -> middleware (check for errors) -> next -> controller
