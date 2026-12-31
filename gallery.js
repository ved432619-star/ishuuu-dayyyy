function buildMuseumPage() {
    const page = document.getElementById('p10');
    const gallery = document.getElementById('museumExhibits');
    const reading = document.getElementById('reading');
    const ending = document.getElementById('ending');
    const wall = document.getElementById('wall');
    if (gallery.children.length) {
        page.scrollTop=0;
        ending.hidden=reading.hidden=true;
        wall.hidden=false;
        wall.focus();
        return;
    }
    let selected = 0;
    const frames = GRATITUDE_EXHIBITS.map((item,index)=>{
        const button = document.createElement('button');
        button.className = 'portrait';
        button.setAttribute('aria-label', 'Read '+item.title);
        const image = new Image();
        image.src = 'photo ('+item.photo+').jpeg';
        image.alt = item.title;
        button.append(image);
        button.onclick = ()=>open(index);
        gallery.append(button);
        return button;
    });
    function scene(panel) {
        for (const node of [wall,reading,ending]) node.hidden = node!==panel;
        page.scrollTop=0;
        panel.focus({preventScroll:true});
    }
    function select(index) {
        selected = (index+frames.length)%frames.length;
        frames.forEach((frame,i)=>{
            let delta=(i-selected+frames.length)%frames.length;
            if(delta>frames.length/2) delta-=frames.length;
            frame.style.setProperty('--step',delta);
            frame.style.setProperty('--depth',Math.abs(delta));
            frame.setAttribute('aria-current',String(delta===0));
            frame.tabIndex = delta===0 ? 0 : -1;
        });
        const item=GRATITUDE_EXHIBITS[selected];
        document.getElementById('exhibitTag').textContent=item.tag;
        document.getElementById('exhibitName').textContent=item.title;
    }
    function open(index) {
        select(index);
        const item=GRATITUDE_EXHIBITS[selected];
        const photo=frames[selected].firstChild.cloneNode();
        document.getElementById('fullPrint').replaceChildren(photo);
        document.getElementById('readTag').textContent=item.tag;
        document.getElementById('readTitle').textContent=item.title;
        document.getElementById('readText').textContent=item.text;
        scene(reading);
        playPop();
    }
    function move(step) {
        if (!reading.hidden) open(selected+step);
        else if (!wall.hidden) select(selected+step);
    }
    function close() {
        scene(wall);
        frames[selected].focus({preventScroll:true});
    }
    document.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.move)));
    document.querySelectorAll('[data-return]').forEach(btn=>btn.onclick=close);
    document.querySelectorAll('[data-end]').forEach(btn=>btn.onclick=()=>{
        scene(ending);
        playLetter();
    });
    document.getElementById('readFrame').onclick=()=>open(selected);
    document.getElementById('again').onclick=()=>showPage('p3');
    page.addEventListener('keydown',event=>{
        if(event.key==='Escape') close();
        if(event.key==='ArrowLeft') move(-1);
        if(event.key==='ArrowRight') move(1);
    });
    let start;
    gallery.ontouchstart=e=>{start=e.touches[0].clientX;};
    gallery.ontouchend=e=>{
        const dx=e.changedTouches[0].clientX-start;
        if(Math.abs(dx)>45) move(dx>0?-1:1);
    };
    select(0);
    scene(wall);
}
