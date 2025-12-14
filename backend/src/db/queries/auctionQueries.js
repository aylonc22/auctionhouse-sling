import mongoose from "mongoose";
import Auction from '../models/Auction.js';
import { AUCTION_STATUS } from "../../types/auctionStatus.js";

export async function findAuctions(){
    return Auction.find().sort({ endAt: 1 })
    .populate('seller', 'username _id')
    .populate('winner', 'username _id')
    .populate('history.user', 'username _id')
    .populate('highestBidder', 'username _id'); 
}

export async function findAuction(id){  
    const auction = await Auction.findOne({ _id:id }) 
    .populate('seller', 'username _id')
    .populate('winner', 'username _id')
    .populate('history.user', 'username _id')
    .populate('highestBidder', 'username _id');   
    return auction;
}

export async function findLiveAuctions(){
    return Auction.find({
        endAt: { $gt: Date.now()}
    })
    .sort({ endAt: 1 });;
}

export async function findFinishedAuctions(){
    return Auction.find({
        status: AUCTION_STATUS.ACTIVE, 
        endAt: {$lte: Date.now()}
    }).populate("seller","username _id")
    .populate("highestBidder","username _id")
}

export async function updateFinishedAuction(auctionId){
    await Auction.updateOne({_id: auctionId},
        [{ $set: { 
            status: {
                $cond: [
                {
                    $and: [
                        {
                        $or: [
                            { $eq: ["$reservedPrice", null] },
                            { $gte: ["$highestBid", "$reservedPrice"] }
                        ]
                        },
                        { $ne: [ { $ifNull: ["$highestBidder", null] }, null ] }
                    ]
                    },
                AUCTION_STATUS.FINISHED,
                AUCTION_STATUS.CANCELLED
                ]
            },
            winner: {
                $cond: [
                {
                    $and: [
                        {
                        $or: [
                            { $eq: ["$reservedPrice", null] },
                            { $gte: ["$highestBid", "$reservedPrice"] }
                        ]
                        },
                        { $ne: [ { $ifNull: ["$highestBidder", null] }, null ] }
                    ]
                    },
                "$highestBidder",
                null
                ]
        },
        } }],
        { updatePipeline: true }
    );
    return findAuction(auctionId);
}

export async function updateFinishedAuctions(){
    const auctions = await findFinishedAuctions();
    const ids = auctions.map(a=>a._id);
    await Auction.updateMany(
        { _id: { $in: ids } ,
            status: AUCTION_STATUS.ACTIVE,
            endAt: { $lte: new Date() }
        },
        [{ $set: { 
            status: {
                $cond: [
                {
                    $and: [
                        {
                        $or: [
                            { $eq: ["$reservedPrice", null] },
                            { $gte: ["$highestBid", "$reservedPrice"] }
                        ]
                        },
                        { $ne: [ { $ifNull: ["$highestBidder", null] }, null ] }
                    ]
                    },
                AUCTION_STATUS.FINISHED,
                AUCTION_STATUS.CANCELLED
                ]
            },
            winner: {
                $cond: [
                {
                    $and: [
                        {
                        $or: [
                            { $eq: ["$reservedPrice", null] },
                            { $gte: ["$highestBid", "$reservedPrice"] }
                        ]
                        },
                        { $ne: [ { $ifNull: ["$highestBidder", null] }, null ] }
                    ]
                    },
                "$highestBidder",
                null
                ]
        },
        } }],
        { updatePipeline: true }
    );

    return auctions;
}

export async function createAuction(auction){
    auction.seller = new mongoose.Types.ObjectId(auction.seller);
    return Auction.create(auction);
}

export async function placeBid(auctionId, newBid, userId){   
    const TIME_LEFT = 10000;
    const TIME_TO_ADD = 15000;
    const AUCTION_ID = new mongoose.Types.ObjectId(auctionId);
    const USER_ID =  new mongoose.Types.ObjectId(userId);

    const result =  await Auction.updateOne(
        {   _id:  AUCTION_ID, highestBid: { $lt: newBid } , status: "Active"},
        [
            {
                $set: {
                    highestBid: newBid,
                    highestBidder: USER_ID,
                    endAt: {
                        $cond: [
                            { $lte: [ { $subtract: ["$endAt", "$$NOW"] }, TIME_LEFT ] },
                            { $add: ["$endAt", TIME_TO_ADD] },
                            "$endAt"
                        ]
                    },                   
                history: {
                        $concatArrays: [
                            "$history",
                            [{ user: USER_ID, bid: newBid }]
                        ]
                    }
                }
            }
        ],{ updatePipeline: true }
    );   
    
    if(result.matchedCount === 0){
        throw new Error("Bid too low or auction not found");
    }
    return Auction.findOne({_id:auctionId})
    .populate('seller', 'username _id')
    .populate('winner', 'username _id')
    .populate('history.user', 'username _id')
    .populate('highestBidder', 'username _id'); 
}