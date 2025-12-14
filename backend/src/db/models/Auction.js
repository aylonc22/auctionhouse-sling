import mongoose, { now } from "mongoose";
import { AUCTION_STATUS } from "../../types/auctionStatus.js";
import { CURRENCY } from "../../types/currency.js";

const AuctionSchema = new mongoose.Schema(
    {
        status: { type: String , required:true, enum: Object.values(AUCTION_STATUS), default:AUCTION_STATUS.ACTIVE},
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        startingPrice: { type:Number, required:true },
        currency: { type:String, required:true, enum: Object.values(CURRENCY), default: CURRENCY.ILS },
        reservedPrice: { type:Number },
        winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', },
        highestBid: { type:Number, default: function() { return this.startingPrice; } },
        highestBidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', },
        startAt: { type: Date, default: Date.now},
        endAt: { type: Date, required:true},
        history: [
                {
                    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
                    bid: { type: Number, required: true },
                    createdAt: { type: Date, default: Date.now }
                }
                ]
    },
    { timestamps: true }
);

export default mongoose.model("Auction", AuctionSchema);
