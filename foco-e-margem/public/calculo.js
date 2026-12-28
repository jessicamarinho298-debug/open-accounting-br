/* Foco & Margem · Núcleo independente, sem acesso à tela, rede ou armazenamento. */
(function (root) {
  'use strict';

  const exemplo = Object.freeze({
    nome: 'Ensaio fotográfico', descricao: 'Entrega digital de 20 fotografias editadas em alta resolução.',
    preparacao: '1', captacao: '2', edicao: '3', hora: '60,00',
    diretos: '120,00', equipamentos: '80,00', fixos: '40,00', taxas: '5', margem: '20'
  });
  const campos = Object.freeze(['preparacao','captacao','edicao','hora','diretos','equipamentos','fixos','taxas','margem']);
  const maximo = [999999,999999,999999,99999999,99999999,99999999,99999999,10000,10000];
  const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const moeda = centavos => fmt.format(centavos / 100).replace(/[\u00a0\u202f]/g, ' ');
  const numero = n => (n / 100).toLocaleString('pt-BR', {maximumFractionDigits: 2});
  const vazio = () => Object.assign({nome:'', descricao:''}, Object.fromEntries(campos.map(k => [k,'0'])));

  // Centésimos de hora ou de ponto percentual. Valores monetários em centavos.
  function ler(valor, limite, monetario) {
    if (typeof valor !== 'string' && typeof valor !== 'number') throw new Error('Informe um valor.');
    let s = String(valor).trim();
    if (!s) throw new Error('Use 0 se não houver valor.');
    if (s.startsWith('-')) throw new Error('Use 0 ou mais.');
    if (monetario) s = s.replace(/^R\$\s*/i, '');
    if (monetario && /^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s)) s = s.replace(/\./g,'');
    if (!/^(?:\d+(?:[,.]\d{0,2})?|[,.]\d{1,2})$/.test(s))
      throw new Error('Use até duas casas decimais.');
    const [inteiro, fracao=''] = s.split(/[,.]/);
    const n = Number(inteiro || '0') * 100 + Number(fracao.padEnd(2,'0'));
    if (!Number.isSafeInteger(n) || n > limite) throw new Error('Máximo de ' + numero(limite) + '.');
    return n;
  }
  const dividirAcima = (n,d) => Number((n+d-1n)/d);
  const arredondar = (n,d) => Number((n+d/2n)/d);

  function comExtras(dados) {
    return {...dados, ...(dados.comercial ? {comercial:{...dados.comercial}} : {}), equipe:(dados.equipe || []).map(item => ({...item})),
      album:{modo:'sem',horas:'0',producao:'0,00',impressaoA:'0,00',impressaoB:'0,00',grafica:'A',...dados.album}};
  }

  function calcular(dados={}) {
    const erros = {}, v = {};
    function valor(k,entrada,limite=99999999,dinheiro=true) {
      try { return ler(entrada,limite,dinheiro); }
      catch(e) { erros[k]=e.message; return 0; }
    }
    campos.forEach((k,i) => { v[k]=valor(k,dados[k],maximo[i],i>=3 && i<=6); });
    if (v.taxas+v.margem >= 10000) erros.margem = 'Taxas + margem devem ficar abaixo de 100%.';
    if (dados.equipe !== undefined && !Array.isArray(dados.equipe))
      return {ok:false,erros:{geral:'Confira os pagamentos à equipe.'}};
    const {equipe,album:a}=comExtras(dados);
    const pagamentos=equipe.map((item,i)=>valor('cache-'+i,item.valor));
    const totalEquipe=pagamentos.reduce((s,n)=>s+n,0);
    const ativo=a.modo!=='sem';
    const incluso=a.modo==='incluso';
    if (ativo && !incluso && a.modo!=='opcional') erros.geral='Confira como o álbum será cobrado.';
    if (ativo && !['A','B'].includes(a.grafica)) erros.geral='Escolha uma gráfica.';
    const horasAlbum=ativo ? valor('horasAlbum',a.horas,999999,false) : 0;
    const producao=ativo ? valor('producao',a.producao) : 0;
    const graficaA=ativo ? valor('impressaoA',a.impressaoA) : 0;
    const graficaB=ativo ? valor('impressaoB',a.impressaoB) : 0;
    const impressao=a.grafica==='A' ? graficaA : graficaB;
    if (horasAlbum && !v.hora && !erros.hora) erros.hora='Informe o valor da hora para a produção do álbum.';
    if (Object.keys(erros).length) return {ok:false, erros};

    // A hora própria é remunerada uma vez. Só a gráfica selecionada compõe o custo.
    const horas = v.preparacao + v.captacao + v.edicao;
    const remunerar = n => arredondar(BigInt(n)*BigInt(v.hora),100n);
    const trabalhoBase = remunerar(horas);
    const trabalhoAlbum = remunerar(horasAlbum);
    const despesasBase = v.diretos + v.equipamentos + v.fixos + totalEquipe;
    const custoAlbum = trabalhoAlbum + producao + impressao;
    const custoBase = trabalhoBase + despesasBase;
    const precificar = n => dividirAcima(BigInt(n)*10000n, BigInt(10000-v.taxas-v.margem));
    // O acréscimo é a diferença entre os orçamentos já arredondados.
    const precoBase=precificar(custoBase);
    const comAlbum=precificar(custoBase + custoAlbum);
    if (comAlbum > 99999999999) return {ok:false, erros:{geral:'O preço supera R$ 999.999.999,99. Confira os custos e percentuais.'}};
    const trabalho = trabalhoBase + (incluso ? trabalhoAlbum : 0);
    const despesas = despesasBase + (incluso ? producao+impressao : 0);
    const custo = trabalho + despesas;
    const equilibrio = dividirAcima(BigInt(custo)*10000n, BigInt(10000-v.taxas));
    const preco = incluso ? comAlbum : precoBase;
    const taxas = arredondar(BigInt(preco)*BigInt(v.taxas),10000n);
    const resultado = preco - custo - taxas;
    const positivos = [v.diretos,v.equipamentos,v.fixos,producao,impressao].filter(n => n>0);
    const repetidos = new Set(positivos).size < positivos.length ||
      (v.diretos>0 && (pagamentos.includes(v.diretos) || totalEquipe===v.diretos));
    const album={modo:a.modo, horas:horasAlbum, trabalho:trabalhoAlbum, producao, impressao, custo:custoAlbum,
      adicional:comAlbum-precoBase, comAlbum, graficaA,graficaB,grafica:a.grafica};
    return {ok:true,v,horas,trabalhoBase,trabalho,despesas,custo,equilibrio,preco,taxas,resultado,repetidos,
      totalEquipe,album,precoBase,despesasBase};
  }

  function linhasCliente(r) {
    if (r.album.modo==='opcional')
      return [['Serviço sem álbum',r.preco],['Álbum opcional',r.album.adicional],['Total com álbum',r.album.comAlbum]];
    return [[r.album.modo==='incluso' ? 'Total com álbum' : 'Valor total', r.preco]];
  }

  function proposta(dados) {
    const r = calcular(dados);
    if (!r.ok || !r.preco || (r.album.modo!=='sem' && !r.album.custo)) throw new Error('Confira os valores do orçamento.');
    const nome = String(dados.nome || '').trim();
    if (!nome) throw new Error('Informe o serviço.');
    const descricao = String(dados.descricao || '').trim();
    const precos=linhasCliente(r).map(([label,n])=>label+': '+moeda(n)).join('\n');
    return ['Proposta de serviço', nome, descricao, precos].filter(Boolean).join('\n\n');
  }

  const api = Object.freeze({exemplo, vazio, campos, calcular, moeda, numero, proposta, comExtras, linhasCliente});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FocoMargem = api;
}(typeof globalThis === 'object' ? globalThis : this));
