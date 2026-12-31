// Public GitHub Pages settings. Use null to omit the birth date.
const BIRTH_DATE = '2011-04-03';
const BIRTH_TIME = null; // Unknown. Estimate from midnight in TIME_ZONE.
const TIME_ZONE = 'Asia/Kolkata';
const BIRTHDAY = { month: 4, day: 3 };

const calendar = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
function localParts(ms) {
    const values = {};
    for (const part of calendar.formatToParts(ms)) {
        if (part.type !== 'literal') values[part.type] = Number(part.value);
    }
    return values;
}
function instant(year, month, day, hour=0, minute=0) {
    const desired = Date.UTC(year, month-1, day, hour, minute);
    let guess = desired;
    for (let i=0; i<3; i++) {
        const p = localParts(guess);
        const diff = desired-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
        if (!diff) break;
        guess += diff;
    }
    return guess;
}
function birthInstant(date, time) {
    if (!date) return null;
    const [year,month,day] = date.split('-').map(Number);
    const [hour,minute] = (time || '00:00').split(':').map(Number);
    const value = instant(year,month,day,hour,minute);
    const p = localParts(value);
    return p.year===year && p.month===month && p.day===day ? value : null;
}
function splitTime(seconds) {
    return [Math.floor(seconds/86400), Math.floor(seconds/3600)%24,
        Math.floor(seconds/60)%60, seconds%60];
}
const born = birthInstant(BIRTH_DATE,BIRTH_TIME);
function readClocks(now) {
    const {year,month,day} = localParts(now);
    const today = month===BIRTHDAY.month && day===BIRTHDAY.day;
    let target = instant(year,BIRTHDAY.month,BIRTHDAY.day);
    if (!today && now>target) target = instant(year+1,BIRTHDAY.month,BIRTHDAY.day);
    return {
        today, target,
        left:splitTime(today ? 0 : Math.ceil((target-now)/1000)),
        lived:born===null || now<born ? null : splitTime(Math.floor((now-born)/1000))
    };
}
function startCountdown() {
    const page = document.getElementById('p3');
    const caption = page.querySelector('.cd-caption');
    const original = caption.textContent;
    const date = new Intl.DateTimeFormat('en-GB',{timeZone:TIME_ZONE,day:'numeric',month:'long',year:'numeric'});
    function paint(prefix,values) {
        ['d','h','m','s'].forEach((unit,i)=>{
            const node = document.getElementById(prefix+'-'+unit);
            const value = i===0 ? values[i].toLocaleString('en-US',{minimumIntegerDigits:2}) : String(values[i]).padStart(2,'0');
            if (node.textContent===value) return;
            node.textContent=value;
            node.classList.remove('cd-flip');
            void node.offsetWidth;
            node.classList.add('cd-flip');
        });
    }
    function tick() {
        if (!page.classList.contains('show')) return;
        const {today,target,left,lived} = readClocks(Date.now());
        if (today && !page.classList.contains('celebrate')) confettiBurst();
        page.classList.toggle('celebrate',today);
        document.getElementById('arrival').textContent = date.format(target);
        caption.textContent = today ? 'happy birthday, my princess ✨' : original;
        paint('cd',left);
        document.getElementById('life').hidden = !lived;
        document.getElementById('estimate').textContent = lived ?
            (BIRTH_TIME ? 'From '+BIRTH_TIME : 'Estimated from midnight · birth time unknown')+' · '+TIME_ZONE :
            'Your life timer will begin here once your birth date is set.';
        if (lived) paint('life',lived);
    }
    tick();
    setInterval(tick,1000);
}
