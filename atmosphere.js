const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const canvas = document.querySelector("canvas")
const ctx = canvas.getContext("2d")
const volume = document.querySelector("input")
const toggle = document.querySelector("#sound")
let world, frame, last=0, audio, master, filter, wind, enabled=false
const dust = Array.from({length:220},()=>[Math.random(),Math.random(),Math.random()])
function resize(){
  canvas.width=innerWidth
  canvas.height=innerHeight
  paint(0)
}
function paint(ms){
  cancelAnimationFrame(frame)
  if(document.hidden) return
  if(!reduced.matches) frame=requestAnimationFrame(paint)
  if(ms && ms-last<33) return
  last=ms
  const t=ms/1000,w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  const rain=world==="room", petals=world==="garden" || (world==="birthday" && document.body.classList.contains("party"))
  const count=rain?220:petals?34:world==="coast"?0:Math.min(145,Math.ceil(w/8))
  for(let i=0;i<count;i++){
    const [a,b,c]=dust[i]
    const x=a*w+Math.sin(t*.48+b*50)*8
    const y=(b*h+t*(rain?300+200*c:petals?25+c*22:-(2+c*4))%h+h)%h
    if(rain){
      ctx.fillStyle="rgba(208,228,255,.22)"
      ctx.fillRect(x,y,.7,6+c*17)
    }else{
      ctx.globalAlpha=.55+.38*Math.sin(t*1.6+120*b)
      ctx.fillStyle=petals?(i%2?"#ffb89c":"#ffedc4"):y>h*.65?"#ffda7a":"#fff5d7"
      const r=petals?3+c*4:.45+c*1.2
      ctx.beginPath()
      ctx.ellipse(x,y,r,petals?2:r,t+b*20,0,Math.PI*2)
      ctx.fill()
      if(c>.89 && !petals){
        ctx.fillRect(x-4,y-.45,8,.9)
        ctx.fillRect(x-.45,y-5,.9,10)
      }
      ctx.globalAlpha=1
    }
  }
}
addEventListener("resize",resize)
reduced.addEventListener("change",resize)
resize()

// Filtered air with slow swells. No remote recordings or music.
const air = {lake:[440,.17],time:[260,.12],birthday:[680,.14],station:[360,.23],room:[3400,.27],sky:[820,.16],garden:[1500,.13],coast:[570,.32]}
function changeAir(key){
  world=key
  paint(0)
  if(!audio) return
  const tone = air[key] || air.time
  filter.frequency.setTargetAtTime(tone[0],audio.currentTime,.48)
  wind.gain.setTargetAtTime(tone[1],audio.currentTime,.44)
}
function startAir(){
  audio=new AudioContext()
  master=audio.createGain()
  master.gain.value=0
  master.connect(audio.destination)
  const scoreLevel=audio.createGain()
  scoreLevel.gain.value=.42
  audio.createMediaElementSource(score).connect(scoreLevel).connect(master)
  score.level=scoreLevel
  const noise=audio.createBuffer(2,audio.sampleRate*6,audio.sampleRate)
  for(let channel=0;channel<2;channel++){
    const samples=noise.getChannelData(channel)
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  }
  const source=audio.createBufferSource()
  source.buffer=noise
  source.loop=true
  filter=audio.createBiquadFilter()
  filter.Q.value=-3
  wind=audio.createGain()
  wind.gain.value=0
  source.connect(filter).connect(wind).connect(master)
  source.start()
  const wave=audio.createOscillator(),depth=audio.createGain()
  wave.frequency.value=.14
  depth.gain.value=.07
  wave.connect(depth).connect(wind.gain)
  wave.start()
  changeAir(world)
}
function ping(){
  if(!enabled) return
  const bell=audio.createOscillator(),level=audio.createGain(),t=audio.currentTime
  bell.frequency.value=world==="garden"?1050:780
  level.gain.setValueAtTime(0,t)
  level.gain.linearRampToValueAtTime(.085,t+.024)
  level.gain.exponentialRampToValueAtTime(.0001,t+1.3)
  bell.connect(level).connect(master)
  bell.start()
  bell.stop(t+1.4)
}
function mix(){
  if(master) master.gain.setTargetAtTime(enabled&&!document.hidden?volume.value/100:0,audio.currentTime,.09)
}
volume.value=localVolume()
function localVolume(){try{return localStorage.getItem("level")||38}catch{return 38}}
volume.oninput=()=>{mix();remember("level",volume.value)}
toggle.onclick=async()=>{
  if(!audio) startAir()
  await audio.resume()
  enabled=!enabled
  musicState()
  toggle.setAttribute("aria-pressed",enabled)
  toggle.lastElementChild.textContent=enabled?"Sound on":"Sound off"
  volume.hidden=!enabled
  mix()
  ping()
}
document.addEventListener("visibilitychange",()=>{paint(0);mix();musicState();playScene(world)})
