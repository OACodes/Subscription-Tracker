import aj from '../config/arcjet.js'

const arcjetMiddleware = async (req, res, next) => {
    try{
        // ask arcject to protect request and provide it's decision
        // Deduct 1 token from bucket pre request
        const decision = await aj.protect(req, { requested: 1 });

        if (decision.isDenied()){
            // rate limit protection
            if(decision.reason.isRateLimit()){
                return res.status(429).json({ error: 'Rate limit exceeded' });
            }
            // bot protection
            if(decision.reason.isBot()){
                return res.status(403).json({ error: 'Bot detected' });
            }

            return res.status(403).json({ error: 'Access denied' });
        }
        next();
    }
    catch(error){
        console.log(`Arcject Middleware Error: ${error}`);
        next(error);
    }
}

export default arcjetMiddleware;