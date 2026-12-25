
process.env.PLAYWRIGHT_BROWSERS_PATH ||= '.local/pw-browsers'
const { chromium } = await import('playwright')
const channel=process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':'chromium')
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const origin=process.env.PREVIEW_URL || 'http://127.0.0.1:4173'
const local=path.resolve('.local/browser')
await mkdir(local,{recursive:true})
await mkdir('review',{recursive:true})
const browser=await chromium.launchPersistentContext(local,{
  channel, executablePath:process.env.CHROMIUM_PATH, headless:true,
  viewport:{width:1440,height:900},deviceScaleFactor:1,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-crash-reporter','--disable-breakpad']
})
const errors=[], checks=[]
function observe(page){
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url()+' '+r.failure()?.errorText)})
}
function passed(s){checks.push(s);console.log(s)}
try{
  const page=browser.pages()[0]
  observe(page)
  await page.addInitScript(()=>{
    window.openingAnimations=[]
    document.addEventListener('animationstart',e=>window.openingAnimations.push(e.animationName))
  })
  await page.goto(origin)
  await page.evaluate(()=>document.fonts.ready)
  const canvas=page.locator('canvas')
  await canvas.waitFor()
  await page.waitForFunction(()=>['lineup-open','headline-cut'].every(n=>window.openingAnimations.includes(n)))
  const social=['https://github.com/AkbarL090','https://www.linkedin.com/in/muhammad-akbar-iqvi-115989355/','https://www.instagram.com/akbar_iqvi/']
  for(const url of social) assert.equal(await page.locator('footer a').evaluateAll((links,target)=>links.filter(a=>a.href===target).length,url),1)
  passed('Coordinated photographic and headline entrances; three owner-confirmed social URLs')
  const hero=await page.locator('.hero').boundingBox()
  const sleep=()=>page.waitForTimeout(1200)
  const shot=name=>page.screenshot({path:'review/'+name+'.png',animations:'allow'})
  for(const [name,x,y] of [['center',.5,.5],['left',.03,.3],['right',.97,.7]]){
    await page.mouse.move(hero.x+hero.width*x,hero.y+hero.height*y)
    await sleep();await shot(name)
  }
  await page.mouse.move(1,1);await sleep();await shot('reset')
  passed('WebGL2 canvas, pointer sequence and pointer leave recorded')
  const marker=page.getByRole('button',{name:'Inspect goalkeeper 01'})
  async function markerUV(){
    return page.locator('.marker').evaluate(el=>{
      const r=el.getBoundingClientRect(), frame=el.parentElement.getBoundingClientRect()
      return [(r.x+r.width/2-frame.x)/frame.width,(r.y+r.height/2-frame.y)/frame.height]
    })
  }
  const neutral=await markerUV()
  assert.ok(Math.abs(neutral[0]-.81175)<.005 && Math.abs(neutral[1]-.44625)<.005)
  await page.mouse.move(hero.x+hero.width*.98,hero.y+hero.height*.6);await sleep()
  assert.ok(Math.abs((await markerUV())[0]-neutral[0])>.0001)
  await page.mouse.move(1,1);await sleep()
  assert.ok(Math.abs((await markerUV())[0]-neutral[0])<.001)
  await marker.focus()
  assert.equal(await marker.getAttribute('aria-expanded'),'true')
  await page.keyboard.press('Tab')
  assert.equal(await page.locator(':focus').getAttribute('href'),'/work/goalkeeper')
  await page.keyboard.press('Escape')
  assert.equal(await marker.getAttribute('aria-expanded'),'false')
  passed('Projected goalkeeper anchor, damped pointer reset, keyboard annotation and Escape')
  for(const [i,title] of ['Particle distribution','Plane fit','Polibatam team','Motion routines'].entries()){
    const link=page.locator('.work-index a').nth(i)
    await link.hover();assert.match(await page.locator('.project-preview').innerText(),new RegExp(title))
    await page.locator('.work-index a').nth((i+1)%4).focus()
    await link.focus()
    assert.match(await page.locator('.project-preview').innerText(),new RegExp(title))
  }
  await page.keyboard.press('Enter');await page.waitForURL('**/work/humanoid-motion')
  await page.goBack();await page.locator('.hero').waitFor()
  passed('Documentary previews and native round-trip case navigation')
  await page.getByRole('button',{name:'Full view'}).click()
  await sleep();await shot('full-view')
  assert.equal(await page.getByRole('button',{name:'Full view'}).getAttribute('aria-pressed'),'true')
  await page.getByRole('button',{name:'Full view'}).click()
  await page.mouse.move(1,1)
  await page.mouse.wheel(0,240);await sleep()
  assert.ok(await page.evaluate(()=>scrollY)>0);await shot('scroll')
  passed('Native scroll with scene visible')
  await page.goto(origin);await page.keyboard.press('Tab')
  assert.equal(await page.locator(':focus').innerText(),'Skip to notebook')
  await page.keyboard.press('Enter')
  await page.getByText('Read the field note',{exact:true}).focus()
  await page.keyboard.press('Enter');assert.ok(await page.locator('details').evaluate(d=>d.open))
  passed('Keyboard skip link and field note activation')
  for(const width of [360,390,430,768,1280,1366,1440,1920]){
    await page.setViewportSize({width,height:width<700?844:900})
    await page.goto(origin);await page.evaluate(()=>document.fonts.ready);await canvas.waitFor();await sleep()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const anchor=await markerUV()
    assert.ok(Math.abs(anchor[0]-.81175)<.006 && Math.abs(anchor[1]-.44625)<.006)
    await shot('width-'+width)
    if(width===1440 || width===1920){
      await page.evaluate(async()=>{await Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()}))})
      await page.screenshot({path:'review/home-'+width+'.png',fullPage:true})
    }
    passed('Layout without horizontal overflow at '+width+' px')
  }
  const year=page.locator('.journey li').first()
  const beforeTrace=await year.evaluate(el=>getComputedStyle(el,'::after').transform)
  await year.evaluate(el=>el.scrollIntoView({block:'center'}))
  await page.waitForTimeout(200)
  assert.notEqual(await year.evaluate(el=>getComputedStyle(el,'::after').transform),beforeTrace)
  passed('Journey year rule advances with native scroll')
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.emulateMedia({reducedMotion:'reduce'})
  await canvas.waitFor({state:'detached'})
  assert.ok(await page.locator('.still').evaluate(i=>i.complete && i.naturalWidth>0))
  assert.equal(await page.locator('h1 strong').first().evaluate(e=>getComputedStyle(e).animationName),'none')
  passed('Live reduced-motion preference restores photograph and removes headline animation')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await canvas.waitFor()
  await canvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await canvas.waitFor({state:'detached'})
  passed('Context loss returns to photograph')
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.startsWith('webgl')?null:original.call(this,type,...args)
    }
  })
  await page.reload();await sleep()
  assert.equal(await canvas.count(),0)
  assert.ok(await page.locator('.still').evaluate(i=>i.complete && i.naturalWidth>0))
  passed('WebGL disabled at startup retains image and text')
  const touchBrowser=await chromium.launch({channel,executablePath:process.env.CHROMIUM_PATH,headless:true})
  const mobile=await touchBrowser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1})
  const phone=await mobile.newPage();observe(phone);await phone.goto(origin);await phone.evaluate(()=>document.fonts.ready);await phone.waitForTimeout(900)
  await phone.evaluate(async()=>{await Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()}))})
  await phone.screenshot({path:'review/mobile-390.png',fullPage:true})
  assert.equal(await phone.locator('canvas').count(),0)
  await phone.getByRole('button',{name:'Inspect goalkeeper 01'}).tap()
  assert.ok(await phone.locator('#keeper-note').isVisible())
  await phone.getByRole('button',{name:'Close annotation'}).tap()
  await phone.getByRole('button',{name:'Full view'}).tap()
  assert.ok(await phone.locator('.viewport.full').count())
  const mobileAnchor=await phone.locator('.marker').evaluate(el=>{
    const frame=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect()
    return [(r.x-frame.x)/frame.width,(r.y-frame.y)/frame.height]
  })
  assert.ok(Math.abs(mobileAnchor[0]-.79)<.002 && Math.abs(mobileAnchor[1]-.45)<.002)
  await phone.getByRole('link',{name:'Work',exact:true}).tap()
  assert.equal(new URL(phone.url()).hash,'#work')
  await phone.goto(origin+'/work/goalkeeper')
  await phone.locator('.pitch-control').tap({position:{x:35,y:50}})
  assert.notEqual(await phone.getByLabel('Ball across field').inputValue(),'156')
  await touchBrowser.close()
  passed('Touch photo control and Work navigation at 390 px')
  for(const slug of ['goalkeeper','localization','surface-inclination','smorphi','humanoid-motion','robo-soccer-arena']){
    await page.setViewportSize({width:1440,height:900})
    await page.goto(origin+'/work/'+slug)
    await page.locator('.case-lead').waitFor()
    await page.evaluate(async()=>{await document.fonts.ready; await Promise.all(Array.from(document.images,i=>i.decode()))})
    await page.screenshot({path:'review/case-'+slug+'.png',fullPage:true})
    if(slug==='goalkeeper'){
      await page.getByLabel('Keeper advance').press('End')
      assert.match(await page.locator('.readout').innerText(),/Retreat/)
      await page.getByRole('button',{name:'Seek to 00:09'}).click()
      await page.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-9)<1)
      await page.locator('video').evaluate(async v=>{await v.play()})
      await page.waitForFunction(()=>document.querySelector('video').currentTime>9.2)
    }
    if(slug==='localization'){
      await page.getByRole('button',{name:'Play sequence'}).click()
      await page.waitForFunction(()=>document.querySelector('button[aria-pressed=true]')?.textContent==='Resample poses')
    }
    if(slug==='surface-inclination'){
      await page.getByLabel('Surface angle').press('End')
      assert.match(await page.locator('.readout').innerText(),/55°/)
      await page.getByRole('button',{name:'Raw returns'}).click()
      assert.match(await page.locator('.method').innerText(),/Dense returns/)
    }
    await page.setViewportSize({width:360,height:800})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    passed('Case route, evidence and mobile layout: '+slug)
  }
  passed('Keeper retreat, video seek/playback, localization sequence and surface controls')
  assert.deepEqual(errors,[])
  passed('No page errors, console errors or failed asset requests observed')
  await writeFile('review/results.json',JSON.stringify({browser:browser.browser().version(),checks,errors},null,2))
} finally {await browser.close()}


