import * as T from 'three'
import {feature} from 'topojson-client'
import map from 'world-atlas/land-110m.json'
import type {Topology,GeometryCollection} from 'topojson-specification'
import {rad} from './solar.ts'

function texture(){
  const image=document.createElement('canvas')
  image.width=2048;image.height=1024
  const c=image.getContext('2d')!
  c.scale(2048/360,1024/180)
  const sea=c.createLinearGradient(0,0,0,180)
  ;['#5fe3ff','#258fff','#1682fa','#26b8ff','#2177ea'].forEach((col,i)=>sea.addColorStop(i/4,col))
  c.fillStyle=sea;c.fillRect(0,0,360,180)
  const land=c.createLinearGradient(0,0,0,180)
  ;['#faffff','#7ddc9b','#bce772','#41d980','#b8e978','#66d694','#faffff'].forEach((col,i)=>land.addColorStop(i/6,col))
  const data=feature(map as unknown as Topology,map.objects.land as unknown as GeometryCollection)
  c.lineJoin='round'
  for(const f of data.features){
    if(f.geometry.type!=='MultiPolygon'&&f.geometry.type!=='Polygon') continue
    for(const poly of f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]){
      c.beginPath()
      for(const ring of poly){
        ring.forEach(([x,y],i)=>i?c.lineTo(x+180,90-y):c.moveTo(x+180,90-y));c.closePath()
      }
      c.strokeStyle='#38d8da';c.lineWidth=1.7;c.stroke()
      c.fillStyle=land;c.fill('evenodd')
      c.strokeStyle='#adf395';c.lineWidth=.38;c.stroke()
    }
  }
  // Short arcs of cloud and polar ice.
  let seed=215
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<80;i++){
    const x=rnd()*360,y=24+rnd()*132
    c.save();c.translate(x,y);c.rotate((rnd()-.5)*.75)
    c.fillStyle='rgba(255,255,255,.76)'
    c.beginPath()
    for(let j=0;j<5;j++){
      const a=rnd()*16,b=rnd()*2
      c.moveTo(a+6,b);c.ellipse(a,b,rnd()*5+1,rnd()*1.8+.45,0,0,Math.PI*2)
    }
    c.fill();c.restore()
  }
  c.fillStyle='#eaffff'
  for(let x=0;x<360;x++){c.fillRect(x,0,1,11+rnd()*3);c.fillRect(x,162+rnd()*3,1,22)}
  return image
}

export function globe(canvas:HTMLCanvasElement){
  const map=texture()
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
  if(!gl) return software(canvas,map)
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=3
  const light=new T.Vector3()
  const mat=new T.ShaderMaterial({
    uniforms:{surface:{value:new T.CanvasTexture(map)}, sun:{value:light}},
    vertexShader:`varying vec2 tex; varying vec3 N;
    void main(){tex=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D surface; uniform vec3 sun;
    varying vec2 tex; varying vec3 N;
    void main(){
      vec3 n=normalize(N);
      float day=dot(n,sun);
      vec3 color=texture2D(surface,tex).rgb;
      vec3 night=color*vec3(.16,.24,.48)+vec3(.02,.035,.12);
      vec3 lit=color*(.83+.26*max(0.,day));
      vec3 surfaceColor=mix(night,lit,smoothstep(-.19,.15,day));
      float edge=pow(1.-max(0.,n.z),2.8);
      gl_FragColor=vec4(surfaceColor+vec3(.35,.8,1.)*edge,1.);
    }`
  })
  const sphere=new T.Mesh(new T.SphereGeometry(1,96,64),mat)
  scene.add(sphere)
  return function draw(size:number,tilt:number,elevation:number,angle:number,spin:number){
    const resolution=Math.min(900,Math.round(size*Math.min(2,devicePixelRatio)))
    if(canvas.width!==resolution) renderer.setSize(resolution,resolution,false)
    sphere.rotation.set(elevation,-Math.PI/2-121*rad+spin,tilt*rad,'XZY')
    light.set(-Math.cos(angle),-Math.sin(angle)*Math.sin(elevation),Math.sin(angle)*Math.cos(elevation))
    renderer.render(scene,camera)
  }
}

// CPU sphere for browsers that have disabled WebGL.
function software(canvas:HTMLCanvasElement,map:HTMLCanvasElement){
  const c=canvas.getContext('2d')!
  const src=map.getContext('2d')!.getImageData(0,0,map.width,map.height).data
  const size=canvas.width=canvas.height=300
  const pixels=c.createImageData(size,size),p=new T.Vector3()
  return (_size:number,tilt:number,el:number,angle:number,spin:number)=>{
    const inv=new T.Quaternion().setFromEuler(new T.Euler(el,-Math.PI/2-121*rad+spin,tilt*rad,'XZY')).invert()
    for(let i=0;i<size*size;i++){
      const x=(i%size+.5)/150-1,y=1-(Math.floor(i/size)+.5)/150,z=Math.sqrt(1-x*x-y*y)
      if(!Number.isFinite(z))continue
      p.set(x,y,z).applyQuaternion(inv)
      const u=Math.floor((Math.atan2(-p.z,p.x)/Math.PI+1)*1024)%2048,v=Math.min(1023,Math.floor(Math.acos(p.y)/Math.PI*1024))
      const dot=-x*Math.cos(angle)+Math.sin(angle)*(z*Math.cos(el)-y*Math.sin(el))
      const day=Math.max(0,Math.min(1,.5+dot*3))
      for(let j=0;j<3;j++)pixels.data[4*i+j]=src[(v*2048+u)*4+j]*(.2+.12*j+.64*day)+Math.pow(1-z,3)*125
      pixels.data[4*i+3]=255
    }
    c.putImageData(pixels,0,0)
  }
}
