import { startAuctionCountdown } from "./auctionCountDown.js";
import { startAuctionCron } from "./auctionCron.js";

export default function initWorkers(){
    startAuctionCron();
    startAuctionCountdown();
}