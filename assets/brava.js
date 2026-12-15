(function(){
  var ZAP='https://wa.me/5521994794790';

  // Header: borda ao rolar
  var topo=document.querySelector('.topo');
  function onScroll(){ if(topo) topo.classList.toggle('rolou', window.scrollY>8); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Menus suspensos ("Para marcas" e "Para creators")
  var drops=[].slice.call(document.querySelectorAll('.drop'));
  function fecharDrop(d, focar){
    if(!d.classList.contains('aberto')) return;
    d.classList.remove('aberto');
    var b=d.querySelector('button'); b.setAttribute('aria-expanded','false');
    if(focar) b.focus();
  }
  function abrirDrop(d){
    drops.forEach(function(x){ if(x!==d) fecharDrop(x); });
    d.classList.add('aberto'); d.querySelector('button').setAttribute('aria-expanded','true');
  }
  var temHover=window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  drops.forEach(function(d){
    var b=d.querySelector('button'), t=null;
    b.addEventListener('click', function(e){
      e.stopPropagation();
      if(d.classList.contains('aberto')) fecharDrop(d); else abrirDrop(d);
    });
    // Fecha quando o foco sai do menu (Tab/Shift+Tab)
    d.addEventListener('focusout', function(e){ if(!d.contains(e.relatedTarget)) fecharDrop(d); });
    // Abre ao passar o mouse, só em computador
    if(temHover){
      d.addEventListener('mouseenter', function(){ clearTimeout(t); abrirDrop(d); });
      d.addEventListener('mouseleave', function(){ clearTimeout(t); t=setTimeout(function(){ fecharDrop(d); },180); });
    }
  });
  document.addEventListener('click', function(e){ drops.forEach(function(d){ if(!d.contains(e.target)) fecharDrop(d); }); });

  // Gaveta do celular
  var burger=document.querySelector('.burger'), gaveta=document.getElementById('gaveta');
  var foraDaGaveta=[document.querySelector('main'), document.querySelector('footer'), document.querySelector('.zap')].filter(Boolean);
  function menuAberto(){ return document.body.classList.contains('menu-aberto'); }
  function setMenu(on, focarBotao){
    document.body.classList.toggle('menu-aberto', on);
    if(!burger) return;
    burger.setAttribute('aria-expanded', on?'true':'false');
    burger.setAttribute('aria-label', on?'Fechar menu':'Abrir menu');
    foraDaGaveta.forEach(function(el){ if(on) el.setAttribute('inert',''); else el.removeAttribute('inert'); });
    if(on && gaveta){ var l=gaveta.querySelector('a'); if(l) l.focus(); }
    if(!on && focarBotao) burger.focus();
  }
  if(burger) burger.addEventListener('click', function(){ setMenu(!menuAberto()); });
  window.addEventListener('resize', function(){ if(menuAberto() && window.innerWidth>1060) setMenu(false); });

  document.addEventListener('keydown', function(e){
    if(e.key!=='Escape') return;
    var aberto=drops.filter(function(d){ return d.classList.contains('aberto'); })[0];
    if(aberto){ fecharDrop(aberto, true); return; }
    if(menuAberto()) setMenu(false, true);
  });

  // Aviso de cookies (criado por medicao.js): vira o 2º item do Tab, logo depois de "Pular para o conteúdo"
  function posicionarAviso(){
    var c=document.querySelector('body > .cookies'), skip=document.querySelector('.skip');
    if(c && skip && skip.nextElementSibling!==c) document.body.insertBefore(c, skip.nextSibling);
  }
  if(window.MutationObserver) new MutationObserver(posicionarAviso).observe(document.body,{childList:true});

  // Faixa de logos: botão de pausa (WCAG 2.2.2)
  var reduzir=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduzir) document.querySelectorAll('.logos').forEach(function(sec){
    var b=document.createElement('button');
    b.type='button'; b.className='logos-pausa'; b.setAttribute('aria-pressed','false'); b.textContent='Pausar logos';
    b.addEventListener('click', function(){
      var p=sec.classList.toggle('pausado');
      b.setAttribute('aria-pressed', p?'true':'false'); b.textContent=p?'Retomar logos':'Pausar logos';
    });
    sec.querySelector('.wrap').appendChild(b);
  });

  // Formulários: mensagens de validação em português
  function rotulo(campo){
    var l=campo.id && document.querySelector('label[for="'+campo.id+'"]');
    return l ? l.childNodes[0].textContent.trim().toLowerCase() : 'este campo';
  }
  function mensagem(campo){
    var v=campo.validity;
    if(campo.type==='radio') return 'Escolha uma opção para continuar.';
    if(campo.tagName==='SELECT') return 'Escolha uma opção.';
    if(v.typeMismatch && campo.type==='email') return 'Coloque um e-mail válido, tipo nome@empresa.com.';
    if(v.valueMissing) return 'Preencha o campo '+rotulo(campo)+'.';
    return '';
  }
  document.querySelectorAll('form input, form select, form textarea').forEach(function(campo){
    campo.addEventListener('invalid', function(){ campo.setCustomValidity(''); campo.setCustomValidity(mensagem(campo)); campo.setAttribute('aria-invalid','true'); });
    var limpar=function(){
      var grupo = campo.type==='radio' && campo.form ? campo.form.querySelectorAll('input[type=radio][name="'+campo.name+'"]') : [campo];
      [].forEach.call(grupo, function(x){ x.setCustomValidity(''); x.removeAttribute('aria-invalid'); });
    };
    campo.addEventListener('input', limpar); campo.addEventListener('change', limpar);
  });

  // Formulários do site → Central Brava (envio sem sair da página)
  function textoZap(form){
    var partes=[];
    new FormData(form).forEach(function(v,k){ if(k!=='form-name' && k!=='bot-field' && String(v).trim()) partes.push(k.replace(/_/g,' ')+': '+v); });
    return 'Oi, Brava! Tentei enviar o formulário do site e não foi. Meus dados: '+partes.join(' | ');
  }
  Array.prototype.filter.call(document.querySelectorAll('form'), function(f){ return !!f.querySelector('input[name="form-name"]'); }).forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok=form.querySelector('.form-ok'), erro=form.querySelector('.form-erro'), btn=form.querySelector('button[type=submit]');
      if(erro) erro.classList.remove('on');
      if(btn){ btn.disabled=true; btn.setAttribute('aria-busy','true'); btn.dataset.txt=btn.textContent; btn.textContent='Enviando…'; }
      fetch('https://centralbrava.com.br/api/public/site/formulario', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams(new FormData(form)).toString()})
        .then(function(r){ if(!r.ok) throw new Error(r.status);
          form.querySelectorAll('.campo,.duas,.etapa,.quiz-topo,.form-aviso,.titulo-form').forEach(function(el){el.style.display='none';});
          if(btn) btn.style.display='none';
          if(ok){ ok.classList.add('on'); ok.focus && ok.focus(); }
          try{ document.dispatchEvent(new CustomEvent('brava:form-enviado',{detail:form.getAttribute('name')})); }catch(err){}
        })
        .catch(function(){
          if(erro){
            var a=erro.querySelector('a[href*="wa.me"]'); if(a) a.href=ZAP+'?text='+encodeURIComponent(textoZap(form));
            erro.classList.add('on');
          }
          if(btn){ btn.disabled=false; btn.removeAttribute('aria-busy'); btn.textContent=btn.dataset.txt; }
          if(erro){ erro.setAttribute('tabindex','-1'); erro.focus(); }
        });
    });
  });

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

  // Casting: perfil em modal (também abre por endereço: /casting#vascon)
  var dlg=document.getElementById('perfil');
  if(dlg && window.CASTING){
    var abrirPerfil=function(id){
      var c=window.CASTING[id]; if(!c) return false;
      var curto=c.curto||c.nome;
      dlg.querySelector('img').src=c.foto; dlg.querySelector('img').alt='Foto de '+c.nome;
      dlg.querySelector('h2').textContent=c.nome;
      dlg.querySelector('.chips').innerHTML=c.nichos.map(function(n){return '<span class="chip">'+n+'</span>';}).join('');
      dlg.querySelector('.bio').textContent=c.bio;
      dlg.querySelector('.numeros').innerHTML=c.numeros.map(function(n){return '<div><b>'+n[0]+'</b><span>'+n[1]+'</span></div>';}).join('');
      dlg.querySelector('.ig').href=c.ig;
      dlg.querySelector('.pedir').textContent='Pedir proposta com '+curto;
      var dica=dlg.querySelector('.perfil-dica'); if(dica) dica.textContent='No pedido, conte que você quer '+curto+': a Brava confere agenda e valores com você.';
      var kit=dlg.querySelector('.kit'); if(c.kit){kit.href=c.kit;kit.hidden=false;}else{kit.hidden=true;}
      if(!dlg.open) dlg.showModal();
      if(history.replaceState) history.replaceState(null,'','#'+id);
      return true;
    };
    document.querySelectorAll('[data-perfil]').forEach(function(b){
      b.addEventListener('click', function(){ abrirPerfil(b.dataset.perfil); });
    });
    dlg.querySelector('.fechar').addEventListener('click', function(){dlg.close();});
    dlg.addEventListener('click', function(e){ if(e.target===dlg) dlg.close(); });
    dlg.addEventListener('close', function(){ if(history.replaceState && location.hash) history.replaceState(null,'',location.pathname+location.search); });
    if(location.hash) abrirPerfil(location.hash.slice(1));
  }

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
      var n=function(id){ var el=calc.querySelector('#'+id); return el ? (parseFloat(String(el.value).replace(/\./g,'').replace(',','.'))||0) : 0; };
      var seg=n('c-seg'), lk=n('c-likes'), cm=n('c-com'), sv=n('c-salv'), sh=n('c-comp');
      var out=calc.querySelector('.resultado');
      if(seg<=0){ out.classList.add('on'); out.innerHTML='<p>Preencha o número de seguidores para calcular.</p>'; return; }
      var er=(lk+cm+sv+sh)/seg*100;
      var faixa= er>6?['Excelente','Sua audiência está muito engajada. Isso é argumento forte numa negociação.']:
                 er>=3?['Bom','Dentro da média saudável. Consistência vai fazer esse número crescer.']:
                 er>=1?['Razoável','Comum em perfis maiores. Vale olhar quais formatos geram mais salvamentos.']:
                       ['Dá para melhorar','Vale revisar formatos e frequência antes de negociar. A Brava Academy ajuda nisso.'];
      var proximo= er<1 ? '<a class="link" href="/brava-academy#diagnostico">Fazer o diagnóstico Creator Ready</a>'
                        : '<a class="link" href="https://centralbrava.com.br/cadastro?para=creator" target="_blank" rel="noopener">Criar meu perfil na Central Brava</a>';
      out.classList.add('on');
      out.innerHTML='<span class="rotulo">Engajamento no '+rede+'</span><b>'+er.toFixed(2).replace('.',',')+'%</b><p><strong>'+faixa[0]+'.</strong> '+faixa[1]+'</p>'+proximo;
    });
  }

  // Quiz Creator Ready (Academy): sem avanço automático pelo teclado
  var quiz=document.getElementById('quiz');
  if(quiz){
    var etapas=[].slice.call(quiz.querySelectorAll('.etapa')), atual=0, perguntas=etapas.length-1;
    var barra=quiz.querySelector('.quiz-prog'), barraI=barra.querySelector('i'), cont=quiz.querySelector('.quiz-cont');
    var ultimoToque=0;
    function respondida(et){ return !!et.querySelector('input[type=radio]:checked'); }
    function atualizarBotao(et){ var b=et.querySelector('.continuar'); if(b) b.disabled=!respondida(et); }
    function mostrar(i, focar){
      atual=Math.max(0,Math.min(i,etapas.length-1));
      etapas.forEach(function(e,k){e.classList.toggle('on',k===atual);});
      var pct=Math.round((atual+1)/etapas.length*100);
      barraI.style.width=pct+'%'; barra.setAttribute('aria-valuenow', String(atual+1));
      cont.textContent = atual<perguntas ? 'Pergunta '+(atual+1)+' de '+perguntas : 'Último passo: seus dados';
      atualizarBotao(etapas[atual]);
      if(focar){ var lg=etapas[atual].querySelector('legend'); if(lg) lg.focus(); }
    }
    quiz.addEventListener('pointerdown', function(e){ if(e.target.closest('.opcao')) ultimoToque=Date.now(); });
    quiz.querySelectorAll('.opcao input').forEach(function(inp){
      inp.addEventListener('change', function(){
        var et=inp.closest('.etapa'); atualizarBotao(et);
        // Toque ou clique: avança sozinho. Teclado (setas): espera o "Continuar".
        if(Date.now()-ultimoToque<800) setTimeout(function(){ if(etapas[atual]===et && atual<etapas.length-1) mostrar(atual+1, true); },250);
      });
    });
    quiz.querySelectorAll('.continuar').forEach(function(b){ b.addEventListener('click', function(){ if(respondida(etapas[atual])) mostrar(atual+1, true); }); });
    quiz.querySelectorAll('.voltar').forEach(function(b){ b.addEventListener('click', function(){ mostrar(atual-1, true); }); });
    mostrar(0, false);
  }
})();
