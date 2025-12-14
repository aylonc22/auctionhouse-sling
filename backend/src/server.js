import express from 'express'
import cors from 'cors'
import userRouter from './routes/userRoute.js';
import auctionRouter from './routes/auctionRoute.js';
import http from 'http';
import dotenv from 'dotenv'
dotenv.config();
import { connectDB } from './db/connection.js';
import { initSockets } from './sockets/index.js';
import initWorkers from './workers/index.js';

const port = process.env.PORT || 3000;
const origin = process.env.ORIGIN || "http://localhost:5173"
const app = express();


app.use(cors());
app.use(express.json());

const server = http.createServer(app);
initSockets(server, origin);

app.use("/user", userRouter);
app.use("/auction", auctionRouter);

server.listen(port, async () => {
    await connectDB();
    console.log(`Server running on http://localhost:${port}`);
    initWorkers();
});
