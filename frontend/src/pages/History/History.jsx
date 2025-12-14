import Table from "../../components/Table/Table";
import './History.css'

const History = ({ auctions })=>{
    const columns = [
            { key: "title", label: "Title" },
            { key: "startingPrice", label: "Starting Price" },
            { key: "highestBid", label: "Highest Bid" },
            { key: "winner", label: "winner"},
            { key: "endAt", label: "Ends At" },
            { key: "status", label: "Status" },
        ] 

    return (<div className="historyPage">
        <h1>Histroy</h1>
        <Table data={auctions} columns={columns} type="history"/>
    </div>)
}

export default History;