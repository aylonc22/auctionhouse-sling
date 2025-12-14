import cron from "node-cron";
import { emitFinishedAuctions, notifyAllSubscribes, notifyUser, safeEmit } from "../sockets/emitter.js";
import { NOTIFY_TYPE } from "../types/notifyUser.js";
import { updateFinishedAuctions } from "../services/auctionService.js";

export function startAuctionCron(){
    console.log("Auction cron is working");
    cron.schedule("*/10 * * * * *", async () => {

        const updatedAuctions = await updateFinishedAuctions();

        if(updatedAuctions.length > 0){           
            console.log(`Auction Cron updated ${updatedAuctions.length} auctions`);

            safeEmit(() => emitFinishedAuctions(updatedAuctions), "emitFinishedAuctions");
            
            for(const {winner,title ,_id} of updatedAuctions){
                if(winner){
                    safeEmit(() => notifyUser(NOTIFY_TYPE.Winner,`You won auction: ${title}`,winner._id), "notifyUser");                   
                    safeEmit(() => notifyAllSubscribes(NOTIFY_TYPE.Winner,`${winner.username} WON AUCTION: ${title}`,_id), "notifyAllSubscribers");                                       
                }
            }
        }
        
    });
}