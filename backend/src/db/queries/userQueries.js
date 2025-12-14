import User from '../models/User.js';

export async function findUser(username){
    return User.findOne({username});
}

export async function createUser(username){
    return User.create(username);
}