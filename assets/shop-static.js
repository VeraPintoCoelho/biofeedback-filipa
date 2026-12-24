(()=>{
 const $=s=>document.querySelector(s),menu=$('.menu'),nav=$('.links');
 menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
 $('#year').textContent=new Date().getFullYear();
 try{const c=JSON.parse(localStorage.getItem('biofeedbackshop_cart_v1')||'{}');const n=Object.values(c).reduce((s,q)=>s+(Number.isInteger(q)&&q>0?Math.min(q,99):0),0);$('#shop-cart-count').textContent=n;$('.shop-cart-link').setAttribute('aria-label','Carrinho de compras, '+n+' artigos');}catch(e){}
 function season(){const active=Date.now()<Date.parse('2027-01-16T00:00:00Z');document.querySelectorAll('[data-seasonal]').forEach(x=>x.hidden=!active);document.querySelectorAll('[data-after-campaign]').forEach(x=>x.hidden=active);}
 season();setInterval(season,1000);
 const g=$('.shop-gallery');if(!g)return;
 const picture=g.querySelector('figure img'),caption=g.querySelector('figcaption'),thumbs=[...g.querySelectorAll('.shop-thumb')],note=g.querySelector('.shop-media-note');
 const select=b=>{if(!b||b.hidden)return;thumbs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));note.hidden=true;picture.referrerPolicy='no-referrer';picture.src=b.dataset.src;picture.alt=$('h1').textContent+' — '+b.dataset.photoCaption;caption.textContent=b.dataset.photoCaption;};
 function fail(b){if(b)b.hidden=true;const next=thumbs.find(x=>!x.hidden);if(next)select(next);else{picture.removeAttribute('src');note.hidden=false;caption.textContent='';}}
 picture.addEventListener('error',()=>fail(thumbs.find(x=>x.getAttribute('aria-pressed')==='true')));
 thumbs.forEach(b=>{const im=b.querySelector('img');im.referrerPolicy='no-referrer';im.addEventListener('error',()=>{b.hidden=true;if(b.getAttribute('aria-pressed')==='true')fail(b);});if(im.complete&&!im.naturalWidth)b.hidden=true;b.addEventListener('click',()=>select(b));});
 const first=thumbs.find(b=>!b.hidden);if(first)select(first);else fail();
})();
