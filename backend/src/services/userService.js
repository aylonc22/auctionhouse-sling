import {userQueries} from '../db/index.js';

export async function authUser(data) {
    const username = await userQueries.findUser(data);
    if(username){
        return username;
    }
    const User = { username:data };
    return await userQueries.createUser(User);
}