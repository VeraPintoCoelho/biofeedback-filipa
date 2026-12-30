
(function(){
  'use strict';
  const key='biofeedbackshop_ads_measurement_v1';
  const allowed=new Set(['shop_lead_confirmed','shop_contact_click','shop_add_to_cart','shop_begin_checkout','shop_view_product']);
  let preference=null, loaded=false, lastProduct='';
  try { const saved=localStorage.getItem(key); if(saved==='granted'||saved==='denied') preference=saved; } catch(e){}
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  gtag('set','allow_ad_personalization_signals',false);
  function updateConsent(granted) {
    gtag('consent','update',{ad_storage:granted?'granted':'denied',ad_user_data:granted?'granted':'denied',ad_personalization:'denied',analytics_storage:'denied'});
  }
  function loadContainer(){
    if(loaded||preference!=='granted')return;
    loaded=true;
    updateConsent(true);
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tag=document.createElement('script');
    tag.async=true;
    tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-5C4ZRXHH';
    document.head.appendChild(tag);
  }
  function track(event,details){
    // No names, email addresses, phone numbers, addresses, form text or health data.
    try{
      if(preference!=='granted'||!allowed.has(event))return;
      const payload={event};
      if(event==='shop_lead_confirmed'&&['equipment','training','mixed','order_request','general'].includes(details?.lead_type))payload.lead_type=details.lead_type;
      if(event==='shop_contact_click'&&['whatsapp','email','phone'].includes(details?.contact_method))payload.contact_method=details.contact_method;
      // Track only approved product identifiers, never free text or customer input.
      if((event==='shop_add_to_cart'||event==='shop_view_product')&&typeof details?.product_id==='string'){
        const id=details.product_id;
        const known=id==='formacao-completa'||Array.from(document.querySelectorAll('[data-shop-product]')).some(el=>el.dataset.shopProduct===id);
        if(known)payload.product_id=id;
      }
      window.dataLayer.push(payload);
    }catch(e){}
  }
  function lead(data,order){
    try{
      const selected=String(data.get('interesse')||'').split(',').map(x=>x.trim());
      const type=data.get('tipo');
      const training=selected.includes('Formação em Biofeedback')||type==='Conversa sobre formação';
      const equipment=selected.some(x=>['Mandelay Q9','SCIO','Softwares','Trade-in / Retomas','Acessórios','Acessórios para animais','Outros equipamentos'].includes(x))||
        ['Demonstração de equipamento','Demonstração de software','Orientação na escolha do equipamento','Informação sobre retoma'].includes(type);
      const lead_type=order||type==='Pedido de encomenda'?'order_request':training&&equipment?'mixed':training?'training':equipment?'equipment':'general';
      track('shop_lead_confirmed',{lead_type});
    }catch(e){}
  }
  function view(){
    if(preference!=='granted')return;
    const product=Array.from(document.querySelectorAll('[data-shop-product]')).find(el=>!el.hidden&&location.hash==='#'+el.id);
    const id=product?.dataset.shopProduct||'';
    if(id&&id!==lastProduct)track('shop_view_product',{product_id:id});
    lastProduct=id;
  }
  window.shopMeasurement={track,lead};
  if(preference==='granted')loadContainer();
  document.addEventListener('DOMContentLoaded',()=>{
    const banner=document.getElementById('shop-measurement-consent');
    const opener=document.getElementById('shop-measurement-preferences');
    const accept=document.getElementById('shop-measurement-accept');
    const reject=document.getElementById('shop-measurement-reject');
    const close=document.getElementById('shop-measurement-close');
    function show(){
      banner.hidden=false;
      close.hidden=preference===null;
      document.getElementById('shop-measurement-title').focus({preventScroll:true});
    }
    function hide(){banner.hidden=true;}
    function choose(value){
      // A reload after withdrawal stops the already loaded container; it is never
      // reloaded with denied consent. Warn before losing unsent form data.
      const revoke=preference==='granted'&&value==='denied'&&loaded;
      if(revoke&&!window.confirm('Ao retirar o consentimento, a página será recarregada. Os dados ainda não enviados nos formulários poderão perder-se. Continuar?'))return;
      preference=value;
      try{localStorage.setItem(key,value);}catch(e){}
      hide();
      if(revoke){
        updateConsent(false);
        try {
          // Remove first-party Google Ads click-measurement cookies where accessible.
          for(const row of document.cookie.split(';')){
            const name=row.split('=')[0].trim();
            if(/^_gcl_/.test(name)){
              for(const domain of ['',location.hostname,'.'+location.hostname,'.biofeedbackshop.com']){
                document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
              }
            }
          }
        }catch(e){}
        location.reload();
        return;
      }
      if(value==='granted'){loadContainer();view();}
      opener.focus({preventScroll:true});
    }
    opener.addEventListener('click',show);
    accept.addEventListener('click',()=>choose('granted'));
    reject.addEventListener('click',()=>choose('denied'));
    close.addEventListener('click',()=>{hide();opener.focus({preventScroll:true});});
    if(preference===null){banner.hidden=false;close.hidden=true;}
    document.addEventListener('click',event=>{
      const a=event.target.closest('a[href]');if(!a)return;
      const h=a.getAttribute('href')||'';
      if(/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(h))track('shop_contact_click',{contact_method:'whatsapp'});
      else if(/^mailto:/i.test(h))track('shop_contact_click',{contact_method:'email'});
      else if(/^tel:/i.test(h))track('shop_contact_click',{contact_method:'phone'});
    },true);
    window.addEventListener('hashchange',()=>setTimeout(view,0));
    window.addEventListener('popstate',()=>setTimeout(view,0));
    view();
  });
})();

// PREVIEW ONLY: never actually submit a form or launch a contact app.
window.shopTestFormResponse = async function () {
  await new Promise(resolve => setTimeout(resolve, 200));
  return {ok: !document.getElementById('shop-test-failure').checked};
};
document.addEventListener('DOMContentLoaded',()=>{
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]'); if(!a)return;
    if(/^(?:https:\/\/(?:wa\.me|api\.whatsapp\.com)\/|mailto:|tel:)/i.test(a.getAttribute('href')||'')){
      e.preventDefault(); e.stopImmediatePropagation();
      document.getElementById('shop-test-feedback').textContent='Clique simulado — nenhum contacto foi aberto.';
    }
  },true);
});
