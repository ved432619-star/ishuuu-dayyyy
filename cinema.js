const score = new Audio()
score.preload = "none"
score.loop = true
score.src = "art/firstlight.mp3"
const flight = document.querySelector("#flight")
let roll = 0
let frameNumber = 0
let projectionTimer

function musicState() {
  if (enabled && !document.hidden) score.play().catch(()=>{})
  else score.pause()
}
function playScene(key) {
  const water = document.querySelector("#water")
  water.hidden = key!=="lake" || reduced.matches
  if(water.hidden || document.hidden) water.pause()
  else water.play().catch(()=>{})
  const visible = ["origin","cinema","time"].includes(key)
  flight.hidden = !visible || reduced.matches
  if (flight.hidden || document.hidden) flight.pause()
  else flight.play().catch(()=>{})
  if (score.level) {
    const level = {room:0, sky:.12, garden:.23, post:.28}[key] ?? .45
    score.level.gain.setTargetAtTime(level,audio.currentTime,.6)
  }
}
reduced.addEventListener("change",()=>playScene(world))

const photoPath = n => "photo ("+n+").jpeg"
const photos = Array.from({length:76},(_,i)=>1+(i*31+1)%76)
function portrait(n) {
  const print = document.createElement("button")
  print.className = "print"
  print.setAttribute("aria-label","Open photograph "+n)
  const img = new Image()
  img.alt = "Photograph "+n+" of 76"
  img.src = photoPath(n)
  print.append(img)
  print.onclick = ()=>project(n)
  return print
}
function project(n) {
  frameNumber = photos.indexOf(n)
  const modal = $("#gift")
  $("article").innerHTML = '<div id="projection"><img><div><button id="prevFrame" aria-label="Previous photo">←</button><output></output><button id="nextFrame" aria-label="Next photo">→</button></div></div>'
  function advance(delta) {
    frameNumber = (frameNumber+delta+photos.length)%photos.length
    const img = $("#projection img")
    img.src = photoPath(photos[frameNumber])
    img.alt = "Ishuuu’s photo collection, frame "+(frameNumber+1)
    $("output").textContent = pad(frameNumber+1)+" / 76"
  }
  on("prevFrame",()=>advance(-1))
  on("nextFrame",()=>advance(1))
  let startX
  $("#projection").ontouchstart = e=>startX=e.touches[0].clientX
  $("#projection").ontouchend = e=>{
    const dx=e.changedTouches[0].clientX-startX
    if(Math.abs(dx)>45) advance(dx>0?-1:1)
  }
  advance(0)
  modal.showModal()
  ping()
}
document.addEventListener("keydown",e=>{
  if(!$("#projection")) return
  if(e.key==="ArrowLeft") $("#prevFrame").click()
  if(e.key==="ArrowRight") $("#nextFrame").click()
})
function hangPhotos() {
  for (const n of [2,54,8,61]) main.append(portrait(n))
}
function originStory() {
  main.innerHTML = `<section class="story">
    ${label(dateLabel+" · "+settings.year)}
    <h1>Twenty <em>rupees.</em></h1>
    <button id="note" aria-label="Unfold the twenty rupee keepsake">
      <span class="engraving"><i>20</i><b>✦</b><i>20</i></span>
      <span class="seal">₹20</span>
      <span class="engraving"><i>20</i><b>☾</b><i>20</i></span>
    </button>
    <p>Of all the stories about the day you were born,<br> the ₹20 part is my favourite.</p>
    ${button("unfold","Open the folds &nbsp; ✧")}
  </section>`
  function unfold() {
    ping()
    const scene = $(".story")
    scene.classList.add("unfolding")
    $("#note").disabled = $("#unfold").disabled = true
    for(let i=0;i<20;i++) {
      const spark = document.createElement("i")
      spark.className="spark"
      spark.style.setProperty("--ray",i*18+"deg")
      scene.append(spark)
    }
    setTimeout(()=>{
      if(!scene.isConnected) return
      scene.className="revelation"
      scene.innerHTML=label("3 April · The first frame")+
        '<div id="fan"></div><p>I keep picturing someone folding that little note, completely unaware of what was tucked inside.</p>'+
        title("An entire <em>universe.</em>")+button("see","Step inside ⟶")
      for(const n of [5,8,2,4,61]) $("#fan").append(portrait(n))
      on("see",()=>go(2))
      $("#see").focus({preventScroll:true})
    },reduced.matches?0:1150)
  }
  on("note",unfold)
  on("unfold",unfold)
}
function cinema() {
  main.innerHTML = '<section class="theatre">'+label("The photo sky")+
    '<div id="constellation"></div><button id="mode"></button><div class="transport"><button id="prevRoll" aria-label="Previous constellation">←</button><span></span><button id="nextRoll" aria-label="Next constellation">→</button></div></section>'
  let moving = !reduced.matches
  let index = 0
  const stage = $("#constellation")
  function focusFrame() {
    for(const [i,print] of Array.from(stage.children).entries()) {
      const offset = (i-index+28)%19-9
      const depth = Math.abs(offset)
      print.style.setProperty("--offset",offset)
      print.style.setProperty("--depth",depth)
      print.inert = moving && depth>2
      print.style.zIndex=moving ? 10-depth : ""
    }
    $("#mode").textContent=moving?"Ⅱ   View all frames":"▷   Play this reel"
  }
  function arrange(delta) {
    index=0
    roll = (roll+delta+4)%4
    const space = $("#constellation")
    space.replaceChildren()
    photos.slice(roll*19,roll*19+19).forEach((n,i)=>{
      const print = portrait(n)
      print.style.setProperty("--angle", (i*17%13-6)+"deg")
      print.style.setProperty("--delay",(-i*.53)+"s")
      space.append(print)
    })
    focusFrame()
    $(".transport span").textContent="Frames "+pad(roll*19+1)+" – "+pad(roll*19+19)
  }
  on("prevRoll",()=>arrange(-1))
  on("nextRoll",()=>arrange(1))
  function switchMode() {
    main.classList.toggle("playing",moving)
    clearInterval(projectionTimer)
    if(moving) projectionTimer=setInterval(()=>{
      if(!document.hidden && !$("dialog[open]") && !stage.matches(":focus-within")) {
        index=(index+1)%19
        focusFrame()
      }
    },2600)
    focusFrame()
  }
  on("mode",()=>{moving=!moving;switchMode()})
  arrange(0)
  switchMode()
}
function garland() {
  const ring = document.createElement("div")
  ring.id = "garland"
  main.append(ring)
  for(const n of [25,10,52,5,4,75]){
    ring.append(portrait(n))
  }
}

const notes = [
  "I hope the first bite of something delicious catches you completely off guard.",
  "Breaking news. The moon has asked for your skincare routine.",
  "Somewhere there’s a song you’ll play twelve times in a row. I hope you find it today.",
  "A window seat, cold glass against your cheek, and a very long way home. That kind of day.",
  "I like the photos where you’re half a second away from laughing.",
  "I hope your favourite person in a crowded room saves you the seat beside them.",
  "If you see a ridiculously fluffy cloud today, that one’s yours.",
  "May your earphones untangle on the first try. A small but serious blessing.",
  "I wonder which ordinary thing about today you’ll miss in ten years.",
  "Some days deserve a second dessert purely for the plot.",
  "You’d look so at home in a little bookshop with a cat asleep at the till.",
  "I hope the next photo somebody takes of you catches the laugh, too.",
  "A whole evening on the terrace, talking about absolutely nothing. Soon, please.",
  "I’ve put in a request for a particularly dramatic sunset.",
  "You know that tiny silence just before everyone starts laughing again? My favourite.",
  "If a street dog walks alongside you today, consider yourself officially escorted.",
  "I hope a smell takes you back to a really good day you’d forgotten.",
  "A tiny wish for you today. Crispy fries all the way to the bottom.",
  "Imagine your future kitchen, with magnets from places you haven’t even heard of yet.",
  "There’s a version of this morning where you stay under the blanket five minutes longer. I support her.",
  "May the light fall across your face exactly when the camera opens.",
  "I’d love to know which of these pictures you’d put in a locket.",
  "I hope someone tells you a secret so funny you have to sit down.",
  "For today, I’m giving you naming rights to the brightest star over the lake.",
  "The cat in the rain room has been asleep all week. Excellent work, honestly.",
  "Here’s to the first cool breeze after a day that’s been much too hot.",
  "One day, some little café might know your order just from the sound of the door.",
  "I hope you get the bigger half when somebody breaks a chocolate bar.",
  "I think future you would want a photo of the view from your window today.",
  "A small confession. I’d still pick the blurry photo if it had the better smile.",
  "There’s a piece of sky somewhere turning pink right this second. Imagine that."
]
function dailyMail(now) {
  const day = new Date(now+330*60000)
  const stamp = day.toISOString().slice(5,10)
  const special = {
    "01-01":"First page of the year. I wanted your name on it.",
    "04-02":"I love that the calendar gets to say ‘tomorrow is Ishuuu’s birthday’ tonight.",
    "04-03":"Happy birthday, Ishuuu. I’d fold this whole sky into a little ₹20 note if I could, just to put it in your hand.",
    "12-31":"One last envelope before the year turns over. I’m so glad you were in it."
  }
  return {
    date:day.toLocaleDateString("en-GB",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"}),
    message:special[stamp] || notes[Math.floor(day.getTime()/86400000)%notes.length]
  }
}
function post() {
  main.innerHTML = '<section class="paper"><small></small><h1>Dear <em>Ishuuu,</em></h1><div id="letter"></div>'+button("read","Open my letter")+'</section>'
  let long = false
  function write() {
    const mail = dailyMail(Date.now())
    $(".paper small").textContent = long ? "For my sister" : mail.date+" · Daily post"
    $("#letter").innerHTML = long ? `<p>I sat down to pick one photo of you for this place. Just one.</p>
      <p>Then there was the one with the sunglasses. And the pink sari. And that grin that looks like you’ve just thought of something you absolutely shouldn’t say out loud.</p>
      <p>So I kept all 76.</p>
      <p>Years from now, when you open this again, I hope you remember what was happening just outside the frame. Who made you laugh. Where you were going. What you wanted for dinner.</p>
      <p>I wish I could save those bits too.</p><p><em>Yours, always.</em></p>` : '<p>'+mail.message+'</p>'
    $("#read").textContent = long ? "Back to today’s note" : "Open my letter"
  }
  on("read",()=>{
    long=!long
    write()
    main.scrollTop=0
    ping()
  })
  write()
  let last = dailyMail(Date.now()).date
  timer=setInterval(()=>{
    const today=dailyMail(Date.now()).date
    if(last!==today && !long) write()
    last=today
  },1000)
}
