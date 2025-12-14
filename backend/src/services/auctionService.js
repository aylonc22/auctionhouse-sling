import { auctionQueries } from "../db/index.js";
import { emitNewAuction, emitNewBid, notifyUser, safeEmit } from "../sockets/emitter.js";
import { AUCTION_STATUS } from "../types/auctionStatus.js";
import { NOTIFY_TYPE } from "../types/notifyUser.js";
import { serializeAuction, serializeAuctions } from "../ustils/auctionSerisalizer.js";

export async function createAuction(auction){
    const newAuction = await auctionQueries.createAuction(auction);
    
    const serializedAuction = serializeAuction(newAuction);

    safeEmit(() => emitNewAuction(serializedAuction), "emitNewAuction");

    return serializedAuction;
}

export async function placeBid(auctionId, newBid, userId){
    const {highestBidder } = await auctionQueries.findAuction(auctionId);
        
    if(highestBidder && highestBidder._id.toString() === userId){
        throw new Error("Cannot bid two times in a row");
    }
    const updatedAuction = await auctionQueries.placeBid(auctionId, newBid, userId);
    const serializedUpdatedAuction =  serializeAuction(updatedAuction);
    
    safeEmit(() => emitNewBid(auctionId, serializedUpdatedAuction), "emitNewBid");
    
    if(highestBidder && highestBidder._id != updatedAuction.highestBidder._id){
        const message = `You were outbided on auction:${updatedAuction.title}`;
        safeEmit(() => notifyUser(NOTIFY_TYPE.Outbid, message, highestBidder._id), "notifyUser");
    }
    return updatedAuction;
}

export async function findAuctions(){
    const auctions = await auctionQueries.findAuctions();
    return serializeAuctions(auctions);
}

export async function findAuction(auctionId){
    const auction = await auctionQueries.findAuction(auctionId);
    return serializeAuction(auction);
}

export async function findLiveAuctions(){
    return auctionQueries.findLiveAuctions();
}

export async function updateFinishedAuctions(){
    const auctions = await auctionQueries.updateFinishedAuctions();
        const auctionsAsObjects = auctions.map(a=>a.toObject());       
        return auctionsAsObjects.map(auction => {
            const isReservedValid = auction.reservedPrice == null || auction.highestBid >= auction.reservedPrice;
    
            return {
                ...auction,
                status: isReservedValid && auction.highestBidder ? AUCTION_STATUS.FINISHED : AUCTION_STATUS.CANCELLED,
                winner: isReservedValid && auction.highestBidder ? { _id:auction.highestBidder._id, username:auction.highestBidder.username} : null
            };
            });
}