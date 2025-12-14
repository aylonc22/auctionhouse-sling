import { useState } from "react";
import './CreateAuction.css';
import { useToast } from "../../../hooks/useToast";
import { getMinDateTime } from "../../../utils";
const EXTRA_TIME = 2 //Minutes
const CreateAuction = ({ onSubmit, close})=>{
    const [title, setTitle]= useState("");
    const [description, setDescription] = useState("");
    const [startingPrice, setStartingPrice] = useState("");
    const [currency, setCurrency] = useState("ILS");
    const [reservedPrice, setReservedPrice] = useState("")
    const [endAt, setEndAt] = useState("");
    
    const toast = useToast();
    const minDateTime = getMinDateTime(EXTRA_TIME);

    const handleSubmit = (e)=>{
        e.preventDefault();
        if(!title || !description || !startingPrice || !currency || !endAt){
            toast.error("Please fill all required fields");
            return;
        }    
        
        if(new Date(endAt) < minDateTime){
            toast.error(`End time must be at least ${EXTRA_TIME} minutes from now`);
            return;
        }

    onSubmit({ title, description, startingPrice, currency, endAt , reservedPrice});
    setTitle("");
    setDescription("");
    setStartingPrice("");
    setCurrency("ILS");
    setEndAt("");
    }
    return (<div className="createAuction">
        <div className="close" onClick={()=>close()}>{'<'}</div>
        <h3>Create Auction</h3>
        <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)}/>
        <input type="text" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)}/>
        <input type="number" placeholder="Starting Price" min={0} value={startingPrice} onChange={e=>setStartingPrice(e.target.value)}/>
        <input type="number" placeholder="Reserved Price(optional)" min={0} value={reservedPrice} onChange={e=>setReservedPrice(e.target.value)}/>
        <select value={currency} onChange={e=>setCurrency(e.target.value)}>
            <option value={"USD"}>USD</option>
            <option value={"EUR"}>EUR</option>
            <option value={"ILS"}>ILS</option>
        </select>
        <input type="datetime-local" value={endAt} onChange={e=>setEndAt(e.target.value)}/>
        <button type="submit">Create</button>
        </form>
    </div>);
}

export default CreateAuction;