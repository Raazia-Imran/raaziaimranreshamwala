'use strict';
function appendCredentialFiles(container,record){
 const attachments=record.attachments?.length?record.attachments:[{title:record.title,preview:record.preview,download:record.download}];
 for(const attachment of attachments){
  if(record.attachments?.length)container.append(el('h4','',attachment.title));
  if(safe(attachment.preview)){
   const image=el('img','credential-preview');image.alt=attachment.title||record.title;image.loading='lazy';
   container.addEventListener('toggle',()=>{if(container.open&&!image.hasAttribute('src'))image.src=safe(attachment.preview)});
   container.append(image);
  }
  if(safe(attachment.download)){
   const download=link('Download '+(attachment.title||'certificate'),attachment.download);
   download.className='underlink';download.download='';container.append(download);
  }
 }
}
const id = key => document.getElementById(key);
const dialog = id('project-dialog');
const search = id('query');
const groups = ['All','Software','Technical','Research','Freelance','Community'];
const defaults = [
 {label:'GitHub',url:'https://github.com/Raazia-Imran'},
 {label:'LinkedIn',url:'https://www.linkedin.com/in/raazia-imran-reshamwala/'},
 {label:'Google Scholar',url:'https://scholar.google.com/citations?user=vpdse3sAAAAJ'}
];
const defaultSettings = Object.freeze({contactService:'web3forms',web3formsKey:'e68b1487-df22-4b05-912d-e4969f078386',email:'raaziaimran2024@gmail.com'});
let settings = {...defaultSettings}, photos = [], albums = [], journeyItems = journeyDefaults, catalog = projects;
let journeyFilter = 'All';
const journeyGroups = ['All','Experience','Leadership','Research','Awards','Education'];
function projectAnchor(item){return item._id||(typeof projectIdsByTitle!=='undefined'&&Object.hasOwn(projectIdsByTitle,item.title)?projectIdsByTitle[item.title]:null)||'project-'+item.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');}
const categoryHash=location.hash.startsWith('#category-')?location.hash.slice(10):null;
let group = categoryHash||new URLSearchParams(location.search).get('category');
if (!groups.includes(group)) group = 'All';
function el(tag, cls, text) {
 const node = document.createElement(tag);
 if(cls) node.className=cls;
 if(text) node.textContent=text;
 return node;
}
function safe(url) {
 if(typeof url!=='string'||!url.trim())return '';
 try {
  const parsed=new URL(url,location.origin);
  if(parsed.username||parsed.password)return '';
  if(parsed.protocol==='https:'||(parsed.protocol==='http:'&&parsed.origin===location.origin))return parsed.href;
 }catch{/* Invalid content URLs are rejected. */}
 return '';
}
function link(label,url) {
 const anchor=el('a','',label);
 const href=safe(url);
 if(href)anchor.href=href;
 return anchor;
}
function img(src,alt){
 const image=el('img');
 const source=safe(src);
 if(source)image.src=source;
 image.alt=alt||'';
 image.loading='lazy';
 return image;
}
function show(item,isPhoto=false){
 dialog.classList.toggle('business-card-dialog',Boolean(item.businessCard));
 id('dialog-category').textContent=[item.category,item.type].filter(Boolean).join(' / ');
 id('dialog-title').textContent=item.title;
 id('dialog-copy').textContent=[item.description||item.caption,item.status].filter(Boolean).join(' ');
 id('dialog-tools').textContent=(item.technologies||[]).join(' · ');
 dialog.querySelector('.photo')?.remove();
 dialog.querySelector('.journey-documents')?.remove();
 const src=isPhoto?item.image:item.cover;
 if(safe(src)){const image=img(src,item.altText||item.title);image.className='photo';id('dialog-copy').before(image)}
 const links=id('dialog-links');links.replaceChildren();
 for(const [label,url] of [['Read paper (DOI)',item.doi],['Visit live project',item.live!==item.doi && item.live],['GitHub',item.github],['Related repository',item.relatedGithub]]){
  if(safe(url))links.append(link(label,url));
 }
 for(const entry of item.links||[])if(safe(entry.url))links.append(link(entry.label,entry.url));
 appendJourneyDocuments(item.documents);
 if(item.project){const related=catalog.find(project=>project.title===item.project);links.append(link(item.project,'/projects/#'+projectAnchor(related||{title:item.project})));}
 if(!dialog.open)dialog.showModal();
}
function appendJourneyDocuments(documents){
 if(!Array.isArray(documents)||!documents.length){return;}
 const section=el('section','journey-documents');
 section.append(el('h3','','Certificates & supporting documents'));
 for(const document of documents){
  const details=el('details','credential-details');
  details.append(el('summary','',document.title));
  if(document.note)details.append(el('p','',document.note));
  if(document.skills?.length)details.append(el('p','','Skills · '+document.skills.join(' · ')));
  if(document.credentialId)details.append(el('p','','Credential ID '+document.credentialId));
  appendCredentialFiles(details,document);
  if(safe(document.url))details.append(link('Verify credential',document.url));
  section.append(details);
 }
 id('dialog-links').before(section);
}
function card(item,isPhoto=false){
 const b=el('button','feature');b.type='button';b.setAttribute('aria-haspopup','dialog');
 const art=el('span','art-card'),src=isPhoto?item.image:item.cover;
 if(safe(src))art.append(img(src,item.altText||item.title+(isPhoto?'':' — '+(item.type||'project')+' cover')));else{
 const tile=el('span','cover-type',item.title.split(/\s/).slice(0,3).map(w=>w[0]).join('').toUpperCase());
 tile.style.setProperty('--tile',['#c9b5e8','#f1b4c9','#e6eaa0','#b5d8d3'][(item.priority||0)%4]);art.append(tile)}
 art.append(el('span','art-label',item.category||'Gallery'));
 const detail=isPhoto?[item.caption,item.date].filter(Boolean).join(' · '):(item.type||'');
 b.append(art,el('span','card-name',item.title),el('span','feature-type',detail));
 b.onclick=()=>show(item,isPhoto);return b;
}
const collectionDiscoveryPages={research:'/applied-ai/',development:'/web-development/',delivered:'/research-websites/'};
function render(){
 const ordered=[...catalog].sort((a,b)=>(a.priority??999)-(b.priority??999));
 if(id('features')) {highlights(ordered);renderStack(ordered)}
 if(search){
  const q=search.value.trim().toLowerCase();
  const matches=ordered.filter(x=>(group==='All'||group===x.category||(group==='Software'&&['Freelance','Technical'].includes(x.category)))&&[x.title,x.type,x.description,...(x.technologies||[])].join(' ').toLowerCase().includes(q));
  id('count').textContent=matches.length+' projects';
  id('cards').replaceChildren(...matches.map(x=>{const node=card(x);node.id=projectAnchor(x);return node;}));
  id('filters').replaceChildren(...groups.map(g=>{const b=el('button','filter',g);b.setAttribute('aria-pressed',String(group===g));b.onclick=()=>{group=g;const u=new URL(location.href);u.searchParams.delete('category');u.hash=g==='All'?'':'category-'+g;history.replaceState(null,'',u);render()};return b}));
 }
 if(id('gallery-items'))renderGallery();
 if(id('journey-road')){renderJourneyFilters();renderJourney();}
 for(const container of document.querySelectorAll('.social-links')){
  container.replaceChildren(...((Array.isArray(settings.socials)&&settings.socials.length)?settings.socials:defaults).filter(x=>safe(x.url)).map(x=>{
   const a=link(x.label,x.url),icons={'github':'github','linkedin':'linkedin','google scholar':'scholar','orcid':'orcid','ieee':'ieee'},icon=icons[x.label.toLowerCase()];
   if(icon){a.replaceChildren(img('/assets/social/'+icon+'.svg',x.label));a.title=x.label}return a
  }));
 }
}
function gmail(){return 'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(settings.email||'raaziaimran2024@gmail.com')}
function applySettings(){
 for(const [key,sel] of [['heroBio','.hero-bio'],['aboutIntro','.about-copy>p:nth-of-type(2)'],['aboutBody','.about-copy>p:nth-of-type(3)']]){
 const node=document.querySelector(sel);if(node&&settings[key])node.textContent=settings[key]}
 for(const [key,selector] of [['heroImage','.portrait-stage img'],['aboutImage','.photo-frame img']]){
  const node=document.querySelector(selector),source=safe(settings[key]);
  if(node&&source)node.src=source;
 }
 const community=document.querySelector('.community-body');if(community&&settings.communityItems)community.replaceChildren(...settings.communityItems.map(x=>{const a=el('article');a.append(el('h3','',x.title),el('p','',x.description));return a}));
 if(id('gmail')){id('gmail').href=gmail();id('contact-form').querySelector('button[type=submit]').textContent='Send message'}
}
search?.addEventListener('input',render);
id('dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
id('contact-form')?.addEventListener('submit',async event=>{
 event.preventDefault();
 const form=event.currentTarget;
 const data=new FormData(form);
 if(data.get('_honey'))return;
 const name=data.get('name'),email=data.get('email'),topic=data.get('topic'),message=data.get('message');
 if(typeof name!=='string'||typeof email!=='string'||typeof topic!=='string'||typeof message!=='string')return;
 const button=form.querySelector('button[type=submit]');
 const status=id('form-status');
 button.disabled=true;
 status.textContent='Sending your message…';
 const slowNotice=setTimeout(()=>{
  status.textContent='Still waiting for confirmation. Please keep this page open; email delivery can take a few minutes.';
 },12000);
 try{
  const recipient=settings.email||'raaziaimran2024@gmail.com';
  let endpoint='https://formsubmit.co/ajax/'+encodeURIComponent(recipient);
  let payload={name,email,topic,message,_subject:'Portfolio enquiry · '+topic,_template:'table',_url:location.origin+'/contact/'};
  if(settings.contactService==='web3forms'&&settings.web3formsKey){
   endpoint='https://api.web3forms.com/submit';
   payload={name,email,topic,message,botcheck:false,access_key:settings.web3formsKey,subject:'Portfolio enquiry · '+topic};
  }
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(120000)});
  const result=await response.json();
  if(!response.ok||![true,'true'].includes(result.success))throw new Error('Delivery unconfirmed');
  status.textContent='Your message was sent. Thank you!';
  form.reset();
  id('topic-select')?.dispatchEvent(new Event('change'));
 }catch{
  status.textContent='We couldn’t confirm delivery. Your message may still arrive. Please wait a few minutes before trying again, or use the email link below.';
 }finally{
  clearTimeout(slowNotice);
  button.disabled=false;
 }
});

function setupTopicPicker(prefix='topic',symbols=['⌘','▱','◈','☕']){
 const select=id(prefix+'-select'),picker=id(prefix+'-picker'),trigger=id(prefix+'-trigger'),menu=id(prefix+'-options');
 if(!select||!picker||!trigger||!menu)return;
 let options=[];
 function renderOptions(){
 menu.replaceChildren();
 options=[...select.options].map((option,index)=>{
  const button=el('button','topic-option');button.type='button';button.tabIndex=-1;button.setAttribute('role','option');button.dataset.value=option.value;
  const bubble=el('span','topic-option-bubble',symbols[index]||'✳');bubble.setAttribute('aria-hidden','true');
  const label=el('span','topic-option-label',option.textContent);
  const check=el('span','topic-option-check','✓');check.setAttribute('aria-hidden','true');
  button.append(bubble,label,check);
  button.addEventListener('click',()=>choose(option.value));
  button.addEventListener('keydown',e=>{
   const current=options.indexOf(button);let next=null;
   if(e.key==='ArrowDown')next=(current+1)%options.length;
   else if(e.key==='ArrowUp')next=(current-1+options.length)%options.length;
   else if(e.key==='Home')next=0;
   else if(e.key==='End')next=options.length-1;
   else if(e.key==='Escape'){e.preventDefault();close(true);return}
   else if(e.key==='Tab'){close(false);return}
   if(next!==null){e.preventDefault();options[next].focus()}
  });
  menu.append(button);return button;
 });
 sync();
 }
 function sync(){
  const chosen=[...select.options].find(o=>o.value===select.value)||select.options[0];
  trigger.querySelector('.topic-current').textContent=chosen.textContent;
  trigger.querySelector('.topic-trigger-bubble').textContent=symbols[chosen.index]||'✳';
  options.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===select.value)));
 }
 function open(focus='selected'){
  menu.hidden=false;picker.classList.add('is-open');trigger.setAttribute('aria-expanded','true');
  let target=options.find(b=>b.dataset.value===select.value)||options[0];
   if(focus==='last')target=options.at(-1);
   if(focus==='first')target=options[0];
  target?.focus();
 }
 function close(returnFocus=false){
  menu.hidden=true;picker.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');
  if(returnFocus)trigger.focus();
 }
 function choose(value){
  select.value=value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));
  sync();close(true);
 }
 trigger.addEventListener('click',()=>menu.hidden?open():close());
 trigger.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();open('first')}
  else if(e.key==='ArrowUp'){e.preventDefault();open('last')}
  else if(e.key==='Escape'&&!menu.hidden){e.preventDefault();close(true)}
 });
 document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target)&&!menu.hidden)close(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)close(true)});
 select.addEventListener('change',sync);
 select.addEventListener('topics-updated',renderOptions);
 renderOptions();
}
setupTopicPicker();

function compact(){document.querySelector('header').classList.toggle('compact',scrollY>55)}
addEventListener('scroll',compact,{passive:true});compact();
let experience=experienceDefaults,activeRole='engineering',stackSelection=null;
setupExperience();render();
function applyContent(content){
 if(!content||typeof content!=='object'||Array.isArray(content))return;
 if(Array.isArray(content.projects))catalog=content.projects;
 settings={...defaultSettings,...content.settings};
 applyPages(Array.isArray(content.pages)?content.pages:[]);
 photos=Array.isArray(content.gallery)?content.gallery:[];
 albums=Array.isArray(content.albums)?content.albums:[];
 if(Array.isArray(content.credentials)&&content.credentials.length&&id('credentials')){
  renderCredentials(content.credentials);
 }
 journeyItems=Array.isArray(content.milestones)?content.milestones:journeyDefaults;
 applySettings();
 setupExperience(content.experience);
 render();
}
async function sync(){
 try {
  const response=await fetch('/api/content',{cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(response.ok)applyContent(await response.json());
 }catch{/* The bundled catalog remains available during service interruptions. */}
 if(id('gallery-albums')&&location.hash.startsWith('#album-')){
  id(location.hash.slice(1))?.scrollIntoView();
 }
 const target=new URLSearchParams(location.search).get('project');
 const item=catalog.find(project=>project.title===target||location.hash==='#'+projectAnchor(project));
 if(item)show(item);
}
applySettings();
void sync().catch(()=>{/* Avoid an unhandled background rejection. */});

function applyPages(pages) {
 const route=location.pathname.split('/')[1]||'home';
 const page=pages.find(p=>p._id==='page-'+route)||{};
 const navigation=pages.find(p=>p._id==='page-home')||page;
 const setText=(selector,value)=>{const node=document.querySelector(selector);if(node&&value)node.textContent=value};
 const setHeading=(selector,value)=>{
  const node=document.querySelector(selector);
  if(!node||!value)return;
  const label=String(value).replace(/\.$/,'');
  node.replaceChildren(document.createTextNode(label),el('span','', '.'));
 };
 setHeading('.inner-page h1',page.heading);
 setText('.subtitle',page.description);
 setHeading('#work-title',page.sectionTitle);
 setHeading('.about h2',page.aboutTitle);
 setHeading('.community h2',page.communityTitle);
 setText('#gallery-empty',page.emptyMessage);
 setText('#gmail',page.emailLabel);
 if(route==='contact'&&page.businessCard)applyBusinessCard(page.businessCard,setHeading,setText);
 setHeading('.footer-lead h2',navigation.footerHeading);
 setText('.footer-lead .eyebrow',navigation.footerLabel);
 setText('.intro .eyebrow',page.heroLabel);
 setText('.intro .primary',page.primaryLabel);

 setText('header nav a[href="/projects/"]',navigation.projectsLabel);
 setText('header nav a[href="/gallery/"]',navigation.galleryLabel);
 setText('header nav a[href="/journey/"]',navigation.journeyLabel);
 setText('header nav a[href="/#about"]',navigation.aboutLabel);
 setText('.contact-short',navigation.contactLabel);
 if(route==='home'&&(page.heroGreeting||page.heroName)){
  const intro=id('intro');
  if(intro){
   const name=el('span');
   name.append(document.createTextNode(page.heroName||'Raazia'),el('span','period','.'));
   const specialty=intro.querySelector('.intro-specialty');
   intro.replaceChildren(document.createTextNode(page.heroGreeting||'Hi, I’m'),document.createElement('br'),name);
   if(specialty)intro.append(specialty);
  }
 }
 if(page.contactTopics?.length&&id('contact-form')){
  const select=id('contact-form').querySelector('select');
  const current=select.value;
  select.replaceChildren(...page.contactTopics.map(topic=>el('option','',topic)));
  if([...select.options].some(option=>option.value===current))select.value=current;
  select.dispatchEvent(new Event('topics-updated'));
 }
}

function setupExperience(data){
 experience={...experienceDefaults,...data};
 for(const key of ['engineering','research']){
  experience[key]={...experienceDefaults[key],...data?.[key]};
 }
 const x=experience;
 document.documentElement.classList.toggle('still',!x.motion);
 if(!id('doors'))return;
 id('cv-link').textContent=x.roleLink;
 id('roles-title').textContent=x.roleHeading;
 document.querySelector('#roles .eyebrow').textContent=x.roleLabel;
 document.querySelector('#work .underlink').textContent=x.allLabel;
 const selected=document.querySelector('.portal.open')?.dataset.key;
 renderRibbon(x.ribbonItems);
 const switches=[],doors=[];
 for(const [i,key] of ['engineering','research'].entries()){
  const role=x[key],toggle=el('button','',role.title);
  toggle.onclick=()=>selectRole(key,true);
  toggle.dataset.key=key;
  switches.push(toggle);
  const portal=el('article','portal');
  portal.dataset.key=key;
  const front=el('button','door');
  const inside=el('div','inside');
  inside.id=key+'-info';
  front.setAttribute('aria-controls',inside.id);
  const face=el('span','face');
  const icon=el('span','door-icon',i?'⚛':'</>');
  icon.setAttribute('aria-hidden','true');
  face.append(el('span','plate','0'+(i+1)),icon,el('strong','',role.title),el('span','knob'),el('span','enter',x.openLabel+' ↗'));
  front.append(face);
  const close=el('button','shut','×');
  close.setAttribute('aria-label',x.closeLabel);
  const skills=el('div','tiles');
  for(const [j,skill] of (role.skills||[]).entries()){
   const tile=el('span','',skill);
   tile.prepend(el('small','',String(j+1).padStart(2,'0')));
   skills.append(tile);
  }
  const work=link(role.cta+' ↗','/projects/#category-'+encodeURIComponent(role.category));
  work.className='button primary';
  inside.append(close,el('h3','',role.title),el('p','',role.summary),skills,work);
  const frame=el('div','frame');
  frame.append(inside,front);
  const cv=el('div','cv');
  const src=safe(x[key+'CV'])||'/assets/cv/Raazia-'+(i?'Research':'Engineering')+'.pdf';
  const preview=link(x.preview,src);
  preview.target='_blank';preview.rel='noopener';preview.className='underlink';
  preview.setAttribute('aria-label',x.preview+' · '+role.title);
  const downloads=el('div','downloads');
  downloads.append(cvLink(src,x.download,role.title),preview);
  cv.append(el('strong','',role.details),downloads);
  function openDoor(open,focus){
   portal.classList.toggle('open',open);
   inside.inert=!open;front.inert=open;
   front.setAttribute('aria-expanded',String(open));
   if(focus)(open?close:front).focus({preventScroll:true});
  }
  portal.closeDoor=()=>openDoor(false,false);
  front.onclick=()=>{
   for(const other of doors)other.closeDoor();
   selectRole(key,true);openDoor(true,true);
  };
  close.onclick=()=>openDoor(false,true);
  portal.onkeydown=e=>{if(e.key==='Escape')close.click()};
  portal.append(frame,cv);doors.push(portal);
  openDoor(key===selected,false);
 }
 id('doors').replaceChildren(...doors);
 id('role-switch').replaceChildren(...switches);
 selectRole(activeRole,false);

}
function cvLink(src,label,role){
 const url=new URL(src,location.origin),name='Raazia-'+role.replace(/[^a-z0-9]+/gi,'-')+'.pdf';
 if(url.hostname==='cdn.sanity.io')url.searchParams.set('dl',name);
 const a=link(label+' ↓',url.href);a.download=name;a.className='button';
 a.setAttribute('aria-label',label+' · '+role+' (PDF)');return a;
}
function selectRole(key,animate){
 activeRole=key;
 const research=key==='research',role=experience[key];
 const hero=id('home');
 hero.classList.toggle('lab',research);
 hero.querySelector('.code-sticker').textContent=research?'⚛':'</>';
 hero.querySelector('.hero-bio').textContent=role.summary;
 for(const b of id('role-switch').children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
 if(animate&&motionOK()){
  for(const n of [hero.querySelector('.window'),hero.querySelector('.hero-bio')])
   n.animate([{opacity:.75,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:200,easing:"ease-out"});
 }
}
function motionOK(){
 return experience.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
}
if(id('home')){
 const art=document.querySelector('.art-wrap');
 id('home').addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!motionOK())return;
  const r=art.getBoundingClientRect(),dx=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),dy=(e.clientY-r.top)/r.height-.5;
  art.style.setProperty('--yaw',dx*9+'deg');
  art.style.setProperty('--pitch',-dy*10+'deg');
  art.style.setProperty('--shift',dx*12+'px');
 });
 id('home').onpointerleave=()=>art.removeAttribute('style');
}

// Navigation starts immediately. The curtain moves aside on the next page.
try{
 const arriving=sessionStorage.getItem('rir-entry')===location.pathname;
 sessionStorage.removeItem('rir-entry');
 if(arriving&&motionOK()){
  const silk=el('div','silk');
  silk.id='silk';
  silk.setAttribute('aria-hidden','true');
  document.body.append(silk);
  setTimeout(()=>silk.remove(),300);
 }else if(id('home')&&motionOK()&&!location.hash&&!sessionStorage.getItem('rir-intro')){
  sessionStorage.setItem('rir-intro','1');
  const art=document.querySelector('.art-wrap');
  art.classList.add('arrive');
  const title=el('span','arrival-title',experience.intro);
  title.setAttribute('aria-hidden','true');
  art.append(title);
  setTimeout(()=>title.remove(),420);
 }
}catch{}
document.addEventListener('click',event=>{
 const anchor=event.target.closest('a[href]');
 if(!anchor||event.defaultPrevented||anchor.target||anchor.hasAttribute('download')||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!motionOK())return;
 const url=new URL(anchor.href);
 if(url.origin!==location.origin||url.pathname===location.pathname||!['/','/projects/','/gallery/','/journey/','/contact/','/certifications/'].includes(url.pathname))return;
 try{sessionStorage.setItem('rir-entry',url.pathname)}catch{}
});

function highlights(ordered){
 const byId=new Map(ordered.map(p=>[p._id||'project-'+p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),p]));
 const sections=experience.collections.map(collection=>{
  const section=el('section','collection');
  section.id='work-'+collection._key;
  const cards=el('div','collection-cards');
  for(const reference of collection.projects){
   const project=byId.get(reference._ref);
   if(project)cards.append(card(project));
  }
  const heading=el('h3','',collection.title);
  const destination=Object.hasOwn(collectionDiscoveryPages,collection._key)?collectionDiscoveryPages[collection._key]:null;
  if(destination){const topicLink=link(collection.title,destination);topicLink.className='collection-topic-link';heading.replaceChildren(topicLink);}
  section.append(heading,cards);
  return section;
 });
 id('features').replaceChildren(...sections);
}
function renderRibbon(items){
 const viewport=id('specialties');
 const track=el('div','ribbon-track');
 const line=el('div','ribbon-line');
 for(const item of items){
  if(!safe(item.href))continue;
  line.append(link(item.label,item.href));
  const star=el('i','','✳');
  star.setAttribute('aria-hidden','true');
  line.append(star);
 }
 const copy=el('div','ribbon-line ribbon-copy');
 copy.setAttribute('aria-hidden','true');
 for(const child of line.children)copy.append(el(child.tagName==='I'?'i':'span','',child.textContent));
 track.append(line,copy);
 viewport.replaceChildren(track);
 const toggle=id('ribbon-toggle');
 toggle.hidden=!motionOK()||!line.childElementCount;
 toggle.onclick=()=>{
  const paused=viewport.classList.toggle('paused');
  toggle.setAttribute('aria-pressed',String(paused));
  toggle.setAttribute('aria-label',paused?'Resume specialties':'Pause specialties');
  toggle.textContent=paused?'▶':'Ⅱ';
 };
}
function renderStack(ordered){
 const target=id('stack-groups');
 const normalize=value=>value.trim().toLowerCase();
 const technologies=new Map(ordered.map(p=>[p,new Set((p.technologies||[]).map(normalize))]));
 const sections=[];
 const buttons=[];
 function addButton(label,values,key,className,container){
  const button=el('button',className,label);
  button.type='button';
  button.setAttribute('aria-controls','stack-results');
  button.onclick=()=>{
   stackSelection=stackSelection?.key===key?null:{label,values,key};
   showMatches();
   if(stackSelection){
    const heading=id('stack-selection');
    const bounds=heading.getBoundingClientRect();
    if(bounds.top>innerHeight-80)heading.scrollIntoView({block:'center',behavior:motionOK()?'smooth':'instant'});
   }
  };
  buttons.push([key,button]);
  container.append(button);
 }
 function showMatches(){
  for(const [key,button] of buttons)button.setAttribute('aria-pressed',String(key===stackSelection?.key));
  id('stack-results').hidden=!stackSelection;
  if(!stackSelection)return;
  const matches=ordered.filter(p=>stackSelection.values.some(value=>technologies.get(p).has(normalize(value))));
  id('stack-selection').textContent=stackSelection.label+' · '+matches.length+(matches.length===1?' project':' projects');
  id('stack-cards').replaceChildren(...matches.map(p=>card(p)));
 }
 for(const group of experience.stackGroups){
  const section=el('div','stack-family');
  addButton(group.title,group.technologies,group._key,'stack-group',section);
  const tiles=el('div','stack-tiles');
  for(const tech of group.technologies)addButton(tech,[tech],group._key+':'+tech,'stack-tile',tiles);
  section.append(tiles);
  sections.push(section);
 }
 id('stack-title').textContent=experience.stackHeading;
 id('tech-stack').hidden=!sections.length;
 target.replaceChildren(...sections);
 id('clear-stack').onclick=()=>{
  const lastButton=buttons.find(([key])=>key===stackSelection?.key)?.[1];
  stackSelection=null;
  showMatches();
  lastButton?.focus();
 };
 showMatches();
}

function journeyRoleInfo(item){
 const fmt=value=>{
  if(!value)return '';
  const date=new Date(value+'T00:00:00Z');
  return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en',{month:'short',year:'numeric',timeZone:'UTC'}).format(date);
 };
 const range=[fmt(item.startDate),item.isCurrent?'Present':fmt(item.endDate)].filter(Boolean).join(' – ');
 let status='';
 if(item.isCurrent)status='Current role';
 else if(item.endDate)status='Completed';
 return [item.workType,range,status].filter(Boolean).join(' · ');
}
function renderJourneyFilters(){
 const root=id('journey-filters');
 if(!root)return;
 root.replaceChildren(...journeyGroups.map(category=>{
  const button=el('button','journey-filter',category);
  button.type='button';
  button.dataset.journeyGroup=category;
  button.setAttribute('aria-pressed',String(journeyFilter===category));
  button.onclick=()=>{
   journeyFilter=category;
   renderJourneyFilters();
   renderJourney();
   Array.from(root.children).find(node=>node.dataset.journeyGroup===category)?.focus({preventScroll:true});
  };
  return button;
 }));
}
function renderJourney(){
 const road=id('journey-road');
 if(!journeyItems.length){
  road.replaceChildren(el('li','journey-empty','Milestones will appear here as they’re published.'));
  return;
 }
 const focusKey=document.activeElement?.dataset.milestone;
 const items=journeyItems.filter(item=>journeyFilter==='All'||(item.journeyGroup||'Education')===journeyFilter);
 if(id('journey-count'))id('journey-count').textContent=items.length+' milestones';
 if(!items.length){road.replaceChildren(el('li','journey-empty','No milestones in this category yet.'));return;}
 road.replaceChildren(...items.map(item=>{
  const stop=el('li','journey-stop');
  const button=el('button','journey-card');
  button.type='button';
  button.dataset.milestone=item._id;
  button.dataset.journeyGroup=item.journeyGroup||'Education';
  button.setAttribute('aria-haspopup','dialog');
  const year=el('time','journey-year',String(item.year));
  year.dateTime=String(item.year);
  const top=el('span','journey-card-top');
  top.append(year,el('span','journey-category',(item.journeyGroup||'Education')+' · '+item.category));
  const metadata=journeyRoleInfo(item);
  const arrow=el('span','journey-arrow','↗');
  arrow.setAttribute('aria-hidden','true');
  button.append(top,el('strong','journey-name',item.title),el('span','journey-summary',item.summary));
  if(metadata)button.append(el('span','journey-role-meta',metadata));
  button.append(arrow);
  button.onclick=()=>show({...item,category:[item.year,item.category,metadata].filter(Boolean).join(' · ')});
  stop.append(button);
  return stop;
 }));
 if(focusKey)Array.from(road.querySelectorAll('button')).find(button=>button.dataset.milestone===focusKey)?.focus({preventScroll:true});
}
function photoSource(url,width){
 const src=safe(url);
 if(!src)return '';
 const image=new URL(src);
 if(image.hostname==='cdn.sanity.io'){
  image.searchParams.set('w',width);
  image.searchParams.set('auto','format');
  image.searchParams.set('fit','max');
 }
 return image.href;
}
function renderGallery(){
 const albumContainer=id('gallery-albums');
 const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 albumContainer.replaceChildren(...albums.map(album=>{
  const section=el('section','photo-album');
  section.id=album._id;
  const heading=el('h2','',album.title);
  if(album.date&&!Number.isNaN(new Date(album.date+'T00:00:00Z').getTime())){
   const date=el('time','album-date',dateFormat.format(new Date(album.date+'T00:00:00Z')));
   date.dateTime=album.date;
   section.append(date);
  }
  section.append(heading,el('p','album-description',album.description));
  const grid=el('div','album-grid');
  for(const photo of album.photos){
   if(!safe(photo.image))continue;
   const figure=el('figure','album-photo');
   const button=el('button','album-image');
   button.type='button';
   button.setAttribute('aria-label','Enlarge photo: '+photo.altText);
   button.setAttribute('aria-haspopup','dialog');
   const thumbnail=img(photoSource(photo.image,640),photo.altText);
   thumbnail.decoding='async';
   button.append(thumbnail);
   button.onclick=()=>show({title:album.title,category:'Photo album',image:photoSource(photo.image,1500),caption:photo.caption,altText:photo.altText},true);
   figure.append(button,el('figcaption','',photo.caption));
   grid.append(figure);
  }
  section.append(grid);
  return section;
 }));
 id('gallery-items').replaceChildren(...photos.map(photo=>card(photo,true)));
 id('gallery-empty').hidden=photos.length>0||albums.length>0;
}

function applyBusinessCard(card,setHeading,setText){
 setHeading('#business-card-heading',card.heading);
 setText('#business-card-description',card.description);
 for(const side of ['front','back']){
  const source=safe(card[side]);
  if(!source)continue;
  const preview=document.querySelector('.business-card-preview[data-side="'+side+'"]');
  preview.href=source;
  preview.querySelector('img').src=source;
 }
 const pdf=safe(card.pdf);
 if(pdf){
  const url=new URL(pdf);
  if(url.hostname==='cdn.sanity.io')url.searchParams.set('dl','Raazia-Imran-Reshamwala-Business-Card.pdf');
  id('business-card-download').href=url.href;
 }
}

for(const preview of document.querySelectorAll('.business-card-preview')){
 preview.setAttribute('aria-haspopup','dialog');
 preview.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const front=preview.dataset.side==='front';
  show({
   title:front?'Business card front':'Business card back',
   image:preview.href,
   altText:preview.querySelector('img').alt,
   businessCard:true,
   links:[{label:'Download card (PDF)',url:id('business-card-download').href}]
  },true);
 });
}

function renderCredentials(records){
 const root=id('credentials');
 for(const section of root.querySelectorAll('.credential-section')){
  const cards=records.filter(item=>item.group===section.dataset.group).map(item=>{
   const card=el('article','credential');
   card.append(el('h3','',item.title),el('p','',item.issuer));
   if(item.date)card.append(el('time','',item.date));
   if(item.skills?.length)card.dataset.skills=item.skills.join(' ');
   const details=el('details','credential-details');
   details.append(el('summary','','View credential details'));
   if(item.skills?.length)details.append(el('p','','Skills · '+item.skills.join(' · ')));
   appendCredentialFiles(details,item);
   card.append(details);
   if(item.note)details.append(el('p','',item.note));
   if(item.credentialId){const code=el('p','credential-id','Credential ID ');code.append(el('code','',item.credentialId));details.append(code)}
   if(safe(item.url)){const anchor=link('Verify credential',item.url);anchor.className='underlink';details.append(anchor)}
   return card;
  });
  section.querySelector('.credential-grid').replaceChildren(...cards);
 }
 id('credential-search').dispatchEvent(new Event('input'));
}
function setupCredentials(){
 const root=id('credentials');
 if(!root)return;
 const search=id('credential-search'),group=id('category-select'),count=id('credential-count');
 if(!root.querySelector('[data-group="Internships & Employment"]')){
  const section=el('section','credential-section');section.dataset.group='Internships & Employment';
  section.append(el('h2','','Internships & Employment'),el('div','credential-grid'));root.prepend(section);
 }
 const sections=[...root.querySelectorAll('.credential-section')];
 group.append(...sections.map(section=>{const option=el('option','',section.dataset.group);option.value=section.dataset.group;return option}));
 function filter(){
  const query=search.value.toLowerCase().trim();
  let visible=0;
  for(const section of sections){
   let shown=0;
   for(const card of section.querySelectorAll('.credential')){
    const match=(!group.value||group.value===section.dataset.group)&&(card.textContent+' '+(card.dataset.skills||'')).toLowerCase().includes(query);
    card.hidden=!match;
    shown+=Number(match);
   }
   section.hidden=!shown;
   visible+=shown;
  }
  count.textContent=visible===1?'1 credential':visible+' credentials';
 }
 setupTopicPicker('category',['✦','▣','⌘','★','◈']);
 search.addEventListener('input',filter);
 group.addEventListener('change',filter);
 id('credential-controls').hidden=false;
 filter();
}
setupCredentials();
