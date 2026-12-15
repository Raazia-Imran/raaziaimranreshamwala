import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const docs=JSON.parse(readFileSync('studio-src/seed.json'))
const experience=JSON.parse(readFileSync('studio-src/experience.json'))
const projects=docs.filter(d=>d._type==='portfolioProject')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const width of [320,390,620,768,1024,1280,1920]){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:width>=1280?'no-preference':'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7000)
  await p.route('**/api/content',route=>route.fulfill({json:{experience,projects,pages:docs.filter(d=>d._type==='portfolioPage')}}))
  await p.goto('http://localhost:8000/')
  await p.waitForSelector('#features button')
  await p.waitForSelector('#silk',{state:'detached'})
  assert.equal(await p.locator('#features button').count(),experience.collections.reduce((n,g)=>n+g.projects.length,0))
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+'px overflow')
  const portrait=await p.locator('.portrait-stage img').getAttribute('src')
  await p.locator('#role-switch button').last().click()
  assert.equal(await p.locator('.portrait-stage img').getAttribute('src'),portrait)
  assert.equal(await p.locator('a[download]').count(),2)
  await p.getByRole('button',{name:'React',exact:true}).click()
  assert.equal(await p.locator('#stack-cards .feature').count(),projects.filter(x=>x.technologies?.includes('React')).length)
  await p.getByRole('button',{name:'Research & AI',exact:true}).click()
  assert.ok(await p.locator('#stack-cards .feature').count()>1)
  await p.locator('#clear-stack').click()
  assert.equal(await p.locator('#stack-results').isVisible(),false)
  assert.ok(await p.locator('.lab').count())
  for(const button of await p.locator('.door').all()){
   await button.click()
   await p.locator('.open .shut').click()
  }
  for(const link of await p.locator('a[download]').all()){
   const [file]=await Promise.all([p.waitForEvent('download'),link.click()])
   assert.equal((await file.failure()),null)
   assert.equal(readFileSync(await file.path()).subarray(0,4).toString(),'%PDF')
  }
  await p.locator('.door').last().click()
  await p.locator('.open .inside a').click()
  await p.waitForURL('**/projects/?category=Research')
  await p.waitForSelector('#cards .feature')
  assert.equal(await p.locator('#cards button').count(),projects.filter(x=>x.category==='Research').length)
  await p.locator('.filter').first().click()
  assert.equal(await p.locator('#cards button').count(),projects.length)
  await p.goBack()
  await p.locator('#features button').first().click()
  assert.ok(await p.locator('dialog').isVisible())
  assert.deepEqual(errors,[])
  const sitemap=await p.request.get('http://localhost:8000/sitemap.xml')
  assert.ok((await sitemap.text()).includes('https://raaziaimranreshamwala.pages.dev/projects/'))
  console.log('Passed at '+width+'px')
  await p.close()
 }
} finally {await browser.close()}
