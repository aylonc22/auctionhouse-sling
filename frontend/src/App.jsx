import { Routes, Route, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import History from './pages/History/History';
import Auction from './pages/Auction/Auction';
import { useSocket } from './providers/socketContext.jsx';
import './App.css';
import { getAuctions } from './api/auctionApi.js';
import { useToast } from './hooks/useToast.js';


function App() {
  const [ currentUser, setCurrentUser ] = useState({ username: '', id: '' });
  const [auctions, setAuctions] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("Offline");
  
  const toast = useToast();
  const socket = useSocket();

  const fetchAuctions = async()=>{
      try{
          const data = await getAuctions();         
          setAuctions(data);
      }catch(err){
          console.error(err);
          toast.error(err.message);
      }
  }

  useEffect(()=>{
    if(currentUser.id !== '') registerUser(currentUser.id);
  },[currentUser]);

  useEffect(()=>{
    fetchAuctions();
  },[])

  useEffect(()=>{

    socket.on("notify",({type,message})=>{      
      switch (type) {
        case "success":
          toast.success(message, { duration:6000 });
          break;
      case "alert":
          toast.alert(message, { duration:6000 });
          break;
      default:
        toast.show(message, { duration:6000 });
        break;
      }
    })
    
    socket.on("newAuction", (newAuction) => {            
        setAuctions(prev=>[newAuction, ...prev]);
    });

    socket.on("updateFinishedAuctions", (updatedAuctions) => {     
        setAuctions(prev=>{
          const updatedMap = new Map(updatedAuctions.map(u => [u._id, u]));
          return prev.map(a => updatedMap.get(a._id) ?? a);
        })
    });

    socket.on("updateAuction", (updatedAuction)=>{
        setAuctions(prev=>
                prev.map(a=> a._id === updatedAuction._id ? updatedAuction : a)
            );
    });

    socket.on("connect",() => {
        setConnectionStatus("connected");
    });
    socket.on("disconnect",() => {
        setConnectionStatus("offline");
    });
    socket.on("reconnect_attempt",() => {
        setConnectionStatus("reconnecting");
    });
    socket.on("reconnect",() => {
        setConnectionStatus("connected");
    });

    return () => {
      socket.off("newAuction");
      socket.off("updateFinishedAuctions");
      socket.off("updateAuction");
      socket.off("notify");
      socket.off("connect");
      socket.off("disconnect");
      socket.off("reconnect_attempt");
      socket.off("reconnect");
    }
  },[socket]);

  const registerUser = (user) => socket.emit("registerUser", user);

  return (
    <div className='appPage'>      
      <Toaster/>
      { currentUser.id === '' ? 
        <Login registerUser={(userId)=>registerUser(userId)} onLogin ={setCurrentUser}/> : 
        <>
          <nav>
            <Link to="/">home</Link>
            <Link to="/history">history</Link>
            <div>{`Welcome ${currentUser.username}`}</div>
            <div>{connectionStatus}</div>
          </nav>
          <Routes>
            <Route path="/" element={<Home currentUser = {currentUser} auctions = {auctions}/>} />              
            <Route path="/auction/:id" element={<Auction currentUser = {currentUser} auctions = {auctions} setAuctions={setAuctions}/>} />              
            <Route path="/history" element={<History auctions = {auctions} />} />              
          </Routes>
        </>
      }
      
    </div>
  );
}

export default App;
