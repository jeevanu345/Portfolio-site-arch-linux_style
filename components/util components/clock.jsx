import React, { useEffect, useState } from 'react';

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export default function Clock({ onlyTime, onlyDay }) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        let timer;
        const update = () => {
            clearTimeout(timer);
            if (document.hidden) return;
            const time = new Date();
            setNow(time);
            timer = setTimeout(update, 60000 - (time.getTime() % 60000));
        };
        update();
        document.addEventListener('visibilitychange', update);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', update);
        };
    }, []);
    const day = dayFormat.format(now);
    const time = timeFormat.format(now);
    return <time dateTime={now.toISOString()}>{onlyTime ? time : onlyDay ? day : `${day} ${time}`}</time>;
}
