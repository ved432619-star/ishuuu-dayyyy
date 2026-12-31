const $ = selector => document.querySelector(selector)
const main = $("main")
const worlds = [
  ["lake","Moonrise"],["origin","Twenty rupees"],["cinema","The photo sky"],["time","A lifetime in seconds"],["birthday","Birthday countdown"],
  ["station","The lost & found"],["room","The rain room"],["sky","Lantern river"],
  ["garden","The wildflower garden"],["coast","Postcards from someday"],["post","Letters for Ishuuu"]
]
let current = 0, timer, introTimer, deck = [], postcard = 0, total = 0
const pad = n => String(n).padStart(2,"0")
const label = text => '<small>'+text+'</small>'
const button = (id,text) => '<button class="pill" id="'+id+'">'+text+'</button>'
const title = text => '<h1>'+text+'</h1>'
const on = (id,fn) => $("#"+id).onclick = fn
const dateLabel = new Date(Date.UTC(settings.year,settings.month-1,settings.day))
  .toLocaleDateString("en-GB",{day:"numeric",month:"long",timeZone:"UTC"})
function remember(key,value) {
  try {
    if (value === undefined) return localStorage.getItem(key)
    localStorage.setItem(key,value)
  } catch {}
}
function reveal(photo,caption,heading="A little keepsake",voice=false) {
  const src = typeof photo === "number" ? "photo ("+photo+").jpeg" : photo
  $("article").innerHTML = label(heading)+'<figure><img alt="A keepsake for Ishuuu"><figcaption></figcaption></figure>'
  const img = $("figure img")
  img.src = src
  $("figcaption").textContent = caption
  if (voice && settings.voice) {
    const recording = new Audio(settings.voice)
    recording.controls = true
    recording.volume = volume.value/100
    $("article").append(recording)
  }
  $("#gift").showModal()
  ping()
}
for (const modal of document.querySelectorAll("dialog")) {
  modal.querySelector("button").onclick = () => modal.close()
  modal.onclick = e => { if(e.target===modal) modal.close() }
}
$("#gift").onclose = () => $("article").replaceChildren()
function atlas() {
  const nav = $("nav")
  nav.replaceChildren()
  worlds.forEach(([key,name],i)=>{
    const link = document.createElement("button")
    link.innerHTML = label(pad(i+1))+name
    if(i===current) link.setAttribute("aria-current","page")
    link.onclick = () => { $("#map").close(); go(i) }
    nav.append(link)
  })
  $("#map").showModal()
}
on("mail",()=>go(worlds.length-1))
on("atlas",atlas)
on("position",atlas)
on("back",()=>go(current-1))
on("next",()=>go(current+1))
function go(i) {
  const hash = "#"+worlds[(i+worlds.length)%worlds.length][0]
  if(location.hash===hash) render()
  else location.hash = hash
}
window.onhashchange = () => {
  if (document.startViewTransition && !reduced.matches && !$("dialog[open]")) document.startViewTransition(render)
  else render()
}
document.addEventListener("keydown",e=>{
  if($("dialog[open]") || !$("#opening").hidden || e.target.matches("input,textarea")) return
  if(e.key==="ArrowRight") go(current+1)
  if(e.key==="ArrowLeft") go(current-1)
})
function render() {
  clearInterval(timer)
  clearInterval(projectionTimer)
  document.body.classList.remove('party')
  document.querySelectorAll("dialog[open]").forEach(d=>d.close())
  current = Math.max(0,worlds.findIndex(([id])=>id===location.hash.slice(1)))
  const [key,name] = worlds[current]
  document.body.dataset.world = key
  document.title = name+" · Ishuuu’s Universe"
  $("#position").innerHTML = pad(current+1)+'<span>'+worlds.map((_,i)=>'<i class="'+(i===current?'active':'')+'"></i>').join("")+'</span>'+pad(worlds.length)
  main.classList.remove("playing")
  main.replaceChildren()
  main.focus({preventScroll:true})
  changeAir(key)
  playScene(key)
  ;[lake,originStory,cinema,life,birthday,station,room,river,garden,coast,post][current]()
}
function lake() {
  main.innerHTML = '<button id="moon" aria-label="Touch the moon"></button><section><div class="year">2027</div>'+
    title("Ishuuu’s <em>Universe</em>")+'<p>It all began with twenty rupees.</p>'+
    button("enter","Unfold the story <b>⟶</b>")+'</section><button id="replay">↻ &nbsp; Replay intro</button>'
  hangPhotos()
  on("moon",()=>reveal(3,"Look who the moon was waiting for.","Found in the moonlight"))
  on("enter",()=>go(1))
  on("replay",intro)
}
function intro() {
  const opening = $("#opening")
  opening.hidden = false
  playScene("origin")
  for(const el of [$("header"),main,$("footer")]) el.inert = true
  opening.querySelector("button").focus()
  function end() {
    clearTimeout(introTimer)
    opening.hidden = true
    playScene(worlds[current][0])
    for(const el of [$("header"),main,$("footer")]) el.inert = false
    remember("seenDirector","yes")
    main.focus()
  }
  opening.querySelector("button").onclick = end
  introTimer = setTimeout(end,reduced.matches?1000:3200)
}
function values(numbers,units) {
  return numbers.map((n,i)=>'<div>'+pad(n)+label(n===1?units[i].slice(0,-1):units[i])+'</div>').join("")
}
function life() {
  main.innerHTML = '<section><div class="orbit"></div>'+label(dateLabel+" · "+settings.year)+
    title("Since <em>you arrived</em>")+'<div id="age"></div><button id="totals"></button><aside>'+
    (settings.time?"From "+settings.time+" IST":"Estimated from midnight IST · Birth time unknown")+'</aside></section>'
  function update() {
    const {age,seconds} = clock(Date.now(),settings)
    $("#age").innerHTML = values(age,["years","months","days","hours","minutes","seconds"])
    $("#totals").textContent = Math.floor(seconds/[1,3600,86400][total]).toLocaleString("en-US")+" "+["seconds","hours","days"][total]+" in all  ↻"
  }
  on("totals",()=>{total=(total+1)%3;update()})
  update()
  timer = setInterval(update,1000)
}
function birthday() {
  let phase
  function update() {
    const {today,target,left} = clock(Date.now(),settings)
    const stage = today?4:left[0]<1?3:left[0]<7?2:left[0]<30?1:0
    if(stage!==phase) {
      phase=stage
      main.innerHTML = '<section><div class="luna" style="--phase:'+stage+'"></div>'+
        label(dateLabel+' · '+target+' · IST')+title(today?"Happy birthday,<br><em>Ishuuu!</em>":["Until your <em>birthday</em>","Less than <em>a month</em>","Less than <em>a week</em>","Tomorrow, <em>at last</em>"][stage])+
        (today?button("wish","Open your birthday wish"):'<div id="count"></div>')+'</section>'
      if(today) on("wish",()=>reveal(settings.birthdayPhoto,settings.birthdayWish,"Make a wish",true))
      document.body.classList.toggle("party",today)
    }
    if(!$("#garland")) garland()
    if(!today) $("#count").innerHTML=values(left,["days","hours","minutes","seconds"])
  }
  update()
  timer = setInterval(update,1000)
}
function station() {
  main.innerHTML = '<section>'+label("Left on the last train")+
    '<button id="ticket">'+label("Lost & found")+'<strong>✧</strong><em>Something for the ride?</em>'+label("Draw a surprise →")+'</button></section>'
  on("ticket",()=>{
    if(!deck.length) deck = settings.surprises.filter(([p])=>!reduced.matches || typeof p==='number')
    const [photo,caption] = deck.splice(Math.floor(Math.random()*deck.length),1)[0]
    reveal(photo,caption,"From the lost & found")
  })
}
function room() {
  main.innerHTML = '<section>'+title("Stay <em>awhile.</em>")+'<p>It can rain here for as long as you like.</p></section>'
}
function river() {
  main.innerHTML = '<section>'+title("Lantern <em>river</em>")+
    '<textarea maxlength="300" autocomplete="off" spellcheck="false" aria-label="Private thought" placeholder="A thought to let drift…"></textarea><aside>Nothing is saved or sent.</aside>'+
    button("release","Release a lantern")+'<div role="status"></div></section>'
  on("release",()=>{
    $("textarea").value=""
    const light = document.createElement("i")
    light.className="lantern"
    light.style.left=(30+Math.random()*40)+"%"
    main.append(light)
    light.onanimationend=()=>light.remove()
    $('[role=status]').textContent="Off it goes…"
    ping()
  })
}
window.addEventListener("pagehide",()=>{if($("textarea")) $("textarea").value=""})
function garden() {
  main.innerHTML = '<section>'+title("Little <em>miracles</em>")+'<p role="status">Touch the meadow to grow a flower.</p></section><button id="meadow" aria-label="Plant a flower"></button>'
  let flowers = []
  try {flowers = JSON.parse(remember("blooms")||"[]").slice(-24)} catch {}
  const field = $("#meadow")
  function bloom([x,y,n]) {
    const flower=document.createElement("span")
    flower.style.cssText="left:"+x+"%;top:"+y+"%;--petal:"+["#ffdc67","#ff95a6","#fff6dc","#cbbaff","#ffad74"][n]
    flower.innerHTML = Array.from({length:9},(_,j)=>'<i style="transform:rotate('+j*40+'deg)"></i>').join("")
    field.append(flower)
    if(field.children.length>24) field.firstElementChild.remove()
  }
  flowers.forEach(bloom)
  field.onclick=e=>{
    const r = field.getBoundingClientRect()
    const n = Math.floor(Math.random()*5)
    const point=e.detail?[(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height,n]:[10+80*Math.random(),20+60*Math.random(),n]
    bloom(point)
    flowers.push(point)
    flowers=flowers.slice(-24)
    remember("blooms",JSON.stringify(flowers))
    $("main p").textContent=settings.flowers[n]
    ping()
  }
}
function coast() {
  main.innerHTML = '<section>'+label("Postcards from someday")+'<p role="status"></p>'+button("turn","Next postcard ⟶")+'</section>'
  function show() { $("main p").textContent=settings.postcards[postcard] }
  on("turn",()=>{postcard=(postcard+1)%settings.postcards.length;show();ping()})
  show()
}
render()
if(!location.hash && !remember("seenDirector") && !reduced.matches) intro()
