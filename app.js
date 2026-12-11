'use strict';
const theme=document.getElementById('theme');
function setTheme(light){document.body.classList.toggle('light',light);theme.textContent=light?'☾':'☼';theme.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');try{localStorage.setItem('rk-theme',light?'light':'dark')}catch{}}
try{setTheme(localStorage.getItem('rk-theme')==='light')}catch{setTheme(false)}
theme.addEventListener('click',()=>setTheme(!document.body.classList.contains('light')));
const filters=[...document.querySelectorAll('.filter')];const projects=[...document.querySelectorAll('.project')];
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});projects.forEach(p=>p.hidden=category!=='all'&&!p.dataset.category.split(' ').includes(category)); document.getElementById('filter-result').textContent='Showing '+projects.filter(p=>!p.hidden).length+' projects';}));
