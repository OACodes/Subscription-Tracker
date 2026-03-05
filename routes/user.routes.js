import { Router } from "express";
import  authorize from "../middlewares/auth.middleware.js";
import { getUsers, getUser } from "../controllers/user.controller.js";
import errorMiddleware from "../middlewares/error.middleware.js";

const userRouter = Router();

userRouter.get('/', getUsers);

// dyamic paramter: allows to route to a custom id/user
userRouter.get('/:id', authorize, errorMiddleware, getUser);

// Can have mutiple routes with same endpoints (need to be using different http methods)
userRouter.post('/', (req, res) => {
    res.send({ title: "Create new user" });
})

userRouter.put('/:id', (req, res) => {
    res.send({ title: "Update user" });
})

userRouter.delete('/id', (req, res) => {
    res.send({ title: "Delete user" });
})

export default userRouter;

// Note: URIs shouldn't indicate any CRUD operations
//      - Avoid verb-noun combinations: hypernated, snake_case, camelCase
// E.g. Wrong Case: http://api.example.com/v1/store/CreateItems/{temp-id}
// E.g. Right Case: http://api.example.com/v1/store/items/{temp-id}
//      - Use plurals when possible (except for singleton resources)
// E.g. Wrong Case: http://api.example.com/v1/store/item/{temp-id}
// E.g. Right Case: http://api.example.com/v1/store/items/{temp-id}
//      - use hypens to connect words (not underscore)