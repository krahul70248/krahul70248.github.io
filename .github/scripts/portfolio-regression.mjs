import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {test} from 'node:test';
const root=process.cwd(), read=f=>fs.readFileSync(path.join(root,f),'utf8');
const home=read('index.html'),brief=read('brief.html'), origin='https://krahul70248.github.io';
test('all internal pages, assets, links and anchors exist with unique IDs',()=>{
 for(const [name,html] of [['index.html',home],['brief.html',brief]]){
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length,name);
  for(const [,attribute,value] of html.matchAll(/\b(href|src)="([^"]+)"/g)){
   if(/^(data:|mailto:|tel:)/i.test(value))continue;
   const u=new URL(value,origin+'/'+name);
   if(u.origin!==origin)continue;
   const file=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1));
   assert.ok(fs.existsSync(path.join(root,file)),`${name}: missing ${attribute} ${value}`);
   if(u.hash&&file.endsWith('.html'))assert.ok(read(file).includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),`${name}: missing anchor ${value}`);
  }
 }
});
test('production links, canonical, robots and sitemap stay synchronized',()=>{
 for(const name of ['bizpilot-ai','vidsense-ai','decision-compass','diksha-enterprises'])
   assert.ok(home.includes('href="https://'+name+'.krahul70248.workers.dev/"'),name);
 assert.doesNotMatch(home,/href="https:\/\/[^"]+\.chatgpt\.site/);
 assert.match(home,/<link rel="canonical" href="https:\/\/krahul70248\.github\.io\/"/);
 assert.match(home,/<meta name="google-site-verification" content="[^"]+"/);
 assert.match(read('robots.txt'),/Allow: \/[\r\n]/);
 assert.match(read('robots.txt'),/Sitemap: https:\/\/krahul70248\.github\.io\/sitemap\.xml/);
 for(const [,u] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)){
   assert.equal(new URL(u).origin,origin);assert.ok(fs.existsSync(path.join(root,new URL(u).pathname.slice(1)||'index.html')));
 }
});
test('both download and preview links lead to genuine PDF files',()=>{
 const pdfs=fs.readdirSync(root).filter(f=>f.endsWith('.pdf'));assert.equal(pdfs.length,2);
 for(const f of pdfs){
  const b=fs.readFileSync(path.join(root,f));assert.equal(b.subarray(0,4).toString(),'%PDF');
  assert.ok(b.length>1000);assert.ok(b.subarray(-1024).toString().includes('%%EOF'));
  assert.equal([...home.matchAll(new RegExp('href="'+f.replaceAll('.','\\.')+'"','g'))].length,2);
 }
});
test('theme preference and all project filters work with normal or denied local storage',()=>{
 const classes=()=>{const s=new Set();return {toggle(c,on){on?s.add(c):s.delete(c)},contains:c=>s.has(c)}};
 const make=attrs=>({dataset:attrs,hidden:false,classList:classes(),setAttribute(k,v){this[k]=v},addEventListener(n,f){this[n]=f}});
 const categories=[...home.matchAll(/class="project(?: [^"]*)?" data-category="([^"]+)"/g)].map(x=>x[1]);assert.equal(categories.length,9);
 const filterNames=[...home.matchAll(/data-filter="([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(filterNames,['all','ai','web','tools']);
 for(const allowStorage of [true,false]){
  const buttons=filterNames.map(filter=>make({filter})),projects=categories.map(category=>make({category})),theme=make({}),result=make({});
  const doc={body:{classList:classes()},getElementById:id=>id==='theme'?theme:result,querySelectorAll:sel=>sel==='.filter'?buttons:projects};
  const storage={getItem(){if(!allowStorage)throw Error('denied');return 'light'},setItem(k,v){if(!allowStorage)throw Error('denied');this.last=v}};
  vm.runInNewContext(read('app.js'),{document:doc,localStorage:storage});
  assert.equal(doc.body.classList.contains('light'),allowStorage);
  theme.click();assert.equal(doc.body.classList.contains('light'),!allowStorage);
  for(const button of buttons){button.click();const expected=categories.filter(c=>button.dataset.filter==='all'||c.split(' ').includes(button.dataset.filter)).length;
   assert.equal(projects.filter(p=>!p.hidden).length,expected);assert.equal(result.textContent,'Showing '+expected+' projects');
   assert.equal(button['aria-pressed'],'true');assert.equal(buttons.filter(b=>b['aria-pressed']==='true').length,1);
  }
 }
});

test('flagship and team project stay reachable from both entry points',()=>{
 for(const html of [home,brief]){
  assert.ok(html.includes('href="https://jan-drishti-gules.vercel.app/"'));
  assert.ok(html.includes('docs/jan-drishti/README.md'));
  assert.ok(html.includes('docs/vigilens/verification.md'));
 }
 assert.match(home,/id="projects">\s*<article class="project flagship"/);
 assert.ok(home.includes('Showing 9 projects'));
});

test('recruiter contact uses the preferred email consistently',()=>{
 const preferred='krahul70249@gmail.com';
 for(const html of [home,brief]){
  const emailLinks=[...html.matchAll(/href="mailto:([^"]+)"/g)].map(m=>m[1]);
  assert.ok(emailLinks.length>0);
  assert.ok(emailLinks.every(email=>email===preferred));
  assert.ok(!html.includes('krahul70248@gmail.com'));
 }
});


test('JAN-DRISHTI engineering evidence and current upstream submissions are visible',()=>{
 const evidence=home.match(/<section[^>]*id="evidence"[\s\S]*?<\/section>/)?.[0]??'';
 assert.match(evidence,/id="jan-drishti-evidence"/);
 for(const label of ['101</strong>','71</strong>','69</strong>','4/4</strong>','Unknown is not zero','Validation boundary','spending.test.mjs','49164219768'])assert.ok(evidence.includes(label),label);
 assert.match(home,/href="#jan-drishti-evidence"/);assert.match(brief,/101 public evidence entries/);
 for(const [prefix,first,last] of [['https://github.com/google/quota-monitoring-solution/pull/',104,109],['https://github.com/deepseek-ai/DeepSeek-VL2/pull/',159,165]])for(let n=first;n<=last;n++)assert.ok(home.includes('href="'+prefix+n+'"'),prefix+n);
 for(const label of ['6 open · 0 merged','7 open · 0 merged','21 open · 0 merged'])assert.equal(home.split(label).length,2,label);
 const contributionSection=home.match(/<section[^>]*id="contributions"[\s\S]*?<\/section>/)?.[0]??'';
 const upstream=new Set([...contributionSection.matchAll(/href="(https:\/\/github\.com\/[^"/]+\/[^"/]+\/pull\/\d+)"/g)].map(m=>m[1]).filter(url=>!url.includes('/krahul70248/')&&!url.includes('/imssurya/aftercheck/')&&!url.includes('/tharushaudana/TharOS/')));
 assert.equal(upstream.size,34,'all open upstream PR links must be visible');
 assert.ok(home.includes('34</strong><span>Open upstream PRs'));
 assert.ok(brief.includes('34 open upstream submissions across 14 projects'));
 assert.ok(home.includes('href="https://github.com/krahul70248/Decision-Compass/pull/1"'));
});

test('both public pages have unique canonical URLs, crawlable metadata and share previews',()=>{
 for(const [html,url] of [[home,origin+'/'],[brief,origin+'/brief.html']]){
  assert.ok(html.includes('<link rel="canonical" href="'+url+'"'));
  assert.ok(html.includes('<meta property="og:url" content="'+url+'"'));
  for(const name of ['description','twitter:card','robots'])assert.match(html,new RegExp('<meta name="'+name+'" content="[^"]+"'));
  for(const name of ['og:title','og:description','og:image','og:image:alt'])assert.match(html,new RegExp('<meta property="'+name+'" content="[^"]+"'));
  assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/);
 }
 assert.match(home,/<main id="main" tabindex="-1">/);
 assert.match(home,/<h1>Rahul Kumar <em>Software engineer<\/em><\/h1>/);
 assert.match(read('style.css'),/\.header nav\{[^}]*flex-wrap:wrap/);
 assert.match(read('style.css'),/prefers-reduced-motion:reduce/);
});

test('system theme is respected until an explicit choice, including denied storage',()=>{
 const script=read('app.js');
 for(const saved of [null,'dark','light','invalid','denied']){
  let light=false, stored=null, writes=0, themeColor;
  const theme={setAttribute(k,v){this[k]=v},addEventListener(n,f){this[n]=f}};
  const media={matches:true,addEventListener(n,f){this[n]=f}};
  const body={classList:{toggle(k,v){light=v},contains(){return light}}};
  const doc={body,getElementById:id=>theme,querySelectorAll:()=>[],querySelector:()=>({setAttribute(k,v){themeColor=v}})};
  const storage={getItem(){if(saved==='denied')throw Error('denied');return saved},setItem(k,v){if(saved==='denied')throw Error('denied');stored=v;writes++}};
  vm.runInNewContext(script,{document:doc,localStorage:storage,matchMedia:()=>media});
  assert.equal(light,saved!=='dark');
  assert.equal(writes,0,'initial render must not override a system preference');
  assert.equal(themeColor,light?'#f4f7fc':'#0a101b');
  media.matches=false;media.change();
  assert.equal(light,saved==='light');
  theme.click();assert.equal(theme['aria-label'],light?'Switch to dark theme':'Switch to light theme');
  if(saved!=='denied')assert.equal(stored,light?'light':'dark');
  const selected=light;media.matches=!selected;media.change();assert.equal(light,selected);
 }
});

test('published contribution status distinguishes passed contributor gates from merges',()=>{
 for(const html of [home,brief]){
  assert.ok(html.includes('Microsoft CLA passed on all five'));
  assert.match(html,/(all eight|eight) AboutCode DCO checks passed/);
  assert.doesNotMatch(html,/Microsoft contributor agreement pending|DCO sign-offs? remain pending/);
 }
});

test('personal profile structured data and sitemap establish a consistent crawlable identity',()=>{
 const extract=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
 const graph=extract(home)['@graph'],site=graph.find(x=>x['@type']==='WebSite'),profile=graph.find(x=>x['@type']==='ProfilePage');
 assert.equal(site.url,origin+'/');assert.equal(profile.url,origin+'/');assert.equal(profile.mainEntity.name,'Rahul Kumar');
 assert.equal(profile.mainEntity.alternateName,'krahul70248');assert.equal(profile.mainEntity.affiliation.name,'Indian Institute of Information Technology Lucknow');
 assert.equal(profile.isPartOf['@id'],site['@id']);assert.equal(site.publisher['@id'],profile.mainEntity['@id']);
 assert.equal(extract(brief).about['@id'],profile.mainEntity['@id']);assert.equal(extract(brief).url,origin+'/brief.html');
 assert.match(home,/<title>Rahul Kumar \| IIIT Lucknow/);assert.match(brief,/<title>Rahul Kumar \| IIIT Lucknow/);
 const sitemap=read('sitemap.xml');assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]),[origin+'/',origin+'/brief.html']);
 assert.equal([...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)].length,2);
 assert.match(sitemap,/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
});

test('plain text sitemap fallback matches the published XML sitemap',()=>{
 const canonical=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
 assert.deepEqual(read('sitemap.txt').trim().split('\n'),canonical);
 assert.match(read('.github/workflows/deploy-pages.yml'),/sitemap\.xml sitemap\.txt/);
 assert.match(home,/>Open BizPilot AI<\/a>/); assert.match(home,/>Shop Diksha Enterprises Kunauli<\/a>/);
});

test('recent first-party engineering evidence links are labeled as drafts on both public entry points',()=>{
 for(const [repo,number] of [['BizPilot-AI',19],['VidSense-AI',27],['Decision-Compass',3],['Diksha-Enterprises',4]]){
  const url='https://github.com/krahul70248/'+repo+'/pull/'+number;
  for(const html of [home,brief]){
   assert.match(html,new RegExp('href="'+url+'"[^>]*>Draft engineering review</a>'));
  }
 }
 assert.equal((brief.match(/not deployed\)/g)||[]).length,4);
 // The private JAN-DRISHTI draft remains off the public portfolio.
 assert.doesNotMatch(home+brief,/github\.com\/krahul70248\/JAN-DRISHTI\/pull\/19/);
});
