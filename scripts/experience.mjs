import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'

const experience = JSON.parse(readFileSync('studio-src/experience.json', 'utf8'))
const journey = JSON.parse(readFileSync('studio-src/journey.json', 'utf8'))
const credentialRecords = JSON.parse(readFileSync('studio-src/credentials.json','utf8')).filter(item=>!item.hidden)
for (const milestone of journey) {
 milestone.documents = credentialRecords.filter(item=>item.journey?._ref===milestone._id).map(item=>({
  ...item,preview:item.sourceFile,download:item.sourceFile,
  attachments:item.attachments?.map(file=>({...file,preview:file.sourceFile,download:file.sourceFile}))
 }))
}
const projects = JSON.parse(readFileSync('studio-src/seed.json', 'utf8')).filter(project => project._type === 'portfolioProject')
const byId = new Map(projects.map(project => [project._id, project]))
const origin = 'https://raaziareshamwala.com'
const escape = (value = '') => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
const projectURL = project => '/projects/#' + project._id
function publicURL(value) {
 if(typeof value!=='string'||!value.trim())return '';
 try {
  const url=new URL(value,origin)
  if(url.protocol!=='https:'||url.username||url.password)return '';
  return value.startsWith('/')&&url.origin===origin ? value : url.href
 }catch{return ''}
}
const projectDestination = project => [project.doi,project.live,project.github].find(value=>publicURL(value))

writeFileSync('public/assets/defaults.js', 'const experienceDefaults = ' + JSON.stringify(experience) + ';\nconst journeyDefaults = ' + JSON.stringify(journey) + ';\nconst projectIdsByTitle = ' + JSON.stringify(Object.fromEntries(projects.map(project=>[project.title,project._id]))) + ';\n')

const collectionDiscoveryPages={research:'/applied-ai/',development:'/web-development/',delivered:'/research-websites/'}
const collectionHeading=(_key,title)=>Object.hasOwn(collectionDiscoveryPages,_key)?'<a class="collection-topic-link" href="'+collectionDiscoveryPages[_key]+'">'+escape(title)+'</a>':escape(title)
const highlights = experience.collections.map(({_key, title, projects: references}) =>
  '<section class="collection" id="work-' + escape(_key) + '"><h3>' + collectionHeading(_key,title) + '</h3><div class="collection-cards">' +
  references.map(reference => {
    const project = byId.get(reference._ref)
    if (!project) throw new Error('Unknown featured project ' + reference._ref)
    const initials = project.title.split(/\s/).slice(0, 3).map(word => word[0]).join('').toUpperCase()
    return '<a class="feature" href="' + projectURL(project) + '"><span class="art-card">' +
      (publicURL(project.cover) ? '<img src="' + escape(publicURL(project.cover)) + '" alt="' + escape(project.title + ' — ' + project.type + ' cover') + '" loading="lazy">' : '<span class="cover-type">' + escape(initials) + '</span>') +
      '</span><span class="card-name">' + escape(project.title) + '</span><span class="feature-type">' + escape(project.type) + '</span></a>'
  }).join('') + '</div></section>'
).join('\n')
function projectLinkLabel(project){
 if(publicURL(project.doi))return 'Read paper'
 if(publicURL(project.live))return 'Open project'
 return 'View repository'
}
const archive = '<div class="static-projects">' + projects.map(project =>
  '<article id="' + escape(project._id) + '"><h2>' + escape(project.title) + '</h2><p>' + escape(project.description) + '</p>' +
  (projectDestination(project) ? '<a class="underlink" href="' + escape(publicURL(projectDestination(project))) +
  '">' + projectLinkLabel(project) + '</a>' : '') + '</article>'
).join('') + '</div>'

const publicContentPolicy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https: data:; font-src 'self'; connect-src 'self' https://api.web3forms.com https://formsubmit.co; object-src 'none'; base-uri 'self'; form-action 'self' https://formsubmit.co https://api.web3forms.com; frame-src 'none'"
function writePage(path, marker, render) {
  let html = readFileSync(path, 'utf8')
  html = html.replace('<head>', '<head>\n  <meta http-equiv="Content-Security-Policy" content="' + publicContentPolicy + '">')
  if (marker) html = html.replace(marker, render)
  if (path === 'index.html' && process.env.GOOGLE_SITE_VERIFICATION) {
    const token = process.env.GOOGLE_SITE_VERIFICATION
    if (!/^[\w-]+$/.test(token)) throw new Error('Expected only the Google verification token')
    html = html.replace(/^[ \t]*<meta\s+name="google-site-verification"[^>]*>\r?\n/m,'')
    html = html.replace('</head>', '  <meta name="google-site-verification" content="' + token + '">\n</head>')
  }
  writeFileSync('public/' + path, html)
}
const road = journey.map(item => '<li class="journey-stop"><details class="journey-card"><summary>' +
  '<time class="journey-year" datetime="' + item.year + '">' + item.year + '</time> ' +
  '<strong class="journey-name">' + escape(item.title) + '</strong></summary><p>' + escape(item.description) + '</p>' +
  (item.links || []).filter(link=>publicURL(link.url)).map(link => '<p><a class="underlink" href="' + escape(publicURL(link.url)) + '">' + escape(link.label) + '</a></p>').join('') +
  '</details></li>').join('\n')
writePage('journey/index.html', '<!-- JOURNEY_ROAD -->', road)
const credentials = credentialRecords
const credentialGroups = ['Internships & Employment','Professional programs','Courses & skills','Competitions & recognition','Events & workshops']
const credentialsHtml = credentialGroups.map(group =>
  '<section class="credential-section" data-group="' + escape(group) + '"><h2>' + escape(group) + '</h2><div class="credential-grid">' +
  credentials.filter(item => item.group === group).map(item =>
    '<article class="credential"><h3>' + escape(item.title) + '</h3><p>' + escape(item.issuer) + '</p>' +
    (item.date ? '<time datetime="' + escape(item.date) + '">' + escape(item.date) + '</time>' : '') +
    '<details class="credential-details"><summary>View credential details</summary>' +
    (item.skills?.length ? '<p>Skills · ' + escape(item.skills.join(' · ')) + '</p>' : '') +
    (item.attachments?.length ? item.attachments : [{title:item.title,sourceFile:item.sourceFile}]).filter(file=>file.sourceFile?.startsWith('/assets/credentials/')).map(file=>
      '<h4>' + escape(file.title) + '</h4><img class="credential-preview" loading="lazy" alt="' + escape(file.title) + '" src="' + escape(file.sourceFile) + '">' +
      '<a class="underlink" href="' + escape(file.sourceFile) + '" download>Download document</a>'
    ).join('') +
    (item.note ? '<p>' + escape(item.note) + '</p>' : '') +
    (item.credentialId ? '<p class="credential-id">Credential ID <code>' + escape(item.credentialId) + '</code></p>' : '') +
    (item.url && item.url.startsWith('https://') ? '<a class="underlink" href="' + escape(item.url) + '">Verify credential</a>' : '') + '</details></article>'
  ).join('') + '</div></section>'
).join('\n')
writePage('certifications/index.html', '<!-- CREDENTIALS -->', credentialsHtml)
writePage('index.html', '<!-- HOME_PROJECTS -->', highlights)
writePage('projects/index.html', '<!-- ALL_PROJECTS -->', archive)
writePage('gallery/index.html')
writePage('contact/index.html')
const topics = JSON.parse(readFileSync('studio-src/discovery.json','utf8'))
const topicTemplate = readFileSync('projects/index.html','utf8')
for (const topic of topics) {
 const path = '/' + topic.slug + '/'
 const url = origin + path
 const cards = topic.ids.map(key=>{
  const project=byId.get(key)
  if(!project) return ''
  return '<article><h3>'+escape(project.title)+'</h3><p>'+escape(project.description)+'</p>'+
   (project.status?'<p>'+escape(project.status)+'</p>':'')+
   (project.technologies?.length?'<p class="tools">'+escape(project.technologies.join(' · '))+'</p>':'')+
   '<a class="underlink" href="'+projectURL(project)+'">Project details</a>'+
   (projectDestination(project)?'<a class="underlink" href="'+escape(publicURL(projectDestination(project)))+'">'+projectLinkLabel(project)+'</a>':'')+'</article>'
 }).join('')
 const main = '<main id="main" class="wrap inner-page topic-page"><h1>'+escape(topic.title)+'</h1><div class="topic-intro">'+topic.intro.map(p=>'<p>'+escape(p)+'</p>').join('')+'</div><h2>Selected work</h2><div class="topic-projects">'+cards+'</div><p>Interested in working together or discussing research? <a class="underlink" href="/contact/">Get in touch</a> or <a class="underlink" href="/projects/">browse all projects</a>.</p></main>'
 let html=topicTemplate.replace(/<main id="main"[\s\S]*?<\/main>/,main)
 html=html.replace(/<title>.*?<\/title>/,'<title>'+escape(topic.snippet)+'</title>')
 html=html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,'$1'+escape(topic.desc)+'"')
 html=html.replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,'$1'+escape(topic.snippet)+'"')
 html=html.replaceAll(origin+'/projects/"',url+'"').replace(' aria-current="page"','')
 html=html.replace('<head>','<head>\n  <meta http-equiv="Content-Security-Policy" content="'+publicContentPolicy+'">')
 mkdirSync('public'+path,{recursive:true})
 writeFileSync('public'+path+'index.html',html)
}
writeFileSync('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['/', '/journey/', '/projects/', '/gallery/', '/contact/', '/certifications/', ...topics.map(topic=>'/'+topic.slug+'/')].map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n')
writeFileSync('public/robots.txt', readFileSync('robots.txt','utf8'))
const llmsIndex = readFileSync('llms.txt', 'utf8')
writeFileSync('public/llms.txt', llmsIndex)
writeFileSync('public/llm.txt', llmsIndex)
writeFileSync('public/llm.md', readFileSync('llm.md', 'utf8'))
