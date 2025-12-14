import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import Auction from '../src/db/models/Auction.js';
import { AUCTION_STATUS } from '../src/types/auctionStatus.js';
import { placeBid } from '../src/services/auctionService.js';
import {findAuction, updateFinishedAuction} from '../src/db/queries/auctionQueries.js'
import User from '../src/db/models/User.js';

let mongoServer;
let user1Id, user2Id;
let auction1;



beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    const firstUser = await User.create({
        username: "user1"
    });
    user1Id = firstUser._id;

    const secondUser = await User.create({
        username: "user2"
    });
    user2Id = secondUser._id;

    auction1 = await Auction.create({
            title: "Test",
            status: AUCTION_STATUS.ACTIVE,
            startingPrice: 100,
            highestBidder: null,
            endAt: new Date(Date.now() + 60000),
            seller: user2Id,
            description: "ITS JUST A TEST WHY YOU HAVE TO BE MAD"
        });
});

afterAll(async () => {    
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await mongoose.connection.db.dropDatabase();
    const firstUser = await User.create({
        username: "user1"
    });
    user1Id = firstUser._id;

    const secondUser = await User.create({
        username: "user2"
    });
    user2Id = secondUser._id;

    auction1 = await Auction.create({
            title: "Test",
            status: AUCTION_STATUS.ACTIVE,
            startingPrice: 100,
            highestBidder: null,
            endAt: new Date(Date.now() + 60000),
            seller: user2Id,
            description: "ITS JUST A TEST WHY YOU HAVE TO BE MAD"
        });
});

describe("Auction Service Place Bid",() => {

    test("Should accept a valid bid and update highest bid", async () => {      
        const updateAuction = await placeBid(auction1._id, 120, user1Id, true);       
        expect(updateAuction.highestBid).toBe(120);
        expect(updateAuction.highestBidder._id.toString()).toBe(user1Id.toString());
    })

    test("Should throw error on double bidding", async () => {       
        await placeBid(auction1._id, 120, user1Id, true);          
        await expect(placeBid(auction1._id, 130, user1Id.toString(), true)).rejects.toThrow();
    });

    test("Should throw error on low bid", async () => {       
        await placeBid(auction1._id, 120, user1Id, true);          
        await expect(placeBid(auction1._id, 110, user1Id.toString(), true)).rejects.toThrow();
    });

    test("Should avoid two concurrent bids", async () => {
        await Promise.all([
            placeBid(auction1._id, 120, user1Id, true),
            placeBid(auction1._id, 150, user2Id, true)
        ]);
        
        const auction = await findAuction(auction1._id);

        expect(auction.highestBid).toBe(150);
        expect(auction.highestBidder._id.toString()).toBe(user2Id.toString());
    });

    test("Anti Sniping should work",async ()=>{
        const auction2 = await Auction.create({
            title: "SNIPE",
            status: AUCTION_STATUS.ACTIVE,
            startingPrice: 100,
            highestBidder: null,
            endAt: new Date(Date.now() + 10000),
            seller: user2Id,
            description: "ITS JUST A TEST WHY YOU HAVE TO BE MAD"
        });

        const updatedAuction = await placeBid(auction2._id, 120, user1Id, true);

        expect(new Date(updatedAuction.endAt).getTime()).toBeGreaterThan(new Date(auction2.endAt).getTime());
    });
    
    test("Reserved should block",async () =>{
        const auction2 = await Auction.create({
            title: "SNIPE",
            status: AUCTION_STATUS.ACTIVE,
            startingPrice: 100,
            highestBidder: null,
            reservedPrice: 110,
            endAt: new Date(Date.now() + 12000),
            seller: user2Id,
            description: "ITS JUST A TEST WHY YOU HAVE TO BE MAD"
        });       
    
        const updatedAuction = await placeBid(auction1._id, 105, user1Id);
        
        // Force "time skip"
        await Auction.updateOne({_id:auction2._id},{$set:{endAt:new Date(Date.now()-1000)}});
                        
        expect(updatedAuction.winner).toBe(undefined);
        expect(updatedAuction.highestBid).toBe(105);
        
        
        const cronUpdateAuction = await updateFinishedAuction(auction2._id);
        expect(cronUpdateAuction.status).toBe(AUCTION_STATUS.CANCELLED);      
    });

});


