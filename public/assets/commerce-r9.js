(()=>{'use strict';
let open=false;
document.addEventListener('click',e=>{const b=e.target.closest('.eqm-r9-filter-toggle');if(!b)return;open=!b.closest('.eqm-r9-filters').classList.contains('is-open');b.closest('.eqm-r9-filters').classList.toggle('is-open',open);b.setAttribute('aria-expanded',String(open));});
const app=document.getElementById('app');if(app)new MutationObserver(()=>{const b=app.querySelector('.eqm-r9-filter-toggle');if(b&&open&&!b.closest('.eqm-r9-filters').classList.contains('is-open')){b.closest('.eqm-r9-filters').classList.add('is-open');b.setAttribute('aria-expanded','true');}}).observe(app,{childList:true});
})();
