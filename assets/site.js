/* Shared script for every page of mehedihasan.ca */
fetch('https://mehedihasan.goatcounter.com/counter/TOTAL.json').then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&d.count){document.getElementById('visits-n').textContent=d.count;document.getElementById('visits').hidden=false}}).catch(function(){});
{
 // grouped menu: click or tap to open, one at a time
 const dds=[...document.querySelectorAll('.nav .dd')];
 const closeAll=x=>dds.forEach(d=>{if(d!==x){d.classList.remove('open');d.querySelector('.ddb').setAttribute('aria-expanded','false')}});
 dds.forEach(d=>{const bt=d.querySelector('.ddb');
  bt.addEventListener('click',e=>{e.stopPropagation();const o=!d.classList.contains('open');closeAll(d);d.classList.toggle('open',o);bt.setAttribute('aria-expanded',o)});
  d.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>closeAll()))});
 document.addEventListener('click',e=>{if(!e.target.closest('.dd'))closeAll()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
 // contact popup: every "#contact" link opens it
 const cm=document.getElementById('cmodal');
 if(cm&&cm.showModal){
  document.querySelectorAll('a[data-contact]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();closeAll();cm.showModal()}));
  cm.querySelector('.x').onclick=()=>cm.close();
  cm.addEventListener('click',e=>{if(e.target===cm)cm.close()});
  }
 // email: assembled by script so simple scrapers don't find it
 {const a=['thinfilmlab','mehedihasan.ca'].join('@');
  document.querySelectorAll('.em-addr').forEach(e=>e.textContent=a);
  document.querySelectorAll('.em-link').forEach(l=>l.href='mailto:'+a);
  document.querySelectorAll('.em-copy').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(a);b.textContent='Copied'}catch(err){const r=document.createRange();r.selectNodeContents(b.previousElementSibling.querySelector('.em-addr'));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',1600)}))}
 // die array on the TFT wafer card
 const t=document.getElementById('tft-dies');
 if(t){let s='';for(let r=0;r<9;r++)for(let c=0;c<6;c++){const x=118+c*14,y=34+r*13;if((x+5-160)**2+(y+5-90)**2<66**2)s+=`<rect x="${x}" y="${y}" width="12" height="11" rx="1" fill="#2c4a7a" stroke="#4cc9c0" stroke-width=".6"/>`}t.innerHTML=s}
 const yrEl=document.getElementById('yr');if(yrEl)yrEl.textContent=new Date().getFullYear();
 const nm=document.getElementById('nmore'),nl=document.getElementById('nlist');
 if(nm&&nl){if(!nl.querySelector('.old'))nm.hidden=true;nm.addEventListener('click',()=>{const o=nl.classList.toggle('all');nm.textContent=o?'Show fewer':'Show all updates';nm.setAttribute('aria-expanded',o)})}
 // live per-paper citation counts from OpenAlex; page keeps its typed-in numbers if this fails
 {const rows=[...document.querySelectorAll('.pubs li')].map(li=>{const m=(li.querySelector('.m')||{}).textContent||'';const d=m.match(/doi:(\S+)/i);return d?{li,doi:d[1].replace(/[.,;]+$/,'').toLowerCase()}:null}).filter(Boolean);
  if(rows.length&&window.fetch){const ctl=new AbortController();setTimeout(()=>ctl.abort(),8000);
   fetch('https://api.openalex.org/works?filter=doi:'+rows.map(r=>r.doi).join('%7C')+'&select=doi,cited_by_count&per-page=50',{signal:ctl.signal}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{const by={};(j.results||[]).forEach(w=>{if(w.doi)by[String(w.doi).toLowerCase().replace('https://doi.org/','')]=Number(w.cited_by_count)||0});let n=0;rows.forEach(r=>{const c=by[r.doi];if(c===undefined)return;const acts=r.li.querySelector('.acts');if(!acts)return;const s=document.createElement('span');s.className='cites';s.textContent=c===1?'Cited once':'Cited '+c+' times';acts.appendChild(s);n++});if(n)document.getElementById('live-note').style.display='block'}).catch(()=>{})}}
 // copy citation
 document.querySelectorAll('.pl.cite').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.cite);b.textContent='Copied';b.classList.add('done');setTimeout(()=>{b.textContent='Copy citation';b.classList.remove('done')},1800)}catch(e){prompt('Copy citation:',b.dataset.cite)}}));
 // gallery: placeholders, filter, lightbox
 const ph='<div class="ph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg></div>';
 const figs=[...document.querySelectorAll('#ggrid .gi')];
 figs.forEach(f=>{const im=f.querySelector('img');const miss=()=>{im.remove();f.insertAdjacentHTML('afterbegin',ph);f.dataset.empty='1';f.style.cursor='default'};if(im.complete&&!im.naturalWidth)miss();else im.addEventListener('error',miss)});
 document.querySelectorAll('.gtabs button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.gtabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));figs.forEach(f=>f.hidden=!(b.dataset.f==='all'||f.dataset.cat===b.dataset.f))}));
 const lb=document.getElementById('lb');
 if(lb){const li=lb.querySelector('img'),lp=lb.querySelector('p');let cur=0;
  const shown=()=>figs.filter(f=>!f.hidden&&!f.dataset.empty);
  const show=i=>{const L=shown();if(!L.length)return;cur=(i+L.length)%L.length;const f=L[cur],im=f.querySelector('img');li.src=im.src;li.alt=im.alt;lp.textContent=f.querySelector('figcaption').innerText.replace('\n',' · ');lb.classList.add('open')};
  figs.forEach(f=>{const go=()=>{if(f.dataset.empty)return;show(shown().indexOf(f))};f.addEventListener('click',go);f.addEventListener('keydown',e=>{if(e.key==='Enter')go()})});
  lb.querySelector('.x').onclick=()=>lb.classList.remove('open');lb.querySelector('.pv').onclick=()=>show(cur-1);lb.querySelector('.nx').onclick=()=>show(cur+1);
  lb.addEventListener('click',e=>{if(e.target===lb)lb.classList.remove('open')});
  document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')lb.classList.remove('open');if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)})}
}
{const z=document.getElementById('zoom');if(z){const zi=z.querySelector('img');document.querySelectorAll('a.zoomable').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const im=a.querySelector('img');zi.src=a.getAttribute('href');zi.alt=im?im.alt:'';z.showModal()}));z.querySelector('.x').onclick=()=>z.close();z.addEventListener('click',e=>{if(e.target===z||e.target===zi)z.close()})}}
{const ok=/(^|\.)mehedihasan\.ca$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
 const load=()=>{if(window.__mhEdit)return window.__mhEdit.open();const s=document.createElement('script');s.src='/assets/edit.js?v=1';document.body.appendChild(s)};
 if(ok){document.querySelectorAll('[data-edit-w]').forEach(w=>w.hidden=false);
  document.querySelectorAll('a[data-edit]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();load()}));
  if(location.hash==='#edit')load()}}
/* WhatsApp: number assembled only on tap, so it is not in the page source */
document.addEventListener('click',e=>{const a=e.target.closest('a[data-wa]');if(!a)return;e.preventDefault();const n=['1','902','402','9578'].join('');window.open('https://wa.me/'+n,'_blank','noopener')});
