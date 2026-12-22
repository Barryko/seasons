export function sky(canvas:HTMLCanvasElement) {
  const width=innerWidth, height=innerHeight
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=width*scale; canvas.height=height*scale
  const c=canvas.getContext('2d')!
  c.scale(scale,scale)
  let seed=372
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const a=Array.from({length:65536},rand)
  function noise(x:number,y:number){
    const i=Math.floor(x),j=Math.floor(y)
    const f=x-i, g=y-j, u=f*f*(3-2*f),v=g*g*(3-2*g)
    const at=(p:number,q:number)=>a[(p+q*256)&65535]
    return ((1-u)*at(i,j)+u*at(i+1,j))*(1-v)+((1-u)*at(i,j+1)+u*at(i+1,j+1))*v
  }
  // Layered wisps of dust behind the orbit.
  const layer=document.createElement('canvas')
  const w=layer.width=Math.ceil(width/2),h=layer.height=Math.ceil(height/2)
  const ctx=layer.getContext('2d')!, pixels=ctx.createImageData(w,h)
  for(let i=0;i<w*h;i++){
    const x=i%w/w, y=Math.floor(i/w)/h
    let dust=0
    for(let k=1;k<160;k*=2) dust+=(noise(x*6*k,y*4*k)-.47)/k**.63
    const band=Math.exp(-(((y+x*.58-.82+dust*.21)/.26)**2))*(.55+dust)
    const glow=Math.max(0,band)*(.35+Math.abs(x-.5)*1.8)
    const halo=Math.exp(-((x-.5)**2+(y-.52)**2)*6)
    const purple=(1-x)**2
    pixels.data.set([7+halo*7+glow*(12+66*purple),12+halo*10+glow*(44-16*purple),37+halo*33+glow*99,255],4*i)
  }
  ctx.putImageData(pixels,0,0); c.drawImage(layer,0,0,width,height)
  for(let i=0;i<width*height/475;i++){
    const x=rand()*width,y=rand()*height,r=.3+rand()**6*1.25
    c.globalAlpha=.22+rand()*.75
    c.fillStyle=i%7===0?'#ffe291':i%2?'#90c4ff':'#fff'
    if(r>1){c.shadowBlur=6;c.shadowColor=c.fillStyle}
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.shadowBlur=0
  }
  for(const [x,y,r] of [[.06,.29,5],[.18,.19,7],[.12,.62,4],[.82,.22,6],[.92,.31,4],[.85,.8,5],[.94,.66,8],[.29,.67,5],[.68,.39,4],[.36,.32,3]]){
    c.save();c.translate(x*width,y*height);c.scale(r,r)
    c.globalAlpha=.92;c.fillStyle=r>5?'#ffe298':'#aaeaff'
    c.shadowBlur=12;c.shadowColor=c.fillStyle
    c.fill(new Path2D('M0 -1.35 Q.12 -.08 1 0 Q.12 .08 0 1.35 Q-.12 .08 -1 0 Q-.12 -.08 0 -1.35'))
    c.restore()
  }
  for(const [x,y,len] of [[.13,.36,94],[.83,.33,128],[.74,.74,58]]){
    c.save();c.translate(x*width,y*height);c.rotate(-.46)
    c.globalAlpha=.8
    const g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,'#d2f5ff');g.addColorStop(.12,'#7cb9ff');g.addColorStop(1,'transparent')
    c.fillStyle=g;c.shadowBlur=8;c.shadowColor='#54c3ff'
    c.beginPath();c.moveTo(0,-1.5);c.lineTo(len,0);c.lineTo(0,1.5);c.fill()
    c.restore()
  }
}
