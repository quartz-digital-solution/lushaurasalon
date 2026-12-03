const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.navlinks');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false')}));
let installPrompt;const installDialog=document.querySelector('#install-dialog');const installButtons=document.querySelectorAll('[data-install]');
function installed(){return matchMedia('(display-mode: standalone)').matches || navigator.standalone===true}
function updateInstall(){installButtons.forEach(b=>b.hidden=installed())}updateInstall();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;updateInstall()});
window.addEventListener('appinstalled',()=>{installPrompt=null;installButtons.forEach(b=>b.hidden=true);installDialog?.close()});
installButtons.forEach(b=>b.addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}else if(installDialog){installDialog.showModal()}}));
document.querySelectorAll('[data-dismiss]').forEach(b=>b.addEventListener('click',()=>installDialog?.close()));
if('serviceWorker' in navigator && location.protocol!=='file:'){const workerURL=new URL('../sw.js',document.currentScript.src);window.addEventListener('load',()=>navigator.serviceWorker.register(workerURL).catch(()=>{}))}
const filters=document.querySelectorAll('.filter'),cards=document.querySelectorAll('.catalog-card');
filters.forEach(f=>f.addEventListener('click',()=>{filters.forEach(b=>{b.classList.toggle('active',b===f);b.setAttribute('aria-pressed',String(b===f))});cards.forEach(c=>c.hidden=f.dataset.filter!=='all'&&c.dataset.category!==f.dataset.filter)}));
const form=document.querySelector('#enquiry-form');
if(form){
const service=form.elements.service;const requested=new URLSearchParams(location.search).get('service');if(requested&&[...service.options].some(o=>o.value===requested))service.value=requested;
const date=form.elements.date;const now=new Date();date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
function message(){const f=new FormData(form);return 'Hello Lush Aura! I would like to enquire about an appointment.\n\nName: '+f.get('name')+'\nPhone: '+f.get('phone')+'\nService: '+f.get('service')+'\nPreferred date: '+(f.get('date')||'Flexible')+'\nPreferred time: '+(f.get('time')||'Flexible')+'\nMessage: '+(f.get('message')||'None')+'\n\nPlease confirm availability and current price. Thank you!'}
function showStatus(){document.querySelector('#enquiry-status').textContent='Your message is ready in WhatsApp. Please send it there; the salon will confirm availability.'}
form.addEventListener('submit',e=>{e.preventDefault();window.location.href='https://wa.me/919995427878?text='+encodeURIComponent(message());showStatus()});
}
