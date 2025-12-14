import auctionUsers from '../memory/auctionUsers.js';
import onlineUsers from '../memory/onlineUsers.js';
import { emitUsersStatusUpdateRequest, emitUserStatusToAuction, safeEmit } from './emitter.js';

export default function initAuctionEvents(socket){

    socket.on("joinAuction", ({auctionId, user }) => {      
        socket.userId = user.id;
        socket.join(`auction:${auctionId}`);

        console.log(`${socket.id}: Joined auction romm: ${auctionId}`);

        if(!auctionUsers.has(auctionId)){
            auctionUsers.set(auctionId,new Map());
        }

        auctionUsers.get(auctionId).set(user.id, user.username);

        safeEmit(() => emitUsersStatusUpdateRequest(auctionId), "emitUsersStatusUpdateRequest");
    });

    socket.on('usersStatus',(auctionId) => {
        if(!auctionUsers.has(auctionId)) safeEmit(emitUserStatusToAuction(auctionId,[]), "emitUserStatusToAuction")                 
        
        const usersInAuction = auctionUsers.get(auctionId);
        const usersInAuctionStatus = [...usersInAuction.entries()].map(([userId, username]) => ({
                userId,
                username,
                status: onlineUsers.has(userId) ? "online" : "offline"
        }));
        
        console.log(`Updating status for auction: ${auctionId}`);

        safeEmit(() => emitUserStatusToAuction(auctionId, usersInAuctionStatus), "emitUserStatusToAuction"); 
    });


    socket.on("leaveAuction", (auctionId) => {
        socket.leave(`auction:${auctionId}`);
        console.log(`${socket.id}: Left auction romm: ${auctionId}`);
    });
    
    socket.on("disconnect", () => {
        const userId = socket.userId;
        if(!userId) return;
        
        console.log(`Client disconnected ${userId}`);        
        auctionUsers.forEach((users, auctionId) => {
            if(users.has(userId))safeEmit(() => emitUsersStatusUpdateRequest(auctionId, userId), "emitUsersStatusUpdateRequest");
        });
    });
}