import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const docs=JSON.parse(readFileSync('studio-src/seed.json'))
const experience=JSON.parse(readFileSync('studio-src/experience.json'))
const credentials=JSON.parse(readFileSync('studio-src/credentials.json')).filter(item=>!item.hidden)
const milestones=JSON.parse(readFileSync('studio-src/journey.json')).map(item=>({...item,
 documents:credentials.filter(record=>record.journey?._ref===item._id).map(record=>({...record,preview:record.sourceFile,download:record.sourceFile,attachments:record.attachments?.map(file=>({...file,preview:file.sourceFile,download:file.sourceFile}))}))
}))
const projects=docs.filter(d=>d._type==='portfolioProject')
for(const project of projects) {
 assert.ok(project.cover,project.title+' needs a cover')
 if(project.cover.startsWith('/')) assert.ok(readFileSync(project.cover.slice(1)).length>0,project.title+' cover must exist')
}
const browser=await chromium.launch({channel:'chrome'})
try{
 const securityPage=await browser.newPage();
 await securityPage.route('**/api/content',route=>route.fulfill({json:{experience,projects,milestones}}));
 await securityPage.goto('http://localhost:8000/');
 await securityPage.waitForFunction(()=>typeof safe==='function');
 const policy=await securityPage.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
 assert.ok(policy.includes("script-src 'self'"));
 assert.ok(policy.includes("object-src 'none'"));
 assert.ok(!policy.includes("unsafe-inline"));
 const urls=await securityPage.evaluate(()=>[
  safe('javascript:alert(1)'),
  safe('data:text/html,unsafe'),
  safe('https://user@example.com/'),
  safe('http://example.com/'),
  safe(null),
  safe('/assets/rir-icon.png'),
  safe('https://example.com/')
 ]);
 assert.deepEqual(urls,['','','','','','http://localhost:8000/assets/rir-icon.png','https://example.com/']);
 await securityPage.close();
 for(const width of [320,390,620,768,1024,1280,1920]){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:width>=1280?'no-preference':'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7000)
  await p.route('**/api/content',route=>route.fulfill({json:{experience,projects,milestones,albums:[{
   _id:'gallery-demo',title:'FYDP Expo',date:'2026-05-07',description:'Photographs from the showcase.',
   photos:[{_key:'lectern',image:'/assets/rir-icon.png',altText:'At the lectern',caption:'Speaking at the expo.'}]
  }],pages:docs.filter(d=>d._type==='portfolioPage')}}))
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
  await p.waitForURL('**/projects/#category-Research')
  await p.waitForSelector('#cards .feature')
  assert.equal(await p.locator('#cards button').count(),projects.filter(x=>x.category==='Research').length)
  await p.locator('.filter').first().click()
  assert.equal(await p.locator('#cards button').count(),projects.length)
  await p.goBack()
  await p.locator('#features button').first().click()
  assert.ok(await p.locator('dialog').isVisible())
  await p.goto('http://localhost:8000/journey/')
  assert.equal(await p.locator('.journey-card').count(),milestones.length)
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+'px journey overflow')
  await p.locator('[data-milestone="journey-wisp-dc"]').click()
  assert.equal(await p.getByRole('link',{name:'Visit HEC NRPU project website'}).getAttribute('href'),'https://greendatacenter.vercel.app/')
  await p.keyboard.press('Escape')
  await p.locator('[data-milestone="journey-rsi"]').click()
  assert.equal(await p.locator('.journey-documents details').count(),1)
  await p.locator('.journey-documents summary').click()
  assert.equal(await p.locator('.journey-documents img').count(),2)
  assert.equal(await p.locator('.journey-documents a[download]').count(),2)
  await p.locator('.journey-documents img[src$="rs-completion-v2.webp"]').waitFor({state:'visible'})
  await p.keyboard.press('Escape')
  await p.getByRole('button',{name:/Joined NC4SCM/}).click()
  assert.equal(await p.getByRole('link',{name:'GCGC 2027 conference'}).getAttribute('href'),'https://gcgc.nc4scm.com/')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('dialog').isVisible(),false)
  await p.goto('http://localhost:8000/gallery/')
  await p.getByRole('button',{name:'Enlarge photo: At the lectern'}).click()
  assert.ok(await p.getByRole('dialog').getByText('Speaking at the expo.').isVisible())
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+'px gallery overflow')
  await p.goto('http://localhost:8000/contact/')
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+'px contact overflow')
  const topic=p.locator('#topic-trigger')
  await topic.focus()
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  assert.equal(await p.locator('#topic-select').inputValue(),'Invite me for a talk')
  let submitted
  await p.route('https://api.web3forms.com/submit',route=>{
   submitted=route.request().postDataJSON()
   return (async()=>{
    if(width===320)await new Promise(resolve=>setTimeout(resolve,16000))
    return route.fulfill({json:{success:'true'}})
   })()
  })
  await p.locator('input[name="name"]').fill('Layout test')
  await p.locator('input[name="email"]').fill('visitor@example.com')
  await p.locator('textarea[name="message"]').fill('Checking the contact form.')
  await p.locator('#contact-form button[type="submit"]').click()
  await p.getByText('Your message was sent. Thank you!',{exact:true}).waitFor({timeout:25000})
  assert.equal(submitted.email,'visitor@example.com')
  assert.equal(submitted.subject,'Portfolio enquiry · Invite me for a talk')
  await p.unroute('https://api.web3forms.com/submit')
  await p.route('https://api.web3forms.com/submit',route=>route.fulfill({status:500,json:{success:false}}))
  await p.locator('input[name="name"]').fill('Layout test')
  await p.locator('input[name="email"]').fill('visitor@example.com')
  await p.locator('textarea[name="message"]').fill('Keep this message after a failed send.')
  await p.locator('#contact-form button[type="submit"]').click()
  await p.getByText('We couldn’t confirm delivery. Your message may still arrive. Please wait a few minutes before trying again, or use the email link below.',{exact:true}).waitFor()
  assert.equal(await p.locator('textarea[name="message"]').inputValue(),'Keep this message after a failed send.')
  assert.equal(await p.locator('#contact-form button[type="submit"]').isEnabled(),true)
  await p.locator('.business-card-preview[data-side="front"]').click()
  assert.ok(await p.getByRole('dialog').getByText('Business card front').isVisible())
  await p.keyboard.press('Escape')
  await p.locator('.business-card-preview[data-side="back"]').click()
  assert.ok(await p.getByRole('dialog').getByText('Business card back').isVisible())
  await p.keyboard.press('Escape')
  const [businessCard]=await Promise.all([p.waitForEvent('download'),p.locator('#business-card-download').click()])
  assert.equal(readFileSync(await businessCard.path()).subarray(0,4).toString(),'%PDF')
  assert.equal(await p.locator('meta[property="og:image"]').getAttribute('content'),'https://raaziareshamwala.com/assets/social-preview-v6.jpg')
  await p.goto('http://localhost:8000/certifications/')
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+'px certifications overflow')
  await p.locator('#credential-search').fill('RS International')
  assert.equal(await p.locator('.credential:visible').count(),1)
  assert.equal(await p.locator('.credential:visible a[download]').count(),2)
  await p.locator('#credential-search').fill('Q5V3JG7JD6M7')
  assert.equal(await p.locator('.credential:visible').count(),1)
  assert.equal(await p.locator('.credential:visible a').filter({hasText:'Verify credential'}).getAttribute('href'),'https://coursera.org/verify/professional-cert/Q5V3JG7JD6M7')
  assert.deepEqual(errors,[])
  const sitemap=await p.request.get('http://localhost:8000/sitemap.xml')
  assert.ok((await sitemap.text()).includes('https://raaziareshamwala.com/projects/'))
  const aiIndex=await p.request.get('http://localhost:8000/llms.txt')
  const alias=await p.request.get('http://localhost:8000/llm.txt')
  const aiSummary=await p.request.get('http://localhost:8000/llm.md')
  const robots=await p.request.get('http://localhost:8000/robots.txt')
  assert.equal(await aiIndex.text(),await alias.text())
  assert.ok((await aiSummary.text()).includes('10.1007/s43681-026-01203-2'))
  assert.ok((await robots.text()).includes('User-agent: OAI-SearchBot'))
  assert.ok((await robots.text()).includes('Sitemap: https://raaziareshamwala.com/sitemap.xml'))
  assert.ok((await sitemap.text()).includes('https://raaziareshamwala.com/applied-ai/'))
  console.log('Passed at '+width+'px')
  await p.close()
 }
 const sizes=[320,360,390,430,540,620,768,820,1024,1280,1440,1920,2560].map(width=>({width,height:900}))
 sizes.push({width:568,height:320},{width:844,height:390})
 for(const viewport of sizes){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'})
  await page.route('**/api/content',route=>route.fulfill({json:{experience,projects,milestones}}))
  for(const route of ['/','/projects/','/journey/','/gallery/','/certifications/','/contact/','/web-development/','/research-websites/','/applied-ai/']){
   await page.goto('http://localhost:8000'+route)
   await page.locator('main').waitFor({state:'visible'})
   await page.evaluate(()=>document.fonts.ready)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow at '+viewport.width+'×'+viewport.height)
  }
  await page.close()
  console.log('All nine pages passed layout checks at '+viewport.width+'×'+viewport.height)
 }
} finally {await browser.close()}
