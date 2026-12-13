/* Shows the owner's "Sign in to edit" link on the real site and loads the editor only when tapped. */
{const ok=/(^|\.)mehedihasan\.ca$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
 const load=()=>{if(window.__mhEdit)return window.__mhEdit.open();const s=document.createElement('script');s.src='/assets/edit.js?v=1';document.body.appendChild(s)};
 if(ok){document.querySelectorAll('[data-edit-w]').forEach(w=>w.hidden=false);
  document.querySelectorAll('a[data-edit]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();load()}));
  if(location.hash==='#edit')load();
  addEventListener('hashchange',()=>{if(location.hash==='#edit')load()})}}
