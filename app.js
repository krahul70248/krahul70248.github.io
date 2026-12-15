'use strict';
const theme=document.getElementById('theme');
const systemTheme=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: light)'):null;
let preference=null;
try{
 const saved=localStorage.getItem('rk-theme');
 if(saved==='light'||saved==='dark')preference=saved;
}catch{}
function setTheme(light){
 document.body.classList.toggle('light',light);
 theme.textContent=light?'☾':'☼';
 const label=light?'Switch to dark theme':'Switch to light theme';
 theme.setAttribute('aria-label',label);
 theme.setAttribute('title',label);
 const meta=typeof document.querySelector==='function'?document.querySelector('meta[name="theme-color"]'):null;
 if(meta)meta.setAttribute('content',light?'#f4f7fc':'#0a101b');
}
function applyPreference(){setTheme(preference!==null?preference==='light':Boolean(systemTheme?.matches))}
applyPreference();
theme.addEventListener('click',()=>{
 preference=document.body.classList.contains('light')?'dark':'light';
 setTheme(preference==='light');
 try{localStorage.setItem('rk-theme',preference)}catch{}
});
systemTheme?.addEventListener?.('change',()=>{if(preference===null)applyPreference()});
const filters=[...document.querySelectorAll('.filter')];
const projects=[...document.querySelectorAll('.project')];
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});projects.forEach(p=>p.hidden=category!=='all'&&!p.dataset.category.split(' ').includes(category)); document.getElementById('filter-result').textContent='Showing '+projects.filter(p=>!p.hidden).length+' projects';}));
