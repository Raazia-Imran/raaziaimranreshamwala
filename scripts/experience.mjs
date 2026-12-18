import {readFileSync, writeFileSync} from 'node:fs'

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
const origin = 'https://raaziaimranreshamwala.pages.dev'
const escape = (value = '') => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
const projectURL = project => '/projects/?project=' + encodeURIComponent(project.title)
function publicURL(value) {
 if(typeof value!=='string'||!value.trim())return '';
 try {
  const url=new URL(value,origin)
  if(url.protocol!=='https:'||url.username||url.password)return '';
  return value.startsWith('/')&&url.origin===origin ? value : url.href
 }catch{return ''}
}
const projectDestination = project => [project.doi,project.live,project.github].find(value=>publicURL(value))

writeFileSync('public/assets/defaults.js', 'const experienceDefaults = ' + JSON.stringify(experience) + ';\nconst journeyDefaults = ' + JSON.stringify(journey) + ';\n')

const highlights = experience.collections.map(({_key, title, projects: references}) =>
  '<section class="collection" id="work-' + escape(_key) + '"><h3>' + escape(title) + '</h3><div class="collection-cards">' +
  references.map(reference => {
    const project = byId.get(reference._ref)
    if (!project) throw new Error('Unknown featured project ' + reference._ref)
    const initials = project.title.split(/\s/).slice(0, 3).map(word => word[0]).join('').toUpperCase()
    return '<a class="feature" href="' + projectURL(project) + '"><span class="art-card">' +
      (publicURL(project.cover) ? '<img src="' + escape(publicURL(project.cover)) + '" alt="" loading="lazy">' : '<span class="cover-type">' + escape(initials) + '</span>') +
      '</span><span class="card-name">' + escape(project.title) + '</span><span class="feature-type">' + escape(project.type) + '</span></a>'
  }).join('') + '</div></section>'
).join('\n')
function projectLinkLabel(project){
 if(publicURL(project.doi))return 'Read paper'
 if(publicURL(project.live))return 'Open project'
 return 'View repository'
}
const archive = '<div class="static-projects">' + projects.map(project =>
  '<article><h2>' + escape(project.title) + '</h2><p>' + escape(project.description) + '</p>' +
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
writeFileSync('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['/', '/journey/', '/projects/', '/gallery/', '/contact/', '/certifications/'].map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n')
writeFileSync('public/robots.txt', 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n')
const llmsIndex = readFileSync('llms.txt', 'utf8')
writeFileSync('public/llms.txt', llmsIndex)
writeFileSync('public/llm.txt', llmsIndex)
writeFileSync('public/llm.md', readFileSync('llm.md', 'utf8'))
