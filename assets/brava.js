(function(){
  // Header: borda ao rolar
  var topo=document.querySelector('.topo');
  function onScroll(){ if(topo) topo.classList.toggle('rolou', window.scrollY>8); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Dropdown "Para creators"
  document.querySelectorAll('.drop').forEach(function(d){
    var b=d.querySelector('button');
    b.addEventListener('click', function(e){
      e.stopPropagation();
      var abrir=!d.classList.contains('aberto');
      document.querySelectorAll('.drop').forEach(function(x){x.classList.remove('aberto');x.querySelector('button').setAttribute('aria-expanded','false');});
      d.classList.toggle('aberto', abrir); b.setAttribute('aria-expanded', abrir);
    });
  });
  document.addEventListener('click', function(){ document.querySelectorAll('.drop.aberto').forEach(function(x){x.classList.remove('aberto');x.querySelector('button').setAttribute('aria-expanded','false');}); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ document.querySelectorAll('.drop.aberto').forEach(function(x){x.classList.remove('aberto');}); document.body.classList.remove('menu-aberto'); } });

  // Menu mobile
  var burger=document.querySelector('.burger');
  if(burger) burger.addEventListener('click', function(){
    var on=document.body.classList.toggle('menu-aberto');
    burger.setAttribute('aria-expanded', on);
  });

  // Formulários do site → Central Brava (envio sem sair da página)
  Array.prototype.filter.call(document.querySelectorAll('form'), function(f){ return !!f.querySelector('input[name="form-name"]'); }).forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok=form.querySelector('.form-ok'), erro=form.querySelector('.form-erro'), btn=form.querySelector('button[type=submit]');
      if(erro) erro.classList.remove('on');
      if(btn){ btn.disabled=true; btn.dataset.txt=btn.textContent; btn.textContent='Enviando…'; }
      fetch('https://centralbrava.com.br/api/public/site/formulario', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams(new FormData(form)).toString()})
        .then(function(r){ if(!r.ok) throw new Error(r.status);
          form.querySelectorAll('.campo,.duas,.etapa,.quiz-topo').forEach(function(el){el.style.display='none';});
          if(btn) btn.style.display='none';
          if(ok){ ok.classList.add('on'); ok.focus && ok.focus(); }
          try{ document.dispatchEvent(new CustomEvent('brava:form-enviado',{detail:form.getAttribute('name')})); }catch(err){}
        })
        .catch(function(){
          if(erro) erro.classList.add('on');
          if(btn){ btn.disabled=false; btn.textContent=btn.dataset.txt; }
        });
    });
  });

  // Pré-seleção do tipo no contato (?tipo=marca|creator)
  var tipo=new URLSearchParams(location.search).get('tipo');
  var sel=document.querySelector('select[name=tipo]');
  if(sel && tipo){ var mapa={marca:'Campanha para minha marca', creator:'Entrar para o casting', casting:'Encontrar creators'}; if(mapa[tipo]) sel.value=mapa[tipo]; }

  // Casting: filtros
  var filtros=document.querySelectorAll('.filtro');
  filtros.forEach(function(f){
    f.addEventListener('click', function(){
      filtros.forEach(function(x){x.setAttribute('aria-pressed','false');});
      f.setAttribute('aria-pressed','true');
      var v=f.dataset.f;
      document.querySelectorAll('.cast-grid .cast').forEach(function(c){
        c.hidden = !(v==='todos' || (c.dataset.nichos||'').split('|').indexOf(v)>-1);
      });
    });
  });

  // Casting: perfil em modal
  var dlg=document.getElementById('perfil');
  if(dlg && window.CASTING){
    document.querySelectorAll('[data-perfil]').forEach(function(b){
      b.addEventListener('click', function(){
        var c=window.CASTING[b.dataset.perfil]; if(!c) return;
        dlg.querySelector('img').src=c.foto; dlg.querySelector('img').alt=c.nome;
        dlg.querySelector('h2').textContent=c.nome;
        dlg.querySelector('.chips').innerHTML=c.nichos.map(function(n){return '<span class="chip">'+n+'</span>';}).join('');
        dlg.querySelector('.bio').textContent=c.bio;
        dlg.querySelector('.numeros').innerHTML=c.numeros.map(function(n){return '<div><b>'+n[0]+'</b><span>'+n[1]+'</span></div>';}).join('');
        dlg.querySelector('.ig').href=c.ig;
        var kit=dlg.querySelector('.kit'); if(c.kit){kit.href=c.kit;kit.hidden=false;}else{kit.hidden=true;}
        dlg.showModal();
      });
    });
    dlg.querySelector('.fechar').addEventListener('click', function(){dlg.close();});
    dlg.addEventListener('click', function(e){ if(e.target===dlg) dlg.close(); });
  }
  // Contato: creator pedido via casting
  var cr=new URLSearchParams(location.search).get('creator');
  var msg=document.querySelector('textarea[name=mensagem]');
  if(cr && msg && !msg.value) msg.value='Tenho interesse em '+cr+' para uma campanha.';

  // Calculadora de engajamento
  var calc=document.getElementById('calc-form');
  if(calc){
    var rede='Instagram';
    calc.querySelectorAll('.seg button').forEach(function(b){
      b.addEventListener('click', function(){
        calc.querySelectorAll('.seg button').forEach(function(x){x.setAttribute('aria-pressed','false');});
        b.setAttribute('aria-pressed','true'); rede=b.dataset.rede;
        calc.querySelector('.lbl-likes').textContent = rede==='TikTok' ? 'Média de curtidas por vídeo' : 'Média de curtidas por post';
      });
    });
    calc.addEventListener('submit', function(e){
      e.preventDefault();
      var n=function(id){ return parseFloat(String(calc.querySelector('#'+id).value).replace(/\./g,'').replace(',','.'))||0; };
      var seg=n('c-seg'), lk=n('c-likes'), cm=n('c-com'), sv=n('c-salv');
      var out=calc.querySelector('.resultado');
      if(seg<=0){ out.classList.add('on'); out.innerHTML='<p>Preencha o número de seguidores para calcular.</p>'; return; }
      var er=(lk+cm+sv)/seg*100;
      var faixa= er>6?['Excelente','Sua audiência está muito engajada. Isso é argumento forte numa negociação.']:
                 er>=3?['Bom','Dentro da média saudável. Consistência vai fazer esse número crescer.']:
                 er>=1?['Razoável','Comum em perfis maiores. Vale olhar quais formatos geram mais salvamentos.']:
                       ['Atenção','Hora de revisar a estratégia de conteúdo antes de negociar.'];
      out.classList.add('on');
      out.innerHTML='<span class="small" style="color:#c4c3d2">Engajamento no '+rede+'</span><b>'+er.toFixed(2).replace('.',',')+'%</b><p><strong style="color:#dfff2e">'+faixa[0]+'.</strong> '+faixa[1]+'</p>';
    });
  }

  // Quiz Creator Ready (Academy)
  var quiz=document.getElementById('quiz');
  if(quiz){
    var etapas=[].slice.call(quiz.querySelectorAll('.etapa')), atual=0;
    var barra=quiz.querySelector('.quiz-prog i'), cont=quiz.querySelector('.quiz-cont');
    function mostrar(i){ atual=Math.max(0,Math.min(i,etapas.length-1)); etapas.forEach(function(e,k){e.classList.toggle('on',k===atual);}); barra.style.width=((atual+1)/etapas.length*100)+'%'; cont.textContent=(atual+1)+' de '+etapas.length; }
    quiz.querySelectorAll('.opcao input').forEach(function(inp){ inp.addEventListener('change', function(){ setTimeout(function(){ if(atual<etapas.length-1) mostrar(atual+1); },200); }); });
    quiz.querySelectorAll('.voltar').forEach(function(b){ b.addEventListener('click', function(){ mostrar(atual-1); }); });
    mostrar(0);
  }
})();
