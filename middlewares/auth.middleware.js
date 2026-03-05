import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import User from '../models/user.model.js';

// someone is trying to make a request get user details --> authorize middle -> verify person -> if valid/has permission -> next -> get access to user details

const authorize = async (req, res, next) => {
    try{
        let token;

        // get the token
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
            token = req.headers.authorization.split('')[1];
        }

        // if we dont get token
        if (!token){
            res.status(401).json({ message: 'Unauthorized'});
        }

        // decode the token
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user){
            res.status(401).json({ message: 'Unauthorized'});
        }

        req.user = user;
        next();
    }
    catch(error){
        res.status(401).json({ message: 'Unauthorized', error: error.message });
    }
}

export default authorize;