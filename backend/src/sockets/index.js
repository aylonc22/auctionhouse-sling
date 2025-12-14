import { Server } from "socket.io";
import initAuctionEvents from "./auctionSocket.js";
import { initEmmitters } from "./emitter.js";
import initUserEvents from "./userSocket.js";

export function initSockets(server, origin){
    const io = new Server(server, {
        cors:{
            origin: origin
        } 
    });

    initEmmitters(io);

    io.on("connection", (socket) => {
        console.log(`Client connected: ${socket.id}`);
        initAuctionEvents(socket);
        initUserEvents(socket);
    });
    return io;
}