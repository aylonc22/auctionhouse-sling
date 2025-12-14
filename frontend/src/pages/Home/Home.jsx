import toast from 'react-hot-toast';
import { createAuction } from '../../api/auctionApi';
import CreateAuction from './CreateAuction/CreateAuction';
import './Home.css';
import { useState } from 'react';
import LiveAuctions from './LiveAuctions/LiveAuctions';

const Home = ({ currentUser, auctions}) => {
    const [isCreateAuction, setIsCreateAuction] = useState(false);
    const liveAuctions = [...auctions].filter(auction=>auction.status === "Active");
    const onSubmit = (auctionData) =>{
        const payload = {
            ...auctionData,
            sellerId: currentUser.id
        }
        createAuction(payload).then(res=>{
            toast.success(`${auctionData.title} was added successfuly`);          
        }).catch(err=>{
            console.error(err);
            toast.error(err.message);
        })

    }
    return (
        <div className="homePage">
        <h1>Home</h1>       
        {
            isCreateAuction ?
            <CreateAuction onSubmit={onSubmit} close={()=>setIsCreateAuction(false)}/> : 
            <button onClick={()=>setIsCreateAuction(true)}>
                add auciton
            </button>
        }
        <LiveAuctions liveAuctions={liveAuctions}/>
        </div>
    );
}

export default Home;
