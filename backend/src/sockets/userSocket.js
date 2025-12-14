import auctionUsers from '../memory/auctionUsers.js';
import onlineUsers from '../memory/onlineUsers.js';
import { emitUsersStatusUpdateRequest, safeEmit } from './emitter.js';
const userSockets = new Map();

export default function initUserEvents(socket){
    socket.on("registerUser", (user) => {   
        socket.userId = user.id;          
        userSockets.set(user.id, socket.id);

        console.log(`User: ${user.id}: is now connected as socket: ${socket.id}`);
        
        if(!onlineUsers.has(user.id)){
            onlineUsers.set(user.id, user.username );
        
            auctionUsers.forEach((users, auctionId)=>{
                if(users.has(user.id)) safeEmit(() => emitUsersStatusUpdateRequest(auctionId), "emitUsersStatusUpdateRequest");
            });
        }
    });
    
    socket.on("disconnect", () => {        
        onlineUsers.delete(socket.userId)
        for(const [userId, socketId] of userSockets.entries()){
            if(socket.id === socketId){
                userSockets.delete(userId);
                console.log(`User: ${userId}: Disconnected`);
                break;
            }
        }
    });
}

export function getUserSocketId(userId) {
    return userSockets.get(userId);
}