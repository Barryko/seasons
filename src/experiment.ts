import {icon} from './icons.ts'
import {duration,sunlight,month,rad,declination} from './solar.ts'

const root=document.querySelector<HTMLElement>('#experiment')!
const byId=(id:string)=>document.getElementById(id)!
export const seasons=['春天','夏天','秋天','冬天']
export const seasonAt=(day:number)=>Math.floor((month(day)%12)/3+3)%4
const ticks='<div class="scale"><span>1 月</span><span>6 月</span><span>12 月</span></div>'

export function setup(step:number,tilt:number,change:(value:number)=>void){
  root.innerHTML=''
  if(step===1 || step===4){
    root.innerHTML=`<div class="card tilt">
    <label for="tilt">地軸傾斜角度 <strong id="value"></strong></label>
    <input type="range" id="tilt" min="0" max="90" step=".5" value="${tilt}">
    <div class="choices">${[0,23.5,45,90].map(a=>'<button data-angle="'+a+'">'+a+'°</button>').join('')}</div>
    <div id="result"></div></div>`
    const range=byId('tilt') as HTMLInputElement
    range.oninput=()=>change(range.valueAsNumber)
    root.querySelectorAll('button').forEach(b=>b.onclick=()=>{range.value=b.dataset.angle!;change(range.valueAsNumber)})
  }
  if(step===2) root.innerHTML='<svg id="light" viewBox="0 0 540 310" role="img" aria-label="轉動手電筒，觀察照在地上的光斑"></svg>'
  if(step===3) root.innerHTML=[['台灣・台北','北半球'],['澳洲・雪梨','南半球']].map(([name,where],i)=>
    `<section class="card place"><h2>${name}<small>${where}</small></h2><div id="city${i}"></div></section>`).join('')
}

function landscape(index:number,s:number,hours:number,noon:number){
  const [top,bottom,hill,tree]=[
    ['#619ffa','#ffebcb','#83cc7e','#ffa5c7'],['#2d91f9','#a4f5ff','#49c492','#299469'],
    ['#a790ec','#ffe2a4','#eb955c','#cc5532'],['#6275c3','#b2dbff','#7cb2cd','#477ca0']
  ][s]
  const tower=index===0?'<path fill="#398099" d="M143 110h18l-2-19 3-1-2-9 3-1-2-9 3-2-2-9h-5l-2-9h-6l-1 9h-6l-2 9 3 2-2 9 3 1-2 9 3 2Z"/><path d="M152 42v20" stroke="#398099" stroke-width="2"/>':
    '<path fill="#f6f8ff" d="M113 108Q127 92 113 73Q142 78 150 107Q155 79 185 75Q172 91 175 108Z"/><path fill="#c7e8ff" d="M150 108Q152 88 136 65Q169 76 166 108Z"/>'
  return `<svg viewBox="0 0 300 132" aria-label="正午太陽高度約 ${Math.round(noon)} 度">
  <defs><linearGradient id="sky${index}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
  <path fill="url(#sky${index})" d="M0 0H300V132H0Z"/>
  <g fill="#fff" opacity=".75"><path d="M10 42q0-9 14-9a12 12 0 0 1 24 0q12 0 12 9Z"/><path d="M181 24q0-8 11-8a9 9 0 0 1 18 0q11 0 11 8Z"/></g>
  <g transform="translate(${66+30*Math.cos(noon*rad)} ${104-79*Math.sin(noon*rad)})"><circle r="22" fill="#fff6a2" opacity=".3"/><circle r="15" fill="#ffe056"/><path d="M-6 -2v2m12-2v2m-9 4q3 3 6 0" fill="none" stroke="#91442a" stroke-width="2" stroke-linecap="round"/></g>
  <path d="M0 63Q70 108 138 96T300 49V132H0Z" fill="${hill}" opacity=".55"/>${tower}
  <path d="M0 82Q176 128 300 83V132H0Z" fill="${hill}"/>
  ${[14,35,232,264,289].map((x,i)=>'<g transform="translate('+x+' '+(104-i%3*6)+')"><ellipse cy="-16" rx="14" ry="'+(21+i)+'" fill="'+tree+'"/><path d="M0 -22v28" stroke="#684459" stroke-width="3"/></g>').join('')}
  </svg>
  <div class="stats"><b class="s${s}">${icon(s)}${seasons[s]}</b>正午高度 ${Math.round(noon)}°</div>
  <div class="daylight"><span style="width:${hours/24*100}%"></span></div>
  白天約 ${duration(hours)}`
}

export function update(step:number,day:number,tilt:number,beam:number){
  if(step===1 || step===4){
    byId('value').textContent=tilt+'°'
    byId('tilt').style.setProperty('--progress',tilt/90*100+'%')
    root.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.angle)===tilt)))
    const lat=declination(day,tilt)
    const h=sunlight(25,day,tilt).hours
    const y=(v:number)=>95-90*v/24
    const curve=Array.from({length:183},(_,i)=>i*2+','+y(sunlight(25,i*2,tilt).hours)).join(' ')
    byId('result').innerHTML=step===1?
    `<p>陽光直射在<b>${Math.abs(lat)<.1?'赤道':(lat>0?'北緯':'南緯')+' '+Math.abs(lat).toFixed(1)+'°'}</b></p><p>台北的白天<b>${duration(h)}</b></p>`:
    `<p>台北的白天<b>${duration(h)}</b></p><svg class="graph" preserveAspectRatio="none" viewBox="-3 0 370 100" aria-label="台北一年中白天長度，中央虛線代表 12 小時"><path d="M0 50H364" stroke="#b6beef" stroke-dasharray="5 5"/><polyline points="${curve}" fill="none" stroke="#ffdb6e" stroke-width="4"/><circle cx="${day}" cy="${y(h)}" r="5" fill="#fff"/></svg>${ticks}`
  }
  if(step===2){
    const x=348-164*Math.sin(beam*rad),y=254-164*Math.cos(beam*rad)
    const spread=48/Math.cos(beam*rad)
    const power=Math.round(Math.cos(beam*rad)*100)
    byId('light').innerHTML=`
    <defs>
      <linearGradient id="torch" x2="0" y2="1"><stop stop-color="#afaaff"/><stop offset=".5" stop-color="#7762df"/><stop offset="1" stop-color="#493aae"/></linearGradient>
      <linearGradient id="ray" x2="0" y2="1"><stop stop-color="#fff6a8"/><stop offset="1" stop-color="#ffcf4b" stop-opacity=".4"/></linearGradient>
    </defs>
    <path d="M5 254H530" stroke="#8b9ce5" stroke-width="4" stroke-linecap="round"/>
    <path d="M348 30V254" stroke="#c2d6ff" stroke-dasharray="5 5"/>
    <g transform="translate(${x} ${y}) rotate(${-beam})">
    <path d="M-48 0 H48 L48 ${164+48*Math.tan(beam*rad)} L-48 ${164-48*Math.tan(beam*rad)}Z" fill="url(#ray)" opacity=".7"/>
    <path d="M-47 0L-40 -21L-23 -32L-23 -69Q-23 -76 -17 -76H17Q23 -76 23 -69V-32L40 -21L47 0Z" fill="url(#torch)" stroke="#c7ceff" stroke-width="2"/>
    <rect x="-47" y="-8" width="94" height="12" rx="6" fill="#fff6b4"/>
    <rect x="-12" y="-53" width="24" height="10" rx="5" fill="#ffd560"/>
    </g>
    <ellipse cx="348" cy="254" rx="${spread}" ry="10" fill="#ffcd43" opacity="${power/100}"/>
    <path d="M${348-spread} 254H${348+spread}" stroke="#fffba7" stroke-width="6" opacity="${power/100}"/>
    <g fill="#fff" font-size="19" text-anchor="middle"><text x="82" y="35">每塊地面收到</text><text x="82" y="78" font-size="34" fill="#ffda67">${power}%</text>
    <text x="348" y="293">照亮面積 ${(spread/48).toFixed(2)} 倍</text></g>`
  }
  if(step===3) [25,-34].forEach((lat,i)=>{
    const {hours,noon}=sunlight(lat,day,23.5)
    byId('city'+i).innerHTML=landscape(i,(seasonAt(day)+2*i)%4,hours,noon)
  })
}
