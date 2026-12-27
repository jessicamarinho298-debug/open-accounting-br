'use strict';
(() => {
  const F = window.FocoMargem;
  const $ = id => document.getElementById(id);
  const texto = (id,s) => { $(id).textContent = s; };
  const chave = 'open-accounting-br.foco-margem.rascunhos.v1';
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

  function exibir() {
    const r = F.calcular(dados);
    const valido = r.ok && r.preco>0;
    texto('servico',dados.nome || 'Novo serviço');
    $('modelo').hidden = !Object.keys(F.exemplo).every(k => dados[k] === F.exemplo[k]);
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
    if (r.ok && r.horas && !r.v.hora) texto('notaTempo','Com a hora em R$ 0,00, o preço não remunera seu trabalho.');
    if (r.ok && !r.horas && r.v.hora) texto('notaTempo','Informe as horas para incluir a remuneração do trabalho.');
    $('duplicado').hidden = !r.repetidos;
    $('composicao').hidden = !valido;
    $('falha').hidden = valido;
    $('proposta').disabled = $('verRapido').disabled = !valido;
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
    dados = {...valores};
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
  function lerLista() {
    const lista = JSON.parse(localStorage.getItem(chave) || '[]');
    if (!Array.isArray(lista) || lista.some(x => !x || typeof x.data !== 'string' || !x.dados ||
        typeof x.dados.nome !== 'string' || typeof x.dados.descricao !== 'string' ||
        !F.calcular(x.dados).ok)) throw new Error('Rascunho inválido');
    return lista;
  }
  function salvar() {
    const r=F.calcular(dados);
    if (!r.ok) {
      const invalido = $('orcamento').querySelector('[aria-invalid=true]');
      if (invalido) invalido.focus();
      return avisar('Confira os valores antes de salvar.');
    }
    if (!dados.nome.trim()) return editar(false,salvar);
    try {
      const lista = lerLista();
      lista.unshift({data:new Date().toISOString(),dados:{...dados}});
      localStorage.setItem(chave,JSON.stringify(lista));
      modificado = false;
      avisar('Cópia salva em Rascunhos neste navegador.');
    } catch { avisar('Não foi possível salvar neste navegador. O orçamento continua na tela.'); }
  }
  $('salvar').onclick = salvar;
  function mostrarLista() {
    const area = $('registros');
    area.replaceChildren();
    let lista;
    try { lista = lerLista(); }
    catch { area.textContent = 'Não foi possível ler os rascunhos neste navegador.'; return; }
    if (!lista.length) area.textContent = 'Toque em Salvar para guardar seu primeiro orçamento.';
    lista.forEach(item => {
      const linha=document.createElement('div');
      linha.className='saved';
      const abrir=document.createElement('button');
      abrir.className='open';
      abrir.textContent=item.dados.nome;
      const info=document.createElement('span');
      info.textContent=F.moeda(F.calcular(item.dados).preco)+' · '+new Date(item.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
      abrir.append(info);
      abrir.onclick=()=>sePodeTrocar(()=>{ $('lista').close(); carregar(item.dados); });
      const apagar=document.createElement('button');
      apagar.className='iconbtn';
      apagar.setAttribute('aria-label','Excluir rascunho de '+item.dados.nome);
      apagar.innerHTML='<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-trash"/></svg>';
      apagar.onclick=()=>confirma('Excluir rascunho?', 'A cópia de “'+item.dados.nome+'” de '+info.textContent+' será removida deste navegador.', 'Excluir', ()=>{
        try {
          const atual=lerLista();
          const i=atual.findIndex(x=>x.data===item.data && JSON.stringify(x.dados)===JSON.stringify(item.dados));
          if (i>=0) { atual.splice(i,1); localStorage.setItem(chave, JSON.stringify(atual)); }
          mostrarLista();
        } catch { area.textContent='Não foi possível confirmar a exclusão.'; }
      });
      linha.append(abrir,apagar);
      area.append(linha);
    });
  }
  $('abrirLista').onclick=()=>{ mostrarLista(); mostrar('lista'); };

  function verProposta() {
    const r=F.calcular(dados);
    if (!r.ok || !r.preco) return;
    if (!dados.nome.trim()) return editar(false,verProposta);
    conteudo = F.proposta(dados);
    texto('nomeCliente',dados.nome);
    texto('descCliente',dados.descricao);
    texto('valorCliente',F.moeda(r.preco));
    texto('feedback','');
    $('manual').hidden=true;
    $('compartilhar').hidden = typeof navigator.share!=='function';
    mostrar('preview');
  }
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
  carregar(F.exemplo);
})();

