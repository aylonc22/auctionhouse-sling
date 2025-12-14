import * as userService from '../services/userService.js';

export async function authUser(req, res){
    try{       
        const {username} = req.body;
        if(!username){
            return res.status(400).json({ message: 'Username is required'});
        }
        const newUser = await userService.authUser(username);
        res.status(201).json(newUser);
    }catch (err) {
        console.error(err);
        const message = err.message || 'Failed to create user';
        res.status(500).json({ message });
    }
};