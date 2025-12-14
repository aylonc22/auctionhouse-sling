export const formatCountdown = (endAt,now = Date.now()) => {  
    if(!endAt) return "NAN";
    const diff = new Date(endAt) - now;
    if(diff < 0){
        return "Ended";
    }

    const seconds = Math.floor(diff / 1000) % 60;
    const minutes = Math.floor(diff / 1000 / 60) % 60;
    const hours = Math.floor(diff / 1000 / 60 / 60);

    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
    }

    return `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}

export const formatServerTimeleft = (timeleft) => {
    if(Number.isNaN(Number(timeleft))) return timeleft;
    if(timeleft <= 0) return "00:00";    

    const totalSeconds = Math.floor(timeleft / 1000);
    const hours = Math.floor( totalSeconds / 3600);
    const minutes = Math.floor( (totalSeconds % 3600) / 60 );
    const seconds = Math.floor( totalSeconds % 60 );

    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
    }
    const time = `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
    return time == "00:00" ? "DONE" : time;
}

export const formatDateTimeLocal = (date) => {  
    if(!date)  return "NAN";
    const pad = (n) => n.toString().padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function getMinDateTime(minutesFromNow = 2) {
    const d = new Date();   
    d.setMinutes(d.getMinutes() + minutesFromNow);
    return d;
}