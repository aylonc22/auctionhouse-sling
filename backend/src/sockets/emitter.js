import { getUserSocketId } from "./userSocket.js";

let io = null;
const ERROR_MESSAGE = "Emitter not initialized with io";

export function initEmmitters(ioInstance){
    console.log("Initializing emmiters");
    io = ioInstance;
}

export function emitNewBid(auctionId, updatedAuction){
    if(!io) throw new Error(ERROR_MESSAGE);
    console.log(`Emitting newBid to auction:${auctionId}`);
    io.to(`auction:${auctionId}`).emit('newBid',updatedAuction);
    io.emit('updateAuction',updatedAuction);   
}

export function emitNewAuction(newAuction){
    if(!io) throw new Error(ERROR_MESSAGE);
    io.emit('newAuction', newAuction );
}

export function emitFinishedAuctions(updatedAuctions){
    if(!io) throw new Error(ERROR_MESSAGE);
    io.emit("updateFinishedAuctions", updatedAuctions);
    updatedAuctions.forEach(auction=>{
        io.to(`auction:${auction._id.toString()}`).emit("updateAuctionRoom", auction);
    });
}

export function notifyUser(type,message, userId){
    if(!io) throw new Error(ERROR_MESSAGE);
    const socketId = getUserSocketId(userId.toString());
    if(!socketId) return;
    console.log(`notifing user:${userId} about ${type}`);
    io.to(socketId).emit("notify",{type, message});
}

export function notifyAllSubscribes(type,message,auctionId){
    if(!io) throw new Error(ERROR_MESSAGE)
    console.log(`Notifying all relevent users that:${message}`);
    io.to(`auction:${auctionId}`).emit("notify", {type, message});
}

export function emitCoundTick(auctionId, timeLeft){
    if(!io) throw new Error(ERROR_MESSAGE);
    console.log(`Emitting time left for auciton: ${auctionId}`);
    io.to(`auction:${auctionId}`).emit("countdownTick",  timeLeft);
}

export function emitUsersStatusUpdateRequest(auctionId){
    if(!io) throw new Error(ERROR_MESSAGE);
    io.to(`auction:${auctionId}`).emit('usersStatusUpdateRequest');
}

export function emitUserStatusToAuction(auctionId, users){
    if(!io) throw new Error(ERROR_MESSAGE);
    io.to(`auction:${auctionId}`).emit('usersStatus', users);
}

export function safeEmit(fn, label) {
    try{
        fn();
    }catch(err){
        console.warn(`${label} failed: ${err}`);
    }
}
