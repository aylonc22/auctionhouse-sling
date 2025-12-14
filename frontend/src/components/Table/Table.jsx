import { useEffect, useState } from 'react';
import './Table.css';
import { formatCountdown, formatDateTimeLocal } from '../../utils';
import { useNavigate } from 'react-router-dom';
const Table = ({ columns, data, type}) =>{   
    const [now, setNow] = useState(Date.now());
    const navigate = useNavigate();
    useEffect(()=>{
        if( type != "live" ) return;
        const interval = setInterval(() => { setNow(Date.now()) }, 1000);
        return () => clearInterval(interval);
    },[]);
    const handleNavigate = (id) => {
        if(id){
            navigate(`/auction/${id}`);
        }
    }
    const handleCell = (value, key, currency) => {        
        if(type === "live" && key === "endAt") return formatCountdown(value,now);
        if(key === "endAt") return formatDateTimeLocal(new Date(value));
        if(key === "highestBid") value = `${value} ${currency}`
        return renderCellValue(value)
    }
    const renderCellValue = (value) => {
        if(value === null || value === undefined) return "";

        if(typeof value === "object"){
            return value.username || JSON.stringify(value);
        }
        return value;
    }

    return(
        <div className="tableContainer">
            <table>
                <thead>
                    <tr>
                        {columns.map(col=>
                            <th key={col.key}>{col.label}</th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {data.length === 0 ?(
                        <tr>
                            <td>{ type === "live"? "No Live Auctions" : "No Auctions found"}</td>
                        </tr>
                    ):(
                        data.map((row, i)=>
                            <tr key={i}>
                                {columns.map(col=>
                                    <td onClick={()=>handleNavigate(row._id)} key={col.key}>
                                        { handleCell(row[col.key], col.key, row["currency"])}
                                    </td> 
                                )}
                            </tr>
                        )
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Table;