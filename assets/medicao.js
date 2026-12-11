/* Medição do site da Brava: Google Analytics 4 e Pixel da Meta.
   Para ativar, preencha os IDs abaixo. Com os dois vazios, nada é carregado e o aviso de cookies não aparece. */
var BRAVA_GA_ID = 'G-RRK054NMW7';     // ex.: 'G-XXXXXXXXXX'
var BRAVA_PIXEL_ID = '2051455968878398';  // ex.: '123456789012345'

(function(){
  if(!BRAVA_GA_ID && !BRAVA_PIXEL_ID) return;
  var CHAVE='brava-cookies';
  function lerEscolha(){ try{ return localStorage.getItem(CHAVE); }catch(e){ return null; } }
  function salvar(v){ try{ localStorage.setItem(CHAVE,v); }catch(e){} }

  function carregar(){
    if(BRAVA_GA_ID){
      var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+BRAVA_GA_ID; document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);};
      gtag('js',new Date()); gtag('config',BRAVA_GA_ID);
    }
    if(BRAVA_PIXEL_ID){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init',BRAVA_PIXEL_ID); fbq('track','PageView');
    }
    ouvirEventos();
  }

  // Eventos que interessam: pedido de marca, cadastro de creator, WhatsApp, mídia kit e formulários enviados
  function evento(nome, extra, meta){
    if(window.gtag) gtag('event', nome, extra||{});
    if(window.fbq && meta) fbq('track', meta, extra||{});
  }
  function ouvirEventos(){
    document.addEventListener('click', function(e){
      var a=e.target.closest && e.target.closest('a'); if(!a) return;
      var h=a.getAttribute('href')||'', origem=location.pathname.replace(/^\//,'')||'index.html';
      if(h.indexOf('cadastro?para=marca')>-1) evento('pedir_proposta',{pagina:origem},'Lead');
      else if(h.indexOf('cadastro?para=creator')>-1 || h.indexOf('centralbrava.com.br')>-1 && h.indexOf('/kit/')<0) evento('ir_para_central',{pagina:origem},null);
      else if(h.indexOf('wa.me')>-1) evento('clique_whatsapp',{pagina:origem},'Contact');
      else if(h.indexOf('agbrava.com')>-1 && a.classList.contains('kit') || h.indexOf('/kit/')>-1) evento('ver_midia_kit',{pagina:origem,link:h},'ViewContent');
      else if(h.indexOf('mailto:')===0) evento('clique_email',{pagina:origem},'Contact');
    }, true);
    document.addEventListener('brava:form-enviado', function(e){
      evento('formulario_enviado',{formulario:e.detail||''},'CompleteRegistration');
    });
  }

  function aviso(){
    var d=document.createElement('div');
    d.className='cookies'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Aviso de cookies');
    d.innerHTML='<p>Usamos cookies para entender como o site é usado e melhorar a sua experiência.</p><div><button type="button" class="btn btn-linha btn-sm" data-c="nao">Recusar</button><button type="button" class="btn btn-tinta btn-sm" data-c="sim">Aceitar</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function(e){
      var b=e.target.closest('button'); if(!b) return;
      salvar(b.dataset.c); d.remove(); if(b.dataset.c==='sim') carregar();
    });
  }

  var escolha=lerEscolha();
  if(escolha==='sim') carregar();
  else if(escolha!=='nao') aviso();
})();
