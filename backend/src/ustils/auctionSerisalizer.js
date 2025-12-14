export function serializeAuction(auction){   
    if(!auction) return null;   
    const obj = auction.toObject() ? auction.toObject() : auction;

    obj.reversevedMet = obj.highestBidder && obj.highestBid >= obj.reservedPrice;
    delete obj.reservedPrice;
        
    return obj;
}

export function serializeAuctions(auctions){
    return auctions.map(auction=>serializeAuction(auction));
}