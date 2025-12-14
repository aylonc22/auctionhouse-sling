import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "../../hooks/useToast";
import { getAuction, placeBid } from "../../api/auctionApi";
import { formatCountdown, formatDateTimeLocal, formatServerTimeleft } from "../../utils";
import './Auction.css';
import { useSocket } from "../../providers/socketContext";

const Auction = ({ currentUser, auctions, setAuctions})=>{
    const calcNextBid = (data)=>{
        return data ?  data.highestBid + 1 : 0;
    }
    const { id } = useParams();
    const auctionId = id;
    const [auction, setAuction] = useState();   
    const [nextBid,setNextBid] = useState(0);
    const [userStatuses, setUserStatuses] = useState([{username:'', status: ''}]);
    const [timeleft,setTimeleft] = useState();
    const socket = useSocket();
    const toast = useToast();    
   
    useEffect(()=>{
        if(currentUser.id != '' && currentUser.username != ''){           
            socket.emit("joinAuction", { auctionId, user: currentUser });
        }

        socket.on("reconnect",()=>{
            if(currentUser.id != '' && currentUser.username != ''){           
                socket.emit("joinAuction", { auctionId, user: currentUser });
            }
        })

        socket.on("usersStatusUpdateRequest",()=>{
            if(auctionId) socket.emit("usersStatus", auctionId);
        });

        socket.on("updateAuctionRoom", (updatedAuction)=>{      
            setAuction(updatedAuction);
        });

        socket.on("usersStatus",(usersStatus)=>{           
            setUserStatuses(usersStatus);
        });

        socket.on("countdownTick",(timeleft)=>{           
            setTimeleft(timeleft);
        })

        socket.on("newBid",updatedAuction => {              
            if(auctionId == updatedAuction._id){
                setAuction(updatedAuction);
            }
            setAuctions(prev=>
                prev.map(a=> a._id === updatedAuction._id ? updatedAuction : a)
            );
        });

        return () => {
            socket.emit("leaveAuction",auctionId);
            socket.off("newBid");
            socket.off("usersStatus");           
            socket.off("usersStatusUpdateRequest");           
            socket.off("countdownTick");           
            socket.off("updateAuctionRoom");           
            socket.off("reconnect");           
        };
    },[])

    useEffect(()=>{
        fetchAuction();
    },[]);

    const fetchAuction = async() => {
        try{  
            const local = auctions.find((auction)=>auction._id == id);
            if(local){
                setAuction(local);
                console.log(formatCountdown(new Date(local.endAt)))
                setTimeleft(formatCountdown(new Date(local.endAt)));
                setNextBid(calcNextBid(local));
            }

            const data = await getAuction(id);
            setAuction(data);
            setTimeleft(formatCountdown(new Date(data.endAt)));
            setNextBid(calcNextBid(data));
            
        }catch(err){
            console.error(err);
            toast.error(err.message);
        }
    }

    const handlePlaceBid = async() => {
            try{
                    await placeBid({
                        userId: currentUser.id,
                        auctionId: auctionId,
                        newBid: nextBid
                    });
                
                        setAuction(prev=>{return { 
                        ...prev,
                        highestBid: nextBid,
                    }});                    
                    toast.success(`Your bid: ${nextBid} ${auction.currency} was placed on auction:${auction.title}`)
                    
            }catch(err){
                console.error(err);
                toast.error(err.message);
            }
    }
    if(!auction){
        return <div>Loading...</div>
    }    
    const NEXT_BID_MINIMUM = calcNextBid(auction);
    
    const shouldDisable = () => {             
        return auction.highestBidder?._id === currentUser.id;
    };
    return (<div className="auctionPage">
            <h2>{auction.title || ""}</h2>
            <div className="bottom">
                <div>
                    <div><strong>Description:</strong>{auction.description || "No description"}</div>
                    <div><strong>Starting Price:</strong>{auction.startingPrice} {auction.currency}</div>
                    <div><strong>Highest Bid:</strong>{auction.highestBid} {auction.currency}</div>
                    <div><strong>End At:</strong>{formatDateTimeLocal(new Date(auction.endAt))}</div>
                    {timeleft != 0  && <div><strong>CountDown:</strong>{formatServerTimeleft(timeleft)}</div>}
                    <div><strong>Seller:</strong>{auction.seller.username}</div>                   
                    {(auction.status === "Active")? 
                        <div>
                            <strong>place your bid:</strong>
                            <input type="number" min={NEXT_BID_MINIMUM} value={nextBid} onChange={e=>setNextBid(e.target.value)}/>
                            <button disabled={shouldDisable()}  onClick={()=>handlePlaceBid()}>place bid</button>
                        </div>
                        :
                        <div>{
                            auction.status == "Finished" ? 
                            <><strong>Winner:</strong>{auction.winner.username}</>
                            :
                            <><strong>Status:</strong>Cancelled</>
                        }</div>
                    }
                </div>
                <div className="userStatus">
                    <h3>Bidders Status</h3>
                    <div className="userStatusList">
                        {userStatuses.map((user, i) =>
                            <div key = {i} className="userStatusItem">
                                {user.username}
                                <div className={`statusCircle ${user.status}`} />
                            </div>)}
                    </div>
                </div>
            </div>
    </div>);
}

export default Auction;