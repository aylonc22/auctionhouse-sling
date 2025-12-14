import * as auctionService from '../services/auctionService.js';

const EXTRA_TIME = 2 //Minutes

export async function createAuction(req, res){
    try{       
        const { sellerId,
                title,
                description,
                startingPrice,
                currency,
                reservedPrice,
                endAt } = req.body;                
        if(!sellerId || !title || !startingPrice || !currency || !endAt){
            return res.status(400).json({ message: 'Seller Id, Title, Starting price, Currency and ending date are required'});
        }       
        
        const endAtTime = new Date(endAt);

        if (isNaN(endAtTime.getTime())) {
            return res.status(400).json({ message: 'Invalid date provided'});
        }

        const minValidTime = new Date();
        minValidTime.setMinutes(minValidTime.getMinutes() + EXTRA_TIME);

        if (endAtTime < minValidTime) {
            return res.status(400).json({ message: `End time must be at least ${EXTRA_TIME} minutes from now` });
        }
        

        const newAuction = await auctionService.createAuction({
            seller: sellerId,
            title,
            description,
            startingPrice,
            currency,
            reservedPrice,
            endAt}
        );
        res.status(201).json(newAuction);
    }catch (err) {
        console.error(err);
        const message = err.message || 'Failed to create auction';
        res.status(500).json({ message });
    }
};

export async function findAuctions(req, res){
    try{
        const auctions = await auctionService.findAuctions();
        if(!auctions){
            return res.status(404).json({ message: 'Auctions not found'});
        }
        res.status(200).json({ auctions });
    }catch(err){
        console.error(err);
        const message = err.message || 'Failed to find auctions';
        res.status(500).json({ message });
    }
}

export async function findAuction(req, res){
    try{
        const {auctionId} = req.params;      
        if(!auctionId){
            return res.status(400).json({ message: 'Auction Id is required' });
        }
        const auction = await auctionService.findAuction(auctionId);       
        if(!auction){
            return res.status(404).json({ message: 'Auction not found'});
        }
        res.status(200).json({ auction });
    }catch(err){
        console.error(err);
        const message = err.message || 'Failed to find auction';
        res.status(500).json({ message });
    }
}

export async function placeBid(req, res){
    try{       
        const {auctionId, newBid, userId} = req.body;
        if(!auctionId || !newBid || !userId){
            return res.status(400).json({ message: 'Auction Id, new bid and user id are required'})
        }

        const bidAmount = parseFloat(newBid);
        
        if(isNaN(bidAmount)){
            return res.status(400).json({ message: 'Bid must be a number' });
        }

        const updatedAuction = await auctionService.placeBid(auctionId, bidAmount, userId);
        res.status(200).json({ updatedAuction });
        
    }catch(err){
        console.error(err);
        const message = err.message || 'Failed to place bid';
        res.status(500).json({ message });
    }
}


