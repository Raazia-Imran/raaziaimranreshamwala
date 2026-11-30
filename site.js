'use strict';
const id = key => document.getElementById(key);
const dialog = id('project-dialog');
const search = id('query');
const groups = ['All','Technical','Research','Freelance','Community'];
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
 const detail=isPhoto?[item.caption,item.date].filter(Boolean).join(' · '):(item.type||'');\n b.append(art,el('span','card-name',item.title),el('span','feature-type',detail));
 b.onclick=()=>show(item,isPhoto);return b;
}
function render(){
 const ordered=[...catalog].sort((a,b)=>(a.priority??999)-(b.priority??999));
 id('features')?.replaceChildren(...ordered.slice(0,3).map(x=>card(x)));
 if(search){
  const q=search.value.trim().toLowerCase();
  const matches=ordered.filter(x=>(group==='All'||group===x.category)&&[x.title,x.type,x.description,...(x.technologies||[])].join(' ').toLowerCase().includes(q));
  id('count').textContent=matches.length+' projects';
  id('cards').replaceChildren(...matches.map(x=>card(x)));
  id('filters').replaceChildren(...groups.map(g=>{const b=el('button','filter',g);b.setAttribute('aria-pressed',String(group===g));b.onclick=()=>{group=g;render()};return b}));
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
 const siteTitle=settings.shareTitle||settings.title;if(siteTitle){document.title=siteTitle;const og=document.querySelector('meta[property="og:title"]');if(og)og.content=siteTitle;const tw=document.querySelector('meta[name="twitter:title"]');if(tw)tw.content=siteTitle}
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
addEventListener('scroll',compact,{passive:true});compact();render();
async function sync(){
 try{const r=await fetch('/api/content');if(r.ok){const c=await r.json();if(c.settings||c.projects?.length)catalog=c.projects||[];settings={web3formsKey:'50185ba3-40fb-4d05-bc90-c1629d31bee1',...(c.settings||{})};applyPages(c.pages||[]);photos=c.gallery||[];applySettings();render()}}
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
 setText('.intro .underlink',page.secondaryLabel);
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
