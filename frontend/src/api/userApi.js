const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function authUser(username){
    const res = await fetch(`${BASE_URL}/user/auth`,{
        method:'POST',
        headers:{'Content-Type': 'application/json'},
        body: JSON.stringify({username})
    });

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    const json = await res.json();
    return json._id;
}

export async function getUsers(){
    const res = await fetch(`${BASE_URL}/user`,{
        method:'GET',
        headers:{'Content-Type': 'application/json'},       
    })

    if(!res.ok){
        const errorData = await res.json();
        throw new Error(errorData.message || 'Server Error');
    }

    return res.json();
}