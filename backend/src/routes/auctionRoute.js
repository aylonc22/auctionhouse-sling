
import express from 'express';
const router = express.Router();
import * as auctionController from '../controllers/auctionController.js';

router.post('/', auctionController.createAuction);
router.get('/', auctionController.findAuctions);
router.get('/:auctionId', auctionController.findAuction);
router.patch('/', auctionController.placeBid);

export default router;