import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.review',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try {
for(const [width,height] of [[1440,900],[390,844],[1024,768],[768,1024],[1280,720],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.goto(process.argv[2]||'http://localhost:5173/',{waitUntil:'networkidle'})
 await page.evaluate(()=>document.fonts.ready)
 for(let i=0;i<5;i++){
   await page.waitForTimeout(130)
   await page.screenshot({path:'.review/'+width+'-'+i+'.png',fullPage:true})
   const bounds=await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight])
   console.log(width,i,bounds)
   if(errors.length)throw Error(errors.join(' '))
   if(i===0){
     const orbit=await page.locator('#scene').boundingBox()
     const ball=await page.locator('#earth').boundingBox()
     await page.mouse.move(ball.x+ball.width/2,ball.y+ball.height/2)
     await page.mouse.down()
     await page.mouse.move(orbit.x+orbit.width/2,orbit.y+orbit.height*.18,{steps:4})
     await page.mouse.up()
     await page.waitForTimeout(150)
     assert.match(await page.locator('#readout').innerText(),/9 月/)
     await page.locator('.stop.s3').tap({timeout:2500})
     await page.waitForTimeout(120)
     assert.match(await page.locator('#readout').innerText(),/12 月/)
     await page.locator('#play').tap()
     await page.waitForTimeout(300)
     await page.locator('#play').tap()
     assert.notEqual(await page.locator('#time').inputValue(),'353.5')
     await page.locator('#months button').nth(5).tap()
   }
   if(i===2){
     await page.locator('#beam').press('Home')
     await page.waitForTimeout(150)
     assert.match(await page.locator('#light').textContent(),/100%/)
     await page.locator('#beam').press('End')
     await page.waitForTimeout(150)
     assert.match(await page.locator('#light').textContent(),/34%/)
   }
   if(i===4||i===1){
     await page.locator('[data-angle="0"]').tap()
     await page.waitForTimeout(100)
     assert.match(await page.locator('#result').innerText(),/12 小時 0 分/)
   }
   await page.locator('#next').tap({timeout:2000})
 }
 await page.locator('#info').tap()
 await page.locator('#close').tap()
 await page.close()
}
assert.deepEqual(errors,[])
} finally{await browser.close()}
