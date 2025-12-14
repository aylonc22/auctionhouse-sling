import { findLiveAuctions } from "../services/auctionService.js";
import { emitCoundTick, safeEmit } from "../sockets/emitter.js";

export function startAuctionCountdown(){
    setInterval(async () => {
        const liveAuction = await findLiveAuctions();
        liveAuction.forEach(auction => {
            const timeLeft = auction.endAt - Date.now();
            safeEmit(() => emitCoundTick(auction._id, timeLeft), "countdown");           
        });
    }, 1000);
}