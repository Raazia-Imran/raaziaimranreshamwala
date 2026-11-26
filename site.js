'use strict';

const byId = id => document.getElementById(id);
const groups = ['All', 'Technical', 'Research', 'Freelance', 'Community'];
const pageSize = 6;
const dialog = byId('project-dialog');
let selected = 'All';
let visibleCount = pageSize;

function make(tag, className, label) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (label) element.textContent = label;
  return element;
}

function details(project) {
  byId('dialog-category').textContent = project.category + ' / ' + project.type;
  byId('dialog-title').textContent = project.title;
  byId('dialog-copy').textContent = project.description;
  byId('dialog-tools').textContent = project.technologies.join(' · ');
  const links = byId('dialog-links');
  links.replaceChildren();
  const externalLabel = project.live?.includes('doi.org') ? 'Read the paper' : 'Visit project';
  const destinations = [[externalLabel, project.live], ['GitHub repository', project.github], ['Related repository', project.relatedGithub]];
  for (const [label, href] of destinations) {
    if (!href) continue;
    const link = make('a', '', label);
    link.href = href;
    links.append(link);
  }
  dialog.showModal();
}

function projectButton(project, className) {
  const button = make('button', className);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'View ' + project.title + ' details');
  button.addEventListener('click', () => details(project));
  return button;
}

for (const [title, cover] of [['ReThread', 'rethread'], ['HosH Integrity', 'hosh'], ['AI-generated code', 'ethics']]) {
  const project = projects.find(item => item.title === title);
  const card = projectButton(project, 'feature');
  const art = make('span', 'art-card');
  const image = make('img');
  image.src = 'assets/' + cover + '.webp';
  image.alt = '';
  image.width = image.height = 724;
  image.loading = 'lazy';
  art.append(image, make('span', 'art-label', project.category));
  card.append(art, make('span', 'card-name', project.title), make('span', 'feature-type', project.type));
  byId('features').append(card);
}

function selectGroup(group) {
  selected = groups.includes(group) ? group : 'All';
  visibleCount = pageSize;
  for (const filter of byId('filters').children) filter.setAttribute('aria-pressed', String(filter.textContent === selected));
  renderProjects();
}

for (const group of groups) {
  const filter = make('button', 'filter', group);
  filter.type = 'button';
  filter.addEventListener('click', () => selectGroup(group));
  byId('filters').append(filter);
}

function renderProjects() {
  const query = byId('query').value.toLowerCase().trim();
  const matches = projects.filter(project => {
    const corpus = [project.title, project.type, project.description, project.category, ...project.technologies].join(' ').toLowerCase();
    return (selected === 'All' || project.category === selected) && corpus.includes(query);
  });
  const list = byId('project-list');
  list.replaceChildren();
  for (const project of matches.slice(0, visibleCount)) {
    const row = projectButton(project, 'project-row');
    const plus = make('span', 'row-plus', '+');
    plus.setAttribute('aria-hidden', 'true');
    row.append(make('span', 'row-title', project.title), make('span', 'row-type', project.type), make('span', 'category', project.category), plus);
    list.append(row);
  }
  byId('count').textContent = matches.length ? Math.min(visibleCount, matches.length) + ' of ' + matches.length + (matches.length === 1 ? ' entry' : ' entries') : 'No matches. Try another term or category.';
  byId('more').hidden = matches.length <= visibleCount;
}
byId('more').addEventListener('click', () => {
  const firstNew = visibleCount;
  visibleCount += pageSize;
  renderProjects();
  byId('project-list').children[firstNew]?.focus({preventScroll:true});
});
byId('query').addEventListener('input', () => { visibleCount = pageSize; renderProjects(); });
for (const link of document.querySelectorAll('[data-filter]')) {
  link.addEventListener('click', () => { byId('query').value = ''; selectGroup(link.dataset.filter); });
}
byId('dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
});
selectGroup('All');

if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
  const scene = document.querySelector('.art-wrap');
  const frame = scene.querySelector('.window');
  scene.addEventListener('pointermove', event => {
    const box = scene.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    frame.style.transform = 'perspective(850px) rotate(3deg) rotateY(' + x * 10 + 'deg) rotateX(' + -y * 8 + 'deg)';
  });
  scene.addEventListener('pointerleave', () => { frame.style.transform = ''; });
}
