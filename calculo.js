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

  function calcular(dados={}) {
    const erros = {}, v = {};
    campos.forEach((k,i) => {
      try { v[k] = ler(dados[k], maximo[i], i>=3 && i<=6); }
      catch (e) { erros[k] = e.message; }
    });
    if (v.taxas+v.margem >= 10000) erros.margem = 'Taxas + margem devem ficar abaixo de 100%.';
    if (Object.keys(erros).length) return {ok:false, erros};
    const horas = v.preparacao + v.captacao + v.edicao;
    const trabalho = arredondar(BigInt(horas)*BigInt(v.hora),100n);
    const despesas = v.diretos + v.equipamentos + v.fixos;
    const custo = trabalho + despesas;
    const base = BigInt(custo) * 10000n;
    const equilibrio = dividirAcima(base, BigInt(10000 - v.taxas));
    const preco = dividirAcima(base, BigInt(10000 - v.taxas - v.margem));
    if (preco > 99999999999) return {ok:false, erros:{geral:'O preço supera R$ 999.999.999,99. Confira os custos e percentuais.'}};
    const taxas = arredondar(BigInt(preco)*BigInt(v.taxas),10000n);
    const resultado = preco - custo - taxas;
    const positivos = [v.diretos,v.equipamentos,v.fixos].filter(n => n>0);
    const repetidos = new Set(positivos).size < positivos.length;
    return {ok:true, v, horas, trabalho, despesas, custo, equilibrio, preco, taxas, resultado, repetidos};
  }

  function proposta(dados) {
    const r = calcular(dados);
    if (!r.ok || !r.preco) throw new Error('Confira os valores do orçamento.');
    const nome = String(dados.nome || '').trim();
    if (!nome) throw new Error('Informe o serviço.');
    const descricao = String(dados.descricao || '').trim();
    return ['Proposta de serviço', nome, descricao, 'Valor total: ' + moeda(r.preco)].filter(Boolean).join('\n\n');
  }

  const api = Object.freeze({exemplo, vazio, campos, calcular, moeda, numero, proposta});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FocoMargem = api;
}(typeof globalThis === 'object' ? globalThis : this));
