const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function createAuction(data){
    const res = await fetch(`${BASE_URL}/auction`,{
        method:'POST',
        headers:{'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    return res.json();
}

export async function getAuctions(){
    const res = await fetch(`${BASE_URL}/auction`,{
        method:'GET',
        headers:{'Content-Type': 'application/json'},       
    })

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    const json = await res.json();
    return json.auctions;
}

export async function getAuction(id){
    const res = await fetch(`${BASE_URL}/auction/${id}`,{
        method:'GET',
        headers:{'Content-Type': 'application/json'},       
    })

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    const json = await res.json();
    return json.auction;
}

export async function placeBid(payload){
    const res = await fetch(`${BASE_URL}/auction`,{
        method:'PATCH',
        headers:{'Content-Type': 'application/json'},     
        body: JSON.stringify(payload)
    })

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    const json = await res.json();
    return json.updatedAuction;   
}