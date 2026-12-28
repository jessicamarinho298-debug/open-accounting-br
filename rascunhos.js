/* Rascunhos locais. A chave e o formato da versão 0.1.0 continuam válidos. */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const F = node ? require('./calculo.js') : root.FocoMargem;
  const chave = 'open-accounting-br.foco-margem.rascunhos.v1';

  function ler(armazenamento) {
    const lista = JSON.parse(armazenamento.getItem(chave) ?? '[]');
    if (!Array.isArray(lista)) throw new Error('Formato de rascunhos desconhecido.');
    return lista;
  }

  function valido(item) {
    const d = item?.dados;
    return typeof item?.data === 'string' && Number.isFinite(Date.parse(item.data)) &&
      typeof d?.nome === 'string' && typeof d.descricao === 'string' && F.calcular(d).ok;
  }

  function salvar(armazenamento, dados) {
    const lista = ler(armazenamento);
    const copia = F.comExtras(dados);
    if (copia.album.modo === 'sem') {
      delete copia.album;
      if (copia.comercial) delete copia.comercial.itemAlbum;
    }
    const item = {data: new Date().toISOString(), dados: copia};
    if (!valido(item)) throw new Error('Orçamento inválido.');
    lista.unshift(item);
    armazenamento.setItem(chave, JSON.stringify(lista));
  }

  function excluir(armazenamento, item) {
    // A busca e as alterações em outra aba podem mudar a posição do item.
    const atuais = ler(armazenamento);
    const original = JSON.stringify(item);
    const indice = atuais.findIndex(atual => JSON.stringify(atual) === original);
    if (indice < 0) throw new Error('Cópia não encontrada.');
    atuais.splice(indice, 1);
    armazenamento.setItem(chave, JSON.stringify(atuais));
  }

  const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function buscar(itens, consulta) {
    const termo = normalizar(consulta);
    return itens.filter(({dados}) =>
      normalizar(dados.nome + ' ' + (dados.comercial?.cliente || '')).includes(termo));
  }

  // Copiar apenas os campos de cálculo evita levar dados de um cliente para outro.
  function reutilizar(origem) {
    const nova = F.vazio();
    for (const k of F.campos) nova[k] = origem[k];
    nova.equipe = (origem.equipe || []).map(({valor}) => ({funcao: '', valor}));
    if (origem.album && origem.album.modo !== 'sem') {
      const {modo, horas, producao, impressaoA, impressaoB, grafica} = origem.album;
      nova.album = {modo, horas, producao, impressaoA, impressaoB, grafica};
    }
    return nova;
  }

  const api = Object.freeze({ler, valido, salvar, excluir, buscar, reutilizar});
  if (node) module.exports = api;
  else root.RascunhosFM = api;
})(typeof globalThis === 'object' ? globalThis : this);
