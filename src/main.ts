import './style.css'
import {sky} from './sky.ts'
import {globe} from './globe.ts'
import {icon} from './icons.ts'
import {setup,update,seasonAt,seasons} from './experiment.ts'
import {year,months,month,phase,dateAt,wrap,rad} from './solar.ts'

const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const scene=el('scene'), earth=el('earth'), sun=el('sun'), time=el<HTMLInputElement>('time')
const nav=document.querySelector('nav')!
const pages=[
  ['地球公轉','地球怎麼過<em>一年</em>？','拖動地球，或按下播放鍵，看看四季怎麼變化！'],
  ['地軸傾斜','地軸<em>歪了</em>會怎樣？','白線是地軸，黃點是北極。改變月份，看看哪一邊朝向太陽！'],
  ['陽光實驗','陽光怎麼照<em>最暖和</em>？','拖動手電筒，把同一束光斜斜地照向地面。'],
  ['南北半球','同一天，<em>不同季節</em>？','移動時間軸，比一比哪裡的太陽更高、白天更長。'],
  ['四季實驗室','如果地球<em>不歪了</em>呢？','把地軸調成 0°，看看台北一整年的白天長度。']
]
let day=171, tilt=23.5, beam=35,step=0,speed=1,playing=false,sound=false,spin=0
let width=0,height=0,rx=0,ry=0,size=0,elevation=0,dirty=true
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const draw=globe(el('world'))
let audio:AudioContext|undefined
function chime(note=0){
  if(!sound)return
  audio??=new AudioContext()
  if(audio.state==='suspended') void audio.resume()
  const gain=audio.createGain(),tone=audio.createOscillator()
  tone.frequency.value=[523,659,784,880,1047][note%5]
  tone.connect(gain).connect(audio.destination)
  gain.gain.setValueAtTime(.055,audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.4)
  tone.start();tone.stop(audio.currentTime+.42)
}
function showIcon(id:string,name:string,label:string){
  const b=el(id)
  b.innerHTML=icon(name);b.title=label;b.setAttribute('aria-label',label)
}
function play(enable:boolean){
  playing=enable;showIcon('play',enable?'pause':'play',enable?'暫停':'播放')
}
function seek(value:number,stop=true){
  if(stop)play(false)
  const old=month(day)
  day=wrap(value)
  if(month(day)!==old)chime(month(day))
  dirty=true
}
function setBeam(value:number){
  beam=Math.max(0,Math.min(70,Math.round(value)))
  dirty=true
}
function setPage(i:number){
  step=i;play(false);chime(i)
  document.body.dataset.step=String(step)
  nav.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===step)))
  document.querySelector('h1')!.innerHTML=pages[i][1]
  document.querySelector('.intro p')!.textContent=pages[i][2]
  el('next').innerHTML=step===4?'再玩一次'+icon('reset'):'下一站'+icon('next')
  earth.tabIndex=step===0?0:-1
  if(step===0){day=171;spin=0;speed=1;el('speed').textContent='1×'}
  tilt=23.5;beam=35
  setup(step,tilt,value=>{tilt=value;dirty=true})
  layout()
}
nav.innerHTML=pages.map(([title])=>'<button>'+icon(title)+title+'</button>').join('')
nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>setPage(i))
el('months').innerHTML=months.slice(0,12).map((_,i)=>'<button aria-label="'+(i+1)+' 月">'+(i+1)+'月</button>').join('')
el('months').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>seek(months[i]+20))
time.oninput=()=>seek(time.valueAsNumber)
el('play').onclick=()=>{play(!playing);chime()}
el('speed').onclick=()=>{speed=speed===1?2:speed===2?.5:1;el('speed').textContent=speed+'×';chime(2)}
el('next').onclick=()=>setPage((step+1)%5)
el('beamBar').innerHTML='<label for="beam">偏離直射 <b id="angle"></b></label><input id="beam" type="range" min="0" max="70"><span>斜射</span>'
const beamInput=el<HTMLInputElement>('beam')
beamInput.oninput=()=>setBeam(beamInput.valueAsNumber)
showIcon('audio','mute','開啟音效')
el('audio').onclick=()=>{sound=!sound;showIcon('audio',sound?'audio':'mute',sound?'關閉音效':'開啟音效');chime(3)}
showIcon('info','info','探索指南')
el('info').onclick=()=>{play(false);el<HTMLDialogElement>('infoBox').showModal()}
el('close').onclick=()=>el<HTMLDialogElement>('infoBox').close()
showIcon('full','full','全螢幕')
if(!document.fullscreenEnabled)el('full').hidden=true
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>showIcon('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'離開全螢幕':'全螢幕')

const points=[...['春分','夏至','秋分','冬至'].map((name,i)=>{
  const button=document.createElement('button')
  button.innerHTML=icon(i)+name
  button.className='stop s'+i
  button.onclick=()=>seek(dateAt((i-1)*Math.PI/2))
  el('stops').appendChild(button)
  return button
})]
function place(node:HTMLElement,x:number,y:number){
  node.style.left=x+'px';node.style.top=y+'px'
}
function layout(){
  width=scene.clientWidth;height=scene.clientHeight
  const narrow=width<700
  rx=Math.min(width*(narrow?.325:.305),height*.87,490)
  ry=Math.min(height*.316,rx*.78)
  elevation=Math.asin(ry/rx)
  size=Math.min(rx*.47,ry*.85,165)
  sun.style.width=Math.min(ry*1.35,rx*.84,268)+'px'
  const cx=width/2,cy=height/2
  const path=el('path')
  path.innerHTML=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="#6fafff" stroke-width="5" opacity=".13" fill="none"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="#a0cfff" stroke-width="2.2" opacity=".85" stroke-dasharray="5 8" stroke-linecap="round" fill="none"/>`+
    points.map((_,i)=>{
      const t=(i-.5)*Math.PI/2
      const x=cx+rx*Math.cos(t),y=cy-ry*Math.sin(t)
      return `<path d="M-10 -7 8 0 -10 7 -6 0Z" fill="#b4deff" transform="translate(${x} ${y}) rotate(${Math.atan2(-ry*Math.cos(t),-rx*Math.sin(t))/rad})"/>`
    }).join('')+
    points.map((_,i)=>`<circle class="s${i}" cx="${cx+[0,rx,0,-rx][i]}" cy="${cy+[ry,0,-ry,0][i]}" r="6" fill="currentColor" stroke="white" stroke-width="2"/>`).join('')
  if(step!==0){
    elevation=.12
    size=Math.min(width*(narrow?.48:.29),height*.64,365)
    place(earth,width*(narrow?.5:.285),height*(narrow?.49:.5))
  }
  earth.style.width=size+'px'
  dirty=true
}

let dragging=false
function scrub(e:PointerEvent){
  const r=scene.getBoundingClientRect()
  if(step===0)seek(dateAt(Math.atan2((r.top+height/2-e.clientY)/ry,(e.clientX-r.left-width/2)/rx)))
  if(step===2){
    const rect=el('light').getBoundingClientRect()
    setBeam(Math.atan2(rect.left+rect.width*348/540-e.clientX,rect.top+rect.height*254/310-e.clientY)/rad)
  }
}
scene.onpointerdown=e=>{
  if(![0,2].includes(step)||(e.target as Element).closest('button')||!e.isPrimary)return
  if(step===0 && (width<700||innerHeight<620) && !(e.target as Element).closest('#earth'))return
  if(step===2&&!(e.target as Element).closest('#light'))return
  dragging=true;scene.setPointerCapture(e.pointerId);scrub(e)
}
scene.onpointermove=e=>{if(dragging&&e.isPrimary)scrub(e)}
scene.onlostpointercapture=()=>{dragging=false}
earth.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();seek(day+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(e.shiftKey?30:1))
}
function render(){
  const m=month(day), s=seasonAt(day)
  const angle=phase(day)
  if(step===0){
    const x=rx*Math.cos(angle),y=-ry*Math.sin(angle)
    place(earth,width/2+x,height/2+y)
    document.querySelector('.guide')!.classList.toggle('opposite',x<0&&y>0)
    earth.setAttribute('aria-valuenow',String(Math.floor(day)+1))
    earth.setAttribute('aria-valuetext',m+' 月 '+(1+Math.floor(day)-months[m-1])+' 日')
    points.forEach((b,i)=>{
      const dx=[0,rx,0,-rx][i],dy=[ry,0,-ry,0][i]
      const near=Math.hypot(x-dx,y-dy)<size*.82
      const offset=near?size*.61:16
      const horizontalSpace=width/2-rx
      let px=dx,py=dy
      if(dx){
        if(horizontalSpace<offset+b.offsetWidth+4){
          px=Math.sign(dx)*(width/2-b.offsetWidth/2-10)
          py=-(y>=-1?1:-1)*(size*.89+17)
        }
        else px+=Math.sign(dx)*(offset+b.offsetWidth/2)
      }else{
        if(near){px+=(x>1?-1:1)*(size*.7+b.offsetWidth/2)}
        py+=Math.sign(dy)*Math.min(34,height*.5-ry-22)
      }
      place(b,width/2+px,height/2+py)
      b.classList.toggle('here',near)
    })
  }
  if(step!==2&&step!==3){
    const tx=143*Math.sin(tilt*rad),ty=143*Math.cos(tilt*rad)*Math.cos(elevation)
    el('axis').innerHTML=(step?'<path d="M0 -148V148" stroke="#adbefb" stroke-width="2" stroke-dasharray="5 5"/>':'')+
      `<path d="M${-tx} ${-ty}L${tx} ${ty}" stroke="#fff" stroke-width="${step?2.5:4}" stroke-linecap="round"/><circle cx="${-tx}" cy="${-ty}" r="${step?4:6}" fill="#ffe67b"/>`
  }
  const readout=step===4||step===1?'<small>台北</small>':'<small class="s'+s+'">'+seasons[s]+'</small>'
  el('readout').innerHTML='<b>'+m+' 月</b>'+readout
  time.value=String(day)
  time.setAttribute('aria-valuetext',m+' 月 '+(1+Math.floor(day)-months[m-1])+' 日')
  time.style.setProperty('--progress',day/year*100+'%')
  el('months').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('current',i===m-1))
  el('angle').textContent=beam+'°';beamInput.value=String(beam)
  beamInput.style.setProperty('--progress',beam/70*100+'%')
  const north=Math.cos(angle)*Math.sin(tilt*rad)
  const poleTip=tilt===0?'地軸直立時，陽光<br>全年直射<em>赤道</em>。':
    Math.abs(north)<.045?'兩半球分到的陽光差不多，<br>白天和夜晚<em>差不多長</em>。':
    north>0?'北極向著太陽，<br>北半球的白天<em>更長</em>！':'北極背著太陽，<br>北半球的白天<em>更短</em>！'
  const tip=[
    '地球繞太陽一圈，<br>就是<em>一年</em>喔！',
    poleTip,
    beam===0?'直直照最集中，<br>地面收到的光<em>最多</em>！':'斜斜照，光就分散了，<br>每一小塊地面收到的光<em>變少了</em>。',
    Math.abs(north)<.12?'南北半球的季節<em>相反</em>，<br>春天遇上秋天！':(north>0?'台北':'雪梨')+'的陽光更直、白天更長，<br>一天收到的陽光就<em>更多</em>！',
    tilt===0?'每天都是 12 小時白天，<br>四季幾乎<em>消失了</em>！':'地軸傾斜讓日照隨公轉改變，<br>帶來了<em>四季</em>！'
  ][step]
  if(el('tip').innerHTML!==tip)el('tip').innerHTML=tip
  update(step,day,tilt,beam)
}
let last=0,painted=0
function tick(t:number){
  const dt=Math.min(.1,(t-last)/1000)
  last=t
  if(playing)seek(day+dt*speed*year/24,false)
  if(playing||(!reduced.matches&&step===1))spin+=dt*.42
  if((dirty||(step===1&&!reduced.matches))&&t-painted>30){
    if(dirty)render()
    if(step!==2&&step!==3)draw(size,tilt,elevation,phase(day),spin)
    dirty=false;painted=t
  }
  requestAnimationFrame(tick)
}
function resize(){sky(el('space'));layout()}
window.addEventListener('resize',resize)
new ResizeObserver(layout).observe(scene)
document.fonts.ready.then(layout)
setPage(0);resize();requestAnimationFrame(tick)
