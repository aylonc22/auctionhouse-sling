import Table from "../../../components/Table/Table"

const LiveAuctions = ({ liveAuctions }) =>{
    const columns = [
        { key: "title", label: "Title" },
        { key: "startingPrice", label: "Starting Price" },
        { key: "highestBid", label: "Highest Bid" },
        { key: "endAt", label: "Ends At" },
    ]

    return (<Table columns={columns} data={liveAuctions} type={"live"}/>);
}

export default LiveAuctions