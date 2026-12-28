'use strict';
(() => {
  const F = window.FocoMargem;
  const $ = id => document.getElementById(id);
  const texto = (id,s) => { $(id).textContent = s; };
  const R = window.RascunhosFM;
  const pequeno = matchMedia('(max-width: 800px)');
  let dados, modificado = false, novo = false, aoAplicar, conteudo = '';
  let timer;
  function avisar(s) {
    clearTimeout(timer);
    texto('aviso', s);
    $('aviso').hidden = false;
    timer = setTimeout(() => { $('aviso').hidden = true; }, 3600);
  }
  function mostrar(id) {
    $('aviso').hidden = true;
    $(id).showModal();
  }
  function confirma(titulo,pergunta,acao,aceitar) {
    texto('confLabel', titulo);
    texto('pergunta', pergunta);
    texto('sim', acao);
    $('sim').onclick = () => { $('confirmar').close(); aceitar(); };
    mostrar('confirmar');
  }
  function sePodeTrocar(acao) {
    if (!modificado) return acao();
    confirma('Trocar orçamento?', 'As alterações que você ainda não salvou serão descartadas. Cancele e toque em Salvar se quiser guardar uma cópia.', 'Trocar', acao);
  }
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => btn.closest('dialog').close();
  });
  $('orcamento').onsubmit = e => e.preventDefault();
  function abrirGuia(parte) {
    mostrar('guia');
    $('guia').scrollTop = 0;
    if (parte) $('g-'+parte).scrollIntoView({block:'start'});
  }
  $('ajuda').onclick = () => abrirGuia();
  document.querySelectorAll('[data-help]').forEach(el => el.onclick = () => abrirGuia(el.dataset.help));
  function expandir(abrir) {
    $('toggle').setAttribute('aria-expanded',String(abrir));
    $('detalhes').hidden = !abrir;
  }
  $('toggle').onclick = () => expandir($('detalhes').hidden);
  pequeno.addEventListener('change', () => expandir(!pequeno.matches));

  const extras={horasAlbum:'horas',producao:'producao',impressaoA:'impressaoA',impressaoB:'impressaoB'};
  const abas=[$('abaProducao'),$('abaImpressao')];
  function abrirAba(indice) {
    abas.forEach((el,i)=>{
      el.setAttribute('aria-selected',String(indice===i));
      el.tabIndex=indice===i ? 0 : -1;
      $(el.getAttribute('aria-controls')).hidden=indice!==i;
    });
  }
  abas.forEach((el,i)=>{
    el.onclick=()=>abrirAba(i);
    el.onkeydown=ev=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)) return;
      ev.preventDefault();
      const onde=ev.key==='Home'?0:ev.key==='End'?1:1-i;
      abrirAba(onde);
      abas[onde].focus();
    };
  });
  function revisar() {
    modificado=true;
    exibir();
  }
  Object.entries(extras).forEach(([id,key])=>{
    const el=$(id);
    el.oninput=()=>{dados.album[key]=el.value;revisar();};
    el.onfocus=()=>{ if (['0','0,00'].includes(el.value)) el.select(); };
    el.onblur=()=>{
      const r=F.calcular(dados);
      if (!r.ok || dados.album.modo==='sem') return;
      const n=Number(el.value.trim().replace(/^R\$\s*/,'').replace(/\.(?=\d{3},)/,'').replace(',','.'));
      if (Number.isFinite(n)) dados.album[key]=el.value=(id==='horasAlbum'?String(n):n.toFixed(2)).replace('.',',');
    };
  });
  const modos=document.querySelectorAll('[data-modo]');
  modos.forEach(btn=>btn.onclick=()=>{
    if (btn.dataset.modo===dados.album.modo) return;
    if (dados.album.modo==='sem') abrirAba(0);
    dados.album.modo=btn.dataset.modo;
    revisar();
  });
  const graficas=document.querySelectorAll('[name=grafica]');
  graficas.forEach(radio=>radio.onchange=()=>{dados.album.grafica=radio.value;revisar();});
  function desenharEquipe() {
    const area=$('pessoas');
    area.replaceChildren();
    dados.equipe.forEach((item,i)=>{
      const linha=document.createElement('div');
      linha.className='person';
      const id='cache-'+i;
      linha.innerHTML=`<div class="field"><label for="funcao-${i}">Função ${i+1}</label>
        <div class="input"><input id="funcao-${i}" placeholder="Ex. Assistente" maxlength="50" autocomplete="off"></div></div>
        <div class="field money" id="campo-${id}"><label for="${id}">Cachê ${i+1}</label>
        <div class="input"><input id="${id}" inputmode="decimal" maxlength="18" aria-describedby="un-${id} err-${id}" autocomplete="off" required><span id="un-${id}">R$</span></div>
        <span id="err-${id}" class="error" hidden></span></div>
        <button type="button" class="iconbtn" aria-label="Remover profissional ${i+1}"><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>`;
      area.append(linha);
      const nome=$('funcao-'+i),campo=$(id);
      nome.value=item.funcao||'';
      campo.value=item.valor;
      nome.oninput=()=>{item.funcao=nome.value;modificado=true;};
      campo.oninput=()=>{item.valor=campo.value;revisar();};
      campo.onfocus=()=>{if (['0','0,00'].includes(campo.value)) campo.select();};
      linha.querySelector('button').onclick=()=>{
        function remover() {
          dados.equipe.splice(i,1);
          desenharEquipe();
          revisar();
          $('adicionar').focus();
        }
        if (item.funcao || !['','0','0,00'].includes(String(item.valor)))
          confirma('Remover profissional?', 'O cachê será retirado deste orçamento. As cópias salvas serão mantidas.', 'Remover', remover);
        else remover();
      };
    });
  }
  $('adicionar').onclick=()=>{
    dados.equipe.push({funcao:'',valor:'0,00'});
    desenharEquipe();
    revisar();
    $('funcao-'+(dados.equipe.length-1)).focus();
  };
  function carregarExtras() {
    desenharEquipe();
    for (const [id,key] of Object.entries(extras)) $(id).value=dados.album[key];
    graficas.forEach(el=>el.checked=dados.album.grafica===el.value);
    abrirAba(0);
  }
  function atualizarExtras(r) {
    const ativo=dados.album.modo!=='sem';
    const opcional=dados.album.modo==='opcional';
    const selecionarSemPreco = ativo && r.ok && !r.album.custo;
    const esconder = !ativo || !r.ok;
    modos.forEach(btn=>btn.setAttribute('aria-pressed', String(btn.dataset.modo===dados.album.modo)));
    $('albumAtivo').hidden=!ativo;
    $('notaEquipe').hidden=!dados.equipe.length;
    texto('totalEquipe',r.ok && dados.equipe.length ? F.moeda(r.totalEquipe) : '');
    texto('totalAlbum',esconder ? '' : F.moeda(r.album.custo)+' de custo');
    texto('explainAlbum',opcional?'O cliente verá o preço sem álbum e o adicional se escolher o álbum.':'O pacote inclui o álbum. As horas de diagramação entram em Trabalho. Os gastos externos entram em Custos do projeto.');
    $('albumConta').hidden=esconder;
    const tabErr=Object.keys(extras).filter(id=>r.erros?.[id]);
    const mensagem=selecionarSemPreco ? 'Inclua o custo do álbum ou escolha Sem álbum para gerar a proposta.' :
      tabErr.length ? 'Confira os valores em '+[...new Set(tabErr.map(id=>id.startsWith('impressao')?'Impressão':'Produção'))].join(' e ')+'.' : '';
    $('erroAlbum').hidden=!mensagem;
    texto('erroAlbum',mensagem);
    for(const id of [...Object.keys(extras),...dados.equipe.map((_,i)=>'cache-'+i)]) {
      const erro=r.erros?.[id];
      $(id).setAttribute('aria-invalid',String(!!erro));
      $('campo-'+id).classList.toggle('invalid',!!erro);
      $('err-'+id).hidden=!erro;
      texto('err-'+id,erro||'');
    }
    texto('priceLabel',opcional?'Preço sem álbum':ativo?'Preço com álbum':'Preço sugerido');
    texto('rotuloCurto',$('priceLabel').textContent);
    $('adicional').hidden=!opcional || !r.ok || !r.preco || !r.album.custo;
    if (!esconder) {
      texto('preparoValor',F.moeda(r.album.trabalho + r.album.producao));
      texto('printLabel','Impressão · Gráfica '+r.album.grafica);
      texto('printValor',F.moeda(r.album.impressao));
      texto('albumCusto', F.moeda(r.album.custo));
      texto('extraPreco',F.moeda(r.album.adicional));
      texto('comAlbum',F.moeda(r.album.comAlbum));
      const {graficaA:a,graficaB:b}=r.album;
      const semCotacao=(!r.album.impressao && (a||b));
      texto('comparar',semCotacao?'A gráfica marcada está com custo zero. Confira a seleção.':
        a && b ? a===b ? 'As duas cotações são iguais.' :
        'A gráfica '+(a<b?'A':'B')+' custa '+F.moeda(Math.abs(a-b))+' a menos.' : '');
    }
    return selecionarSemPreco;
  }


  function exibir() {
    const r = F.calcular(dados);
    const albumVazio=atualizarExtras(r);
    const valido = r.ok && r.preco>0;
    texto('servico',dados.nome || 'Novo serviço');
    $('modelo').hidden = dados.equipe.length>0 || dados.album.modo!=='sem' || !Object.keys(F.exemplo).every(k => dados[k] === F.exemplo[k]);
    for (const k of F.campos) {
      const motivo = r.erros?.[k];
      $('campo-'+k).classList.toggle('invalid', !!motivo);
      $(k).setAttribute('aria-invalid',String(!!motivo));
      $('err-'+k).hidden = !motivo;
      texto('err-'+k,motivo || '');
    }
    const preco = r.ok ? F.moeda(r.preco) : '—';
    texto('preco',preco);
    $('preco').classList.toggle('long',preco.length>12);
    texto('curto', r.ok ? preco : 'Revise os valores');
    texto('equilibrio',r.ok ? F.moeda(r.equilibrio) : '—');
    texto('totalTempo',r.ok ? F.moeda(r.trabalho) : '—');
    texto('totalDespesas',r.ok ? F.moeda(r.despesas) : '—');
    texto('notaTempo',r.ok ? F.numero(r.horas)+' h de trabalho × '+F.moeda(r.v.hora)+' por hora' : 'Para uma hora e meia, digite 1,5.');
    if (r.ok && r.album.modo==='incluso' && r.album.horas) {
      texto('notaTempo',F.numero(r.horas)+' h do serviço + '+F.numero(r.album.horas)+' h de diagramação, a '+F.moeda(r.v.hora)+' por hora.');
    }
    if (r.ok && r.horas && !r.v.hora) texto('notaTempo','Com a hora em R$ 0,00, o preço não remunera seu trabalho.');
    if (r.ok && !r.horas && !r.trabalho && r.v.hora) texto('notaTempo','Informe as horas para incluir a remuneração do trabalho.');
    $('duplicado').hidden = !r.repetidos;
    $('composicao').hidden = !valido;
    $('falha').hidden = valido;
    $('proposta').disabled = $('verRapido').disabled = !valido || albumVazio;
    if (!valido) {
      texto('falha',r.ok ? 'Preencha as horas e o valor por hora ou informe um custo para gerar a proposta.' :
        r.erros.geral || r.erros.margem || 'Confira os campos destacados. Use 0 quando não houver valor.');
      return;
    }
    const sinal = BigInt(r.preco)*BigInt(10000-r.v.taxas-r.v.margem) === BigInt(r.custo)*10000n ? '=' : '≈';
    texto('conta',F.moeda(r.custo)+' ÷ (1 − '+F.numero(r.v.taxas)+'% − '+F.numero(r.v.margem)+'%) '+sinal+' '+preco);
    const fatias = [r.trabalho,r.despesas,r.taxas,r.resultado];
    ['mao','despesas','valorTaxas','resultado'].forEach((id,i) => {
      texto(id, F.moeda(fatias[i]));
      const barra = $('barra').children[i];
      barra.hidden = fatias[i] === 0;
      barra.style.flexGrow = String(fatias[i]);
      barra.style.flexBasis = '0';
    });
  }
  function carregar(valores) {
    dados = F.comExtras(valores);
    carregarExtras();
    for (const k of F.campos) $(k).value = dados[k];
    modificado = false;
    exibir();
    expandir(!pequeno.matches);
    window.scrollTo(0,0);
  }
  F.campos.forEach(k => {
    const el=$(k);
    el.addEventListener('focus', () => { if (el.value==='0' || el.value==='0,00') el.select(); });
    el.addEventListener('input', () => {
      dados[k] = el.value;
      modificado = true;
      exibir();
    });
    el.addEventListener('blur', () => {
      const r = F.calcular(dados);
      if (!r.ok) return;
      const dinheiro = el.closest('.money');
      dados[k] = el.value = dinheiro ? (r.v[k]/100).toFixed(2).replace('.',',') : F.numero(r.v[k]).replace(/\./g,'');
      exibir();
    });
  });
  function editar(criar=false, depois) {
    novo = criar;
    aoAplicar = depois;
    texto('editorLabel',novo?'Novo orçamento':'Editar serviço');
    $('nome').value = novo?'':dados.nome;
    $('nome').setCustomValidity('');
    $('descricao').value = novo?'':dados.descricao;
    mostrar('editor');
    $('nome').focus();
  }
  $('nome').oninput = () => $('nome').setCustomValidity('');
  $('editarDados').onsubmit = evento => {
    evento.preventDefault();
    const nome = $('nome').value.trim();
    if (!nome) {
      $('nome').setCustomValidity('Informe o serviço.');
      return $('nome').reportValidity();
    }
    const descricao = $('descricao').value.trim();
    $('editor').close();
    if (novo) carregar({...F.vazio(), nome, descricao});
    else Object.assign(dados,{nome,descricao});
    modificado = true;
    exibir();
    if (aoAplicar) aoAplicar();
  };
  $('editar').onclick = () => editar();
  $('novo').onclick = () => sePodeTrocar(()=>editar(true));
  $('exemplo').onclick = () => sePodeTrocar(()=>carregar(F.exemplo));

  // Cada salvamento cria uma cópia independente. Nada é salvo enquanto se digita.
  function salvar() {
    const r=F.calcular(dados);
    if (!r.ok) {
      const invalido = $('orcamento').querySelector('[aria-invalid=true]');
      if (invalido) {
        if (invalido.closest('[role=tabpanel]')) abrirAba(invalido.id.startsWith('impressao') ? 1 : 0);
        invalido.focus();
      }
      return avisar('Confira os valores antes de salvar.');
    }
    if (!dados.nome.trim()) return editar(false,salvar);
    try {
      R.salvar(localStorage, dados);
      modificado = false;
      avisar('Cópia salva neste navegador. Abra a pasta de orçamentos para consultar.');
    } catch {
      avisar('Não foi possível salvar neste navegador. O orçamento continua na tela.');
    }
  }
  $('salvar').onclick = salvar;

  let itens = [];
  const dataCurta = s => new Date(s).toLocaleString('pt-BR', {dateStyle:'short',timeStyle:'short'});
  function abrir(origem, soValores) {
    sePodeTrocar(() => {
      $('lista').close();
      carregar(soValores ? R.reutilizar(origem) : origem);
      if (soValores) {
        modificado = true;
        editar();
      } else {
        avisar('Cópia aberta. Ao salvar, você cria uma nova cópia.');
      }
    });
  }
  function excluir(item) {
    confirma('Excluir esta cópia?',
      'O orçamento “'+item.dados.nome+'” de '+dataCurta(item.data)+' será removido deste navegador. As outras cópias serão mantidas.',
      'Excluir', () => {
        try {
          R.excluir(localStorage, item);
          lerRascunhos();
        } catch {
          texto('estadoLista', 'Não foi possível confirmar a exclusão. Feche e abra a lista novamente.');
        }
      });
  }
  function botao(rotulo, classe, acao) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.textContent = rotulo;
    b.onclick = acao;
    return b;
  }
  function desenharLista() {
    const area = $('registros');
    area.replaceChildren();
    const visiveis = R.buscar(itens, $('busca').value);
    if (!visiveis.length) {
      area.textContent = itens.length ? 'Nenhum orçamento encontrado.' : 'Nenhum rascunho disponível neste navegador.';
      return;
    }
    for (const item of visiveis) {
      const r = F.calcular(item.dados);
      const card = document.createElement('article');
      card.className = 'registro';
      const titulo = document.createElement('h3');
      titulo.textContent = item.dados.nome;
      const valor = document.createElement('strong');
      valor.textContent = F.moeda(r.preco);
      const linha = document.createElement('div');
      linha.className = 'registro-topo';
      linha.append(titulo, valor);
      const info = document.createElement('p');
      info.className = 'note';
      info.textContent = [item.dados.comercial?.cliente, dataCurta(item.data)].filter(Boolean).join(' · ');
      const resumo = document.createElement('p');
      resumo.className = 'resumo-copia';
      resumo.textContent = [
        F.numero(r.v.captacao)+' h de captação', F.moeda(r.v.hora)+'/h',
        r.album.modo === 'opcional' && r.album.custo ? 'Com álbum '+F.moeda(r.album.comAlbum) : ''
      ].filter(Boolean).join(' · ').replaceAll('R$ ', 'R$\u00a0');
      const grupo = document.createElement('div');
      grupo.className = 'atalhos';
      const abrirCopia = botao('Abrir', 'btn tinted', () => abrir(item.dados, false));
      const base = botao('Reutilizar valores', 'plain', () => abrir(item.dados, true));
      const lixo = botao('', 'iconbtn', () => excluir(item));
      lixo.setAttribute('aria-label', 'Excluir cópia de '+item.dados.nome+' de '+dataCurta(item.data));
      lixo.innerHTML = '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-trash"/></svg>';
      grupo.append(abrirCopia, base, lixo);
      card.append(linha, info, resumo, grupo);
      area.append(card);
    }
  }
  function limparLista() {
    itens = [];
    $('registros').replaceChildren();
    $('busca').value = '';
    $('barraBusca').hidden = true;
    texto('estadoLista', '');
  }
  function lerRascunhos() {
    try {
      const lista = R.ler(localStorage);
      itens = lista.filter(R.valido);
      texto('estadoLista', itens.length === lista.length ? '' : 'Algumas cópias não puderam ser lidas. Os registros foram mantidos.');
      $('barraBusca').hidden = !itens.length;
      if (!itens.length) $('busca').value = '';
      desenharLista();
    } catch {
      limparLista();
      texto('estadoLista', 'Não foi possível ler os rascunhos neste navegador.');
    }
  }
  $('busca').oninput = desenharLista;
  $('lista').onclose = limparLista;
  $('abrirLista').onclick = () => {
    lerRascunhos();
    mostrar('lista');
  };

  const P=window.PropostaFM;
  const camposCliente=[...document.querySelectorAll('[data-comercial]')];
  let arquivo;
  function limparFeedback() {
    texto('feedback','');
    $('manual').hidden=true;
    $('manual').value='';
  }
  function formato(pdf) {
    $('formatoPdf').setAttribute('aria-pressed',String(pdf));
    $('formatoTexto').setAttribute('aria-pressed',String(!pdf));
    $('painelPdf').hidden=!pdf;
    $('painelTexto').hidden=pdf;
    limparFeedback();
  }
  $('formatoPdf').onclick=()=>formato(true);
  $('formatoTexto').onclick=()=>formato(false);
  function montarProposta() {
    const m=P.criar(dados);
    conteudo=P.mensagem(m);
    texto('msg',conteudo);
    limparFeedback();
    const faltam=[!m.pagamento && 'forma de pagamento',!m.prazo && 'prazo de entrega',!m.cobertura && 'tempo de cobertura'].filter(Boolean);
    const lista=faltam.length>1 ? faltam.slice(0,-1).join(', ')+' e '+faltam.at(-1) : faltam[0];
    texto('pendencias',faltam.length ? 'Toque em Personalizar proposta para incluir '+lista+'.' : 'Confira o texto e os valores antes de enviar. Os custos internos ficam de fora.');
    $('enviarPdf').hidden=true;
    $('compartilhar').hidden=typeof navigator.share!=='function';
    arquivo=null;
    let erro='';
    try {
      const nome=m.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/ig,'-').replace(/^-|-$/g,'');
      P.desenhar($('previaPdf'),m);
      $('previaPdf').setAttribute('aria-label',P.pagina(m).filter(a=>a.tipo==='text').map(a=>a.s).join(' '));
      const bytes=P.pdf(m);
      const op={type:'application/pdf'};
      arquivo=typeof File==='function' ? new File([bytes],'Proposta-'+(nome||'servico')+'.pdf',op) : new Blob([bytes],op);
    } catch(e) {
      erro=e.message||'Não foi possível gerar o PDF. Confira os campos ou use o texto para WhatsApp.';
    }
    if(arquivo && typeof navigator.share==='function' && typeof navigator.canShare==='function') {
      try { $('enviarPdf').hidden=!navigator.canShare({files:[arquivo]}); } catch { /* O download continua disponível. */ }
    }
    $('folha').hidden=!!erro;
    $('baixarPdf').disabled=!!erro;
    $('erroPdf').hidden=!erro;
    texto('erroPdf',erro);
  }
  camposCliente.forEach(el=>el.oninput=()=>{
    dados.comercial={...dados.comercial,[el.dataset.comercial]:el.value};
    modificado=true;
  });
  $('personalizar').ontoggle=()=>{
    if ($('preview').open && !$('personalizar').open) {
      montarProposta();
      $('preview').scrollTop=0;
    }
  };
  $('revisarProposta').onclick=()=>{
    $('personalizar').open=false;
    $('personalizar').querySelector('summary').focus();
  };
  function verProposta() {
    const r=F.calcular(dados);
    if (!r.ok || !r.preco || (r.album.modo!=='sem' && !r.album.custo)) return;
    if (!dados.nome.trim()) return editar(false,verProposta);
    for (const el of camposCliente) el.value=dados.comercial?.[el.dataset.comercial]||'';
    const tempo=P.duracao(r.v.captacao);
    $('com-cobertura').placeholder=tempo||'Ex. 2 horas de ensaio';
    texto('coberturaAutomatica',tempo?'Em branco, usamos a captação de '+tempo+'. Preparação e edição ficam de fora.':'Deixe em branco para omitir a cobertura.');
    $('detalharAlbum').hidden=r.album.modo==='sem';
    $('personalizar').open=false;
    formato(true);
    montarProposta();
    mostrar('preview');
    $('preview').scrollTop=0;
  }
  $('baixarPdf').onclick=()=>{
    if(!arquivo)return;
    const link=document.createElement('a');
    try {
      link.href=URL.createObjectURL(arquivo);
      link.download=arquivo.name||'Proposta.pdf';
      $('painelPdf').append(link);
      link.click();
      texto('feedback','Se o PDF abrir no iPhone, toque em Compartilhar e em Salvar em Arquivos.');
    } catch { texto('feedback','Abra a calculadora no navegador e tente baixar novamente.'); }
    finally {
      link.remove();
      if(link.href) setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    }
  };
  $('enviarPdf').onclick=async()=>{
    if(!arquivo)return;
    try {await navigator.share({files:[arquivo]});}
    catch(e) {if(e.name!=='AbortError') texto('feedback','Toque em Baixar PDF e compartilhe o arquivo pelo celular.');}
  };
  $('verRapido').onclick = $('proposta').onclick = verProposta;
  $('copiar').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(conteudo);
      texto('feedback','Proposta copiada.');
    } catch {
      $('manual').hidden=false;
      $('manual').value=conteudo;
      $('manual').focus();
      $('manual').select();
      texto('feedback','Selecione o texto e toque em Copiar.');
    }
  };
  $('compartilhar').onclick=async()=>{
    try { await navigator.share({text:conteudo}); }
    catch (e) { if (e.name!=='AbortError') texto('feedback','Use Copiar texto para compartilhar a proposta.'); }
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e])=>{ $('rapido').hidden = e.isIntersecting || e.boundingClientRect.top>0; }).observe(document.querySelector('.summary'));
  }
  function propostaExemplo() {
    carregar({...F.exemplo,diretos:'100,00',
      descricao:'Ensaio individual em um local a combinar, com orientação de poses. Você escolhe 20 fotos em uma galeria de prévias. Cada fotografia selecionada recebe tratamento individual de luz e cor.',
      comercial:{marca:'Estúdio Horizonte',cliente:'Marina',
        prazo:'Até 10 dias úteis após a seleção das fotografias.',
        entrega:'Galeria online privada com as 20 fotografias em alta resolução para download.',
        pagamento:'Pix em duas parcelas.',condicoes:'50% para reservar a data e 50% no dia do ensaio.',
        validade:'7 dias a partir da emissão.',contato:'contato@estudiohorizonte.example'}});
    verProposta();
    texto('pendencias','Este exemplo usa dados fictícios. Toque em Personalizar proposta para editá-los.');
  }
  $('exemploCompleto').onclick=()=>sePodeTrocar(propostaExemplo);
  if(location.hash==='#proposta-exemplo') propostaExemplo();
  else carregar(F.exemplo);
  if(location.hash==='#orcamentos') $('abrirLista').click();
})();

