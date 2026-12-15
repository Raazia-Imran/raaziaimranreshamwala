'use strict';
const id = key => document.getElementById(key);
const dialog = id('project-dialog');
const search = id('query');
const groups = ['All','Software','Technical','Research','Freelance','Community'];
const defaults = [
 {label:'GitHub',url:'https://github.com/Raazia-Imran'},
 {label:'LinkedIn',url:'https://www.linkedin.com/in/raazia-imran-reshamwala/'},
 {label:'Google Scholar',url:'https://scholar.google.com/citations?user=vpdse3sAAAAJ'}
];
let settings = {web3formsKey:'50185ba3-40fb-4d05-bc90-c1629d31bee1'}, photos = [], catalog = projects;
let group = new URLSearchParams(location.search).get('category');
if (!groups.includes(group)) group = 'All';
function el(tag, cls, text) {
 const node = document.createElement(tag);
 if(cls) node.className=cls;
 if(text) node.textContent=text;
 return node;
}
function safe(url) {
 try {const u=new URL(url,location.origin);return url && ['http:','https:'].includes(u.protocol) ? u.href : ''}catch{return ''}
}
function link(label,url) {const a=el('a','',label); a.href=safe(url);return a}
function img(src,alt){const im=el('img');im.src=safe(src);im.alt=alt;im.loading='lazy';return im}
function show(item,isPhoto=false){
 id('dialog-category').textContent=[item.category,item.type].filter(Boolean).join(' / ');
 id('dialog-title').textContent=item.title;
 id('dialog-copy').textContent=[item.description||item.caption,item.status].filter(Boolean).join(' ');
 id('dialog-tools').textContent=(item.technologies||[]).join(' · ');
 dialog.querySelector('.photo')?.remove();
 const src=isPhoto?item.image:item.cover;
 if(safe(src)){const image=img(src,item.title);image.className='photo';id('dialog-copy').before(image)}
 const links=id('dialog-links');links.replaceChildren();
 for(const [label,url] of [['Read paper (DOI)',item.doi],['Visit live project',item.live!==item.doi && item.live],['GitHub',item.github],['Related repository',item.relatedGithub]]){
  if(safe(url))links.append(link(label,url));
 }
 if(item.project)links.append(link(item.project,'/projects/?project='+encodeURIComponent(item.project)));
 if(!dialog.open)dialog.showModal();
}
function card(item,isPhoto=false){
 const b=el('button','feature');b.type='button';b.setAttribute('aria-haspopup','dialog');
 const art=el('span','art-card'),src=isPhoto?item.image:item.cover;
 if(safe(src))art.append(img(src,isPhoto?(item.altText||item.title):''));else{
 const tile=el('span','cover-type',item.title.split(/\s/).slice(0,3).map(w=>w[0]).join('').toUpperCase());
 tile.style.setProperty('--tile',['#c9b5e8','#f1b4c9','#e6eaa0','#b5d8d3'][(item.priority||0)%4]);art.append(tile)}
 art.append(el('span','art-label',item.category||'Gallery'));
 const detail=isPhoto?[item.caption,item.date].filter(Boolean).join(' · '):(item.type||'');
 b.append(art,el('span','card-name',item.title),el('span','feature-type',detail));
 b.onclick=()=>show(item,isPhoto);return b;
}
function render(){
 const ordered=[...catalog].sort((a,b)=>(a.priority??999)-(b.priority??999));
 if(id('features')) highlights(ordered);
 if(search){
  const q=search.value.trim().toLowerCase();
  const matches=ordered.filter(x=>(group==='All'||group===x.category||(group==='Software'&&['Freelance','Technical'].includes(x.category)))&&[x.title,x.type,x.description,...(x.technologies||[])].join(' ').toLowerCase().includes(q));
  id('count').textContent=matches.length+' projects';
  id('cards').replaceChildren(...matches.map(x=>card(x)));
  id('filters').replaceChildren(...groups.map(g=>{const b=el('button','filter',g);b.setAttribute('aria-pressed',String(group===g));b.onclick=()=>{group=g;const u=new URL(location.href);u.searchParams.set('category',g);history.replaceState(null,'',u);render()};return b}));
 }
 if(id('gallery-items')){id('gallery-items').replaceChildren(...photos.map(x=>card(x,true)));id('gallery-empty').hidden=photos.length>0}
 for(const container of document.querySelectorAll('.social-links')){
  container.replaceChildren(...((Array.isArray(settings.socials)&&settings.socials.length)?settings.socials:defaults).filter(x=>safe(x.url)).map(x=>{
   const a=link(x.label,x.url),icons={'github':'github','linkedin':'linkedin','google scholar':'scholar','orcid':'orcid','ieee':'ieee'},icon=icons[x.label.toLowerCase()];
   if(icon){a.replaceChildren(img('/assets/social/'+icon+'.svg',x.label));a.title=x.label}return a
  }));
 }
}
function gmail(){return 'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(settings.email||'raziamna2024@gmail.com')}
function applySettings(){
 for(const [key,sel] of [['heroBio','.hero-bio'],['aboutIntro','.about-copy>p:nth-of-type(2)'],['aboutBody','.about-copy>p:nth-of-type(3)']]){
 const node=document.querySelector(sel);if(node&&settings[key])node.textContent=settings[key]}
 if(settings.shareTitle){document.title=settings.shareTitle;const og=document.querySelector('meta[property="og:title"]');if(og)og.content=settings.shareTitle;const tw=document.querySelector('meta[name="twitter:title"]');if(tw)tw.content=settings.shareTitle}
 if(settings.shareDescription){const d=document.querySelector('meta[name="description"]');if(d)d.content=settings.shareDescription;const og=document.querySelector('meta[property="og:description"]');if(og)og.content=settings.shareDescription;const tw=document.querySelector('meta[name="twitter:description"]');if(tw)tw.content=settings.shareDescription}
 if(settings.shareImage){const url=safe(settings.shareImage);if(url){const og=document.querySelector('meta[property="og:image"]');if(og)og.content=url;const tw=document.querySelector('meta[name="twitter:image"]');if(tw)tw.content=url}}
 for(const [key,sel] of [['heroImage','.portrait-stage img'],['aboutImage','.photo-frame img']]){const n=document.querySelector(sel);if(n&&safe(settings[key]))n.src=settings[key]}
 const community=document.querySelector('.community-body');if(community&&settings.communityItems)community.replaceChildren(...settings.communityItems.map(x=>{const a=el('article');a.append(el('h3','',x.title),el('p','',x.description));return a}));
 if(id('gmail')){id('gmail').href=gmail();id('contact-form').querySelector('button').textContent=settings.web3formsKey?'Send message':'Open draft in Gmail'}
}
search?.addEventListener('input',render);
id('dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
id('contact-form')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,data=Object.fromEntries(new FormData(form));
 if(!settings.web3formsKey){location.href=gmail()+'&su='+encodeURIComponent(data.topic)+'&body='+encodeURIComponent(data.message+'\n\n'+data.name+'\n'+data.email);return}
 const btn=form.querySelector('button');btn.disabled=true;
 try{const res=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,access_key:settings.web3formsKey,subject:data.topic})});
 if(!res.ok||!(await res.json()).success)throw Error();id('form-status').textContent='Your message was sent.';form.reset()}
 catch{id('form-status').textContent='Delivery failed. Please try again or use the Gmail link.'}finally{btn.disabled=false}
});
function compact(){document.querySelector('header').classList.toggle('compact',scrollY>55)}
addEventListener('scroll',compact,{passive:true});compact();
let experience=experienceDefaults,activeRole="engineering";
setupExperience();render();
async function sync(){
 try{const r=await fetch('/api/content');if(r.ok){const c=await r.json();if(c.settings||c.projects?.length)catalog=c.projects||[];settings={web3formsKey:'50185ba3-40fb-4d05-bc90-c1629d31bee1',...(c.settings||{})};applyPages(c.pages||[]);photos=c.gallery||[];applySettings();setupExperience(c.experience);render()}}
 catch{/* The bundled catalog remains available during service interruptions. */}
 const target=new URLSearchParams(location.search).get('project');const item=catalog.find(x=>x.title===target);if(item)show(item);
}
applySettings();
sync();

function applyPages(pages) {
 const route=location.pathname.split('/')[1]||'home';
 const page=pages.find(p=>p._id==='page-'+route);
 if(!page)return;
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
 setHeading('.footer-lead h2',page.footerHeading);
 setText('.footer-lead .eyebrow',page.footerLabel);
 setText('.intro .eyebrow',page.heroLabel);
 setText('.intro .primary',page.primaryLabel);

 setText('header nav a[href="/projects/"]',page.projectsLabel);
 setText('header nav a[href="/gallery/"]',page.galleryLabel);
 setText('header nav a[href="/#about"]',page.aboutLabel);
 setText('.contact-short',page.contactLabel);
 if(route==='home'&&(page.heroGreeting||page.heroName)){
  const intro=id('intro');
  if(intro){
   const name=el('span');
   name.append(document.createTextNode(page.heroName||'Raazia'),el('span','period','.'));
   intro.replaceChildren(document.createTextNode(page.heroGreeting||'Hi, I’m'),document.createElement('br'),name);
  }
 }
 if(page.contactTopics?.length&&id('contact-form')){
  const select=id('contact-form').querySelector('select');
  select.replaceChildren(...page.contactTopics.map(topic=>el('option','',topic)));
 }
}

function setupExperience(data){
 experience={...experienceDefaults,...data};
 for(const key of ['engineering','research']){
  experience[key]={...experienceDefaults[key],...data?.[key]};
 }
 const x=experience;
 document.documentElement.classList.toggle('still',!x.motion);
 if(data)try{sessionStorage.setItem('rir-motion',String(x.motion))}catch{}
 if(!id('doors'))return;
 id('cv-link').textContent=x.roleLink;
 id('roles-title').textContent=x.roleHeading;
 document.querySelector('#roles .eyebrow').textContent=x.roleLabel;
 document.querySelector('#work .underlink').textContent=x.allLabel;
 const selected=document.querySelector('.portal.open')?.dataset.key;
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
  const work=link(role.cta+' ↗','/projects/?category='+encodeURIComponent(role.category));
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
  if(i&&x.showAlternate)cv.append(cvLink(safe(x.alternateCV)||'/assets/cv/Raazia-Mitacs.pdf',x.alternate,x.alternate,true));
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
 id('timeline-title').textContent=x.timelineTitle;
 id('journey').hidden=!x.milestones?.length;
 id('events').replaceChildren(...(x.milestones||[]).map(m=>{
  const entry=el('article');
  entry.append(el('time','',m.year),el('h3','',m.title),el('p','',m.text));return entry;
 }));
}
function cvLink(src,label,role,extra=false){
 const url=new URL(src,location.origin),name='Raazia-'+role.replace(/[^a-z0-9]+/gi,'-')+'.pdf';
 if(url.hostname==='cdn.sanity.io')url.searchParams.set('dl',name);
 const a=link(label+' ↓',url.href);a.download=name;a.className=extra?'alternate':'button';
 a.setAttribute('aria-label',label+' · '+role+' (PDF)');return a;
}
function selectRole(key,animate){
 activeRole=key;
 const research=key==='research',role=experience[key];
 const hero=id('home'),portrait=hero.querySelector('.portrait-stage img');
 hero.classList.toggle('lab',research);
 portrait.src=research?safe(experience.portrait)||'/assets/raazia-research.webp':safe(settings.heroImage)||'/assets/raazia-studio.webp';
 portrait.alt=research?'Raazia Imran Reshamwala':'Raazia with her laptop';
 hero.querySelector('.code-sticker').textContent=research?'⚛':'</>';
 hero.querySelector('.hero-bio').textContent=role.summary;
 for(const b of id('role-switch').children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
 if(animate&&motionOK()){
  for(const n of [hero.querySelector('.window'),hero.querySelector('.hero-bio')])
   n.animate([{opacity:.25,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:350});
 }
}
function highlights(ordered){
 const byId=new Map(ordered.map(p=>[p._id||'project-'+p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),p]));
 const selected=experience.featured?.map(ref=>byId.get(ref._ref)).filter(Boolean);
 const list=selected?.length?selected:ordered.slice(0,4);
 id('features').replaceChildren(...list.map((item,i)=>{
  const b=card(item),copy=el('span','highlight-copy');
  copy.append(el('span','eyebrow',String(i+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')+'   ✳   '+item.category),b.querySelector('.card-name'),b.querySelector('.feature-type'),el('span','blurb',item.description),el('span','round','↗'));
  b.prepend(copy);b.style.setProperty('--i',i);
  return b;
 }));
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

// Draw the fabric only during transitions. Each fold follows the moving hem.
function curtain(entering,intro=false){
 const canvas=el('canvas');canvas.id='silk';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return Promise.resolve();
 document.body.append(canvas);
 const width=canvas.width=Math.min(1600,innerWidth),height=canvas.height=innerHeight;
 const start=performance.now(),hold=intro?670:0,duration=entering?800:365;
 const folds=ctx.createLinearGradient(0,0,width,0);
 const count=Math.max(5,Math.round(width/120));
 for(let j=0;j<count;j++){
  for(const [u,color] of [[0,'#9862ae'],[.21,'#cf98db'],[.42,'#ffd3ec'],[.64,'#e5ade0'],[.86,'#ad70ba'],[1,'#9862ae']])folds.addColorStop((j+u)/count,color);
 }
 return new Promise(resolve=>{
  function frame(now){
   const elapsed=now-start,t=Math.min(1,Math.max(0,(elapsed-hold)/duration));
   if(!motionOK()||(t===1&&entering)){canvas.remove();resolve();return}
   const k=t*t*(3-2*t),open=entering?k:1-k;
   ctx.clearRect(0,0,width,height);
   for(let y=0;y<height;y+=3){
    const v=y/height,wave=Math.sin(v*5+t*4)*.05+Math.sin(v*10+t*3)*.012;
    const edge=width*(open*.57+Math.sin(Math.PI*open)*(.1*Math.sin(v*3)+wave));
    for(const right of [false,true]){
     ctx.save();
     if(right){ctx.translate(width,0);ctx.scale(-1,1)}
     const w=Math.max(0,width/2+1-edge);
     if(w>0){
      ctx.scale(w/(width/2),1);
      ctx.translate(width*wave*(.27+open),0);
      ctx.fillStyle=folds;ctx.fillRect(-width*.2,y,width*.7-width*wave*(.27+open),3);
     }
     ctx.restore();
    }
   }
   if(intro){
    ctx.save();ctx.globalAlpha=Math.min(1,elapsed/165)*Math.max(0,1-t*6);
    ctx.textAlign='center';ctx.fillStyle='#251b29';
    ctx.font='800 '+Math.min(78,width/11)+'px Bricolage, sans-serif';
    ctx.fillText('✳',width/2,height*.47);
    ctx.font='800 '+Math.min(66,width/15)+'px Bricolage, sans-serif';
    ctx.fillText(experience.intro,width/2,height*.57,width*.88);
    ctx.restore();
   }
   if(t<1)requestAnimationFrame(frame);else resolve();
  }
  frame(start);
 });
}
try{
 const arriving=sessionStorage.getItem('rir-entry')===location.pathname;
 sessionStorage.removeItem('rir-entry');
 const intro=id('home')&&!location.hash&&!sessionStorage.getItem('rir-intro');
 if(sessionStorage.getItem('rir-motion')!=='false'&&motionOK()&&(arriving||intro)){
  if(intro)sessionStorage.setItem('rir-intro','1');
  curtain(true,!!intro);
 }
}catch{}
let navigating=false;
document.addEventListener('click',async e=>{
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||a.target||a.hasAttribute('download')||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!motionOK())return;
 const url=new URL(a.href);
 if(url.origin!==location.origin||url.pathname===location.pathname||!['/','/projects/','/gallery/','/contact/'].includes(url.pathname))return;
 e.preventDefault();if(navigating)return;
 navigating=true;id('silk')?.remove();
 try{
  await Promise.race([curtain(false),new Promise(resolve=>setTimeout(resolve,550))]);
  sessionStorage.setItem('rir-entry',url.pathname);
 }finally{
  location.assign(url);
  setTimeout(resetCurtain,1800);
 }
});
function resetCurtain(){navigating=false;id('silk')?.remove()}
addEventListener('pageshow',event=>{if(event.persisted)resetCurtain()});
