/* O navegador e a conta têm armazenamentos separados. Toda cópia é explícita. */
'use strict';
window.iniciarOrcamentos = function ({F,$,texto,mostrar,avisar,confirma,chave,abrir,aoSalvar,alterado}) {
  const api='/api/orcamentos';
  let exibindoConta=true, itens=[], proxima=null, leitura=0, acesso=0;
  let perfil=null, proposta=null, enviando=false, pedido=null, copiando=false, ultima=null;
  function modeloLocal(dados) {
    const copia=F.comExtras(dados);
    if(copia.album.modo==='sem') {
      delete copia.album;
      if(copia.comercial) delete copia.comercial.itemAlbum;
    }
    return copia;
  }
  function valido(item) {
    try {
      return !!item && Number.isFinite(Date.parse(item.data)) && typeof item.dados?.nome==='string' &&
        typeof item.dados.descricao==='string' && F.calcular(item.dados).ok;
    } catch {return false;}
  }
  function locais(){
    const dados=JSON.parse(localStorage.getItem(chave)||'[]');
    if(!Array.isArray(dados))throw new Error('local');
    return dados;
  }
  function gravarAqui(){
    if(enviando || !proposta || copiando)return;
    try {
      const lista=locais();
      lista.unshift({data:new Date().toISOString(),dados:proposta});
      localStorage.setItem(chave,JSON.stringify(lista));
    } catch {texto('estadoSalvar','Não foi possível salvar aqui. O orçamento continua aberto.');return;}
    ultima='local';
    aoSalvar();
    $('destino').close();
    avisar('Rascunho salvo. Procure em Salvos › Neste navegador.');
  }
  async function solicitar(conta,{metodo='GET',params='',corpo}={}) {
    const headers={Accept:'application/json'};
    if(conta) headers['X-FM-Conta']=conta;
    if(corpo)headers['Content-Type']='application/json';
    const controlador=new AbortController();
    const limite=setTimeout(()=>controlador.abort(),12000);
    try {
      const resp=await fetch(api+params,{method:metodo,headers,credentials:'same-origin',cache:'no-store',
        redirect:'error',signal:controlador.signal,body:corpo?JSON.stringify(corpo):undefined});
      if(!(resp.headers.get('Content-Type')||'').includes('application/json'))throw new Error('rede');
      const dado=await resp.json();
      if(!resp.ok)throw new Error(dado.erro||'rede');
      return dado;
    } finally {clearTimeout(limite);}
  }
  const lerPerfil=()=>solicitar(null,{params:'?perfil=1'});
  const erroDeSessao=e=>['entre','sessao'].includes(e.message);
  function carregarPerfil(){
    const n=++acesso;
    perfil=null;
    $('gravarConta').disabled=true;
    $('gravarConta').hidden=false;
    $('loginSalvar').hidden=$('checarConta').hidden=true;
    texto('emailSalvar','Verificando a conta…');
    texto('infoConta','Abra a cópia em outro aparelho com a mesma conta. Inclui custos, horas e os dados da proposta.');
    lerPerfil().then(p=>{
      if(n!==acesso || !$('destino').open)return;
      perfil=p;
      $('gravarConta').hidden=!p.conta;
      $('gravarConta').disabled=!p.conta;
      $('loginSalvar').hidden=!!p.conta;
      texto('emailSalvar',p.email||'');
      if(!p.conta)texto('infoConta',copiando?
        'Entre com sua conta e volte à aba Neste navegador para copiar o rascunho.':
        'Salve aqui no navegador antes de entrar. Depois, copie o rascunho para a sua conta.');
    }).catch(()=>{
      if(n!==acesso)return;
      texto('emailSalvar','Conta indisponível no momento.');
      texto('infoConta','Tente de novo ou guarde o rascunho neste navegador.');
      $('gravarConta').hidden=true;
      $('checarConta').hidden=false;
    });
  }
  function escolher(dados,migrar=false){
    if(enviando)return;
    proposta=modeloLocal(dados);
    copiando=migrar;
    pedido=null;
    texto('destinoTitulo',migrar?'Copiar para a conta':'Salvar orçamento');
    texto('salvarNome',proposta.nome);
    texto('salvarTotal',F.moeda(F.calcular(proposta).preco));
    texto('estadoSalvar',migrar?'O rascunho original continuará neste navegador.':'Cada salvamento cria uma nova cópia.');
    $('opcaoLocal').hidden=migrar;
    mostrar('destino');
    carregarPerfil();
  }
  function travar(b){
    enviando=b;
    $('gravarConta').disabled=$('gravarLocal').disabled=$('destino').querySelector('.close').disabled=b;
    texto('gravarConta',b?'Salvando…':'Salvar na conta');
  }
  async function gravarConta(){
    if(!perfil?.conta || enviando || !proposta)return;
    travar(true);
    texto('estadoSalvar','Salvando uma cópia na sua conta…');
    try {
      pedido=pedido||crypto.randomUUID();
      const resp=await solicitar(perfil.conta,{metodo:'POST',corpo:{pedido,dados:proposta}});
      if(resp.ok!==true || resp.pedido!==pedido)throw new Error('rede');
    } catch(e) {
      travar(false);
      if(erroDeSessao(e))carregarPerfil();
      texto('estadoSalvar',erroDeSessao(e)?'A sessão mudou. Confira a conta antes de salvar novamente.':
        e.message==='dados'?'Confira os valores e o tamanho dos textos. Você ainda pode salvar neste navegador.':
        'Não foi possível confirmar a gravação. Confira a conexão e tente de novo. O orçamento continua aqui.');
      return;
    }
    travar(false);
    ultima='conta';
    $('destino').close();
    if(copiando){
      abrirPasta(true).then(()=>{ if(exibindoConta && $('lista').open && !$('estadoLista').textContent)texto('estadoLista','Cópia salva na conta. O original foi mantido.'); });
    }else{
      aoSalvar();
      avisar('Salvo na conta. Procure em Salvos › Na conta.');
    }
  }
  function botao(rotulo,classe,acao){
    const b=document.createElement('button');
    b.type='button';b.className=classe;b.textContent=rotulo;b.onclick=acao;
    return b;
  }
  function excluir(item,nuvem){
    const lugar=nuvem?'da sua conta em todos os aparelhos':'deste navegador';
    const endereco=perfil?.conta;
    confirma('Excluir esta cópia?', 'O orçamento “'+item.dados.nome+'” de '+dataCurta(item.data)+' será removido '+lugar+'. As outras cópias serão mantidas.', 'Excluir',async()=>{
      const id=leitura;
      try {
        if(nuvem) {
          if(!endereco)throw new Error('sessao');
          const ok=await solicitar(endereco,{metodo:'DELETE',corpo:{pedido:item.pedido}});
          if(!ok.ok)throw new Error('rede');
        } else {
          const originais=locais();
          const i=originais.findIndex(o=>JSON.stringify(o)===JSON.stringify(item));
          if(i<0)throw new Error('ausente');
          originais.splice(i,1);
          localStorage.setItem(chave,JSON.stringify(originais));
        }
        if(leitura===id)abrirPasta(nuvem);
      }catch{
        if(leitura===id){
          texto('estadoLista','Não foi possível confirmar a exclusão. Atualize a lista.');
          $('repetir').hidden=false;
        }
      }
    });
  }
  const dataCurta=s=>new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  const buscar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function desenhar(){
    const nuvem=exibindoConta;
    const area=$('registros');
    area.replaceChildren();
    const termo=buscar($('busca').value);
    const visiveis=itens.filter(o=>buscar(o.dados.nome+' '+(o.dados.comercial?.cliente||'')).includes(termo));
    $('barraBusca').hidden=!itens.length;
    $('maisItens').hidden=!proxima;
    if(!visiveis.length) {
      area.textContent=termo?(proxima?'Sem resultados nesta página. Carregue mais orçamentos.':'Nenhum orçamento encontrado.'):
        nuvem?'Sua conta ainda não tem orçamentos. Toque em Salvar e escolha Salvar na conta.':'Ainda não há rascunhos neste navegador.';
      return;
    }
    for(const item of visiveis) {
      const r=F.calcular(item.dados);
      const card=document.createElement('article');
      card.className='registro';
      const titulo=document.createElement('h3');
      titulo.textContent=item.dados.nome;
      const valor=document.createElement('strong');
      valor.textContent=F.moeda(r.preco);
      const linha=document.createElement('div');
      linha.className='registro-topo';
      linha.append(titulo,valor);
      const info=document.createElement('p');
      info.className='note';
      info.textContent=[item.dados.comercial?.cliente,dataCurta(item.data)].filter(Boolean).join(' · ');
      const resumo=document.createElement('p');
      resumo.className='resumo-copia';
      resumo.textContent=[F.numero(r.v.captacao)+' h de captação',F.moeda(r.v.hora)+'/h',r.album.modo==='opcional'&&r.album.custo?'Com álbum '+F.moeda(r.album.comAlbum):''].filter(Boolean).join(' · ');
      resumo.textContent=resumo.textContent.replaceAll('R$ ','R$\u00a0');
      const grupo=document.createElement('div');
      grupo.className='atalhos';
      const abrirCopia=botao('Abrir','btn tinted',()=>abrir(item.dados,false));
      const base=botao('Reutilizar valores','plain',()=>abrir(item.dados,true));
      const lixo=botao('','iconbtn',()=>excluir(item,nuvem));
      lixo.setAttribute('aria-label','Excluir cópia de '+item.dados.nome+' de '+dataCurta(item.data));
      lixo.innerHTML='<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-trash"/></svg>';
      grupo.append(abrirCopia,base,lixo);
      card.append(linha,info,resumo,grupo);
      if(!nuvem)card.append(botao('Copiar para a conta','link-conta',()=>escolher(item.dados,true)));
      area.append(card);
    }
  }
  async function abrirPasta(nuvem,mais=false) {
    const id=++leitura;
    exibindoConta=nuvem;
    $('naConta').setAttribute('aria-pressed',String(nuvem));
    $('noAparelho').setAttribute('aria-pressed',String(!nuvem));
    $('loginLista').hidden=$('repetir').hidden=$('maisItens').hidden=true;
    if(!mais) {
      itens=[]; proxima=null; perfil=null;
      $('registros').replaceChildren();
      $('busca').value='';
      $('barraBusca').hidden=$('identidade').hidden=true;
      texto('emailLista','');
      texto('notaLista',nuvem?'Use a mesma conta para recuperar seus orçamentos em outros aparelhos.':
        'Rascunhos deste endereço e navegador. Limpar os dados do site pode apagá-los.');
    }
    texto('estadoLista',nuvem?'Consultando a conta…':'');
    try{
      let lista;
      if(nuvem) {
        if(!mais) {
          const user=await lerPerfil();
          if(id!==leitura)return;
          perfil=user;
        }
        if(!perfil?.conta) {
          texto('estadoLista','Entre para ver seus orçamentos salvos na conta.');
          $('loginLista').hidden=false;
          return;
        }
        texto('emailLista',perfil.email);
        $('identidade').hidden=false;
        const resposta=await solicitar(perfil.conta,{params:mais?'?antes='+proxima:''});
        if(id!==leitura)return;
        lista=resposta.orcamentos;
        proxima=resposta.antes;
      }else{
        lista=locais();
      }
      const bons=lista.filter(valido);
      itens.push(...bons);
      texto('estadoLista',bons.length===lista.length?'':'Algumas cópias não puderam ser lidas. Os registros foram mantidos.');
      desenhar();
    }catch(e){
      if(id!==leitura)return;
      if(erroDeSessao(e)){
        limparLista();
        texto('estadoLista','A sessão mudou. Atualize a lista para conferir sua conta.');
      }else texto('estadoLista',nuvem?'Não foi possível consultar a conta. Verifique sua conexão ou abra Neste navegador.':'Não foi possível ler os rascunhos neste navegador.');
      $('repetir').hidden=false;
    }
  }
  function limparLista(){
    ++leitura;
    itens=[];perfil=null;proxima=null;
    $('registros').replaceChildren();
    $('busca').value='';
    $('identidade').hidden=$('barraBusca').hidden=$('maisItens').hidden=true;
    texto('emailLista','');
  }
  $('destino').oncancel=e=>{if(enviando)e.preventDefault();};
  $('destino').onclose=()=>{
    ++acesso; proposta=null; pedido=null;
    texto('salvarNome','');texto('salvarTotal','');texto('emailSalvar','');
  };
  $('gravarLocal').onclick=gravarAqui;
  $('gravarConta').onclick=gravarConta;
  $('checarConta').onclick=carregarPerfil;
  $('naConta').onclick=()=>abrirPasta(true);
  $('noAparelho').onclick=()=>abrirPasta(false);
  $('repetir').onclick=()=>abrirPasta(exibindoConta);
  $('maisItens').onclick=()=>abrirPasta(true,true);
  $('busca').oninput=desenhar;
  $('lista').onclose=limparLista;
  function listar(){
    mostrar('lista');
    let temLocal=false;
    try {temLocal=locais().length>0;}catch { /* Ainda é possível consultar a conta. */ }
    abrirPasta(ultima?ultima==='conta':!temLocal || location.hash==='#orcamentos');
  }
  $('abrirLista').onclick=listar;
  for(const id of ['sair','loginLista','loginSalvar']){
    $(id).onclick=e=>{
      if(alterado() && !window.confirm('Ao sair desta página, você perderá as alterações que ainda não salvou. Continuar?'))e.preventDefault();
    };
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)window.location.reload();});
  return {escolher,listar};
};
