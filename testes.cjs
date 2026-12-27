'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const F = require(existsSync(__dirname + '/calculo.js') ? './calculo.js' : './dist/calculo.js');
const orcar = valores => F.calcular({...F.exemplo, ...valores});

test('Exemplo de referência em centavos', () => {
  const r = orcar({});
  assert.deepEqual([r.horas, r.trabalho, r.despesas, r.custo, r.equilibrio, r.preco, r.taxas, r.resultado],
                   [600, 36000, 24000, 60000, 63158, 80000, 4000, 16000]);
  assert.equal(F.moeda(r.preco), 'R$ 800,00');
});
test('Vírgula, ponto, moeda brasileira e fração de hora', () => {
  const r = orcar({hora:'R$ 1.234,56', captacao:'1,5', preparacao:'.5', edicao:'0'});
  assert.equal(r.horas,200);
  assert.equal(r.trabalho,246912);
  assert.equal(orcar({captacao:'2,5'}).preco,84000);
});
test('Cada centavo fica em uma só parcela. Meio centavo arredonda para cima', () => {
  const r = F.calcular({...F.vazio(), preparacao:'0,5', hora:'1,01', taxas:'10', margem:'20'});
  assert.equal(r.trabalho,51);
  assert.equal(r.preco,73);
  assert.equal(r.taxas,7);
  assert.equal(r.resultado,15);
  assert.equal(orcar({diretos:120.01}).preco,80002);
});
test('Margem sobre a venda, não acréscimo sobre o custo', () => {
  assert.equal(orcar({taxas:0,margem:20}).preco,75000);
  const r = orcar({margem:0});
  assert.equal(r.equilibrio,r.preco);
  assert.equal(r.resultado,0);
});
test('Zero não cria proposta sem custo', () => {
  const r = F.calcular(F.vazio());
  assert.equal(r.preco,0);
  assert.throws(()=>F.proposta({...F.vazio(), nome:'Teste'}));
});
test('Vazio, negativo, excesso de decimais e texto bloqueiam o cálculo', () => {
  for (const k of F.campos) for (const valor of ['', ' ', -1,'-0,05','1,025', '1e4','1..1','abc',Infinity,NaN,null]) {
    const r = orcar({[k]:valor});
    assert.equal(r.ok,false,k+' = '+valor);
    assert.ok(r.erros[k]);
    assert.equal(r.preco,undefined);
  }
});
test('Taxas e margem juntas abaixo de 100%', () => {
  for(const par of [[5,95],[100,0],[80.01,20],[0,101],[55.55,44.45]]) {
    assert.equal(orcar({taxas:par[0],margem:par[1]}).ok,false);
  }
  assert.equal(orcar({taxas:'0,01',margem:'99,98'}).preco,600000000);
  assert.equal(orcar({hora:'999999,99',margem:'94,99'}).ok,false);
});
test('Valores iguais geram aviso sem excluir lançamentos legítimos', () => {
  const r=orcar({diretos:80});
  assert.equal(r.repetidos,true);
  assert.equal(r.despesas,20000);
  assert.equal(F.calcular(F.vazio()).repetidos,false);
});
test('Proposta só inclui serviço, escopo e total. Ignora chaves extras', () => {
  const dados = {...F.exemplo, nome:'Vídeo',descricao:'Filme com 2 minutos.',interno:'PRIVADO'};
  assert.equal(F.proposta(dados),'Proposta de serviço\n\nVídeo\n\nFilme com 2 minutos.\n\nValor total: R$ 800,00');
  assert.throws(()=>F.proposta({...dados,nome:' '}));
  assert.throws(()=>F.proposta({...dados,taxas:90}));
});
test('Editar e restaurar um rascunho não altera o exemplo',()=>{
  const copia = JSON.parse(JSON.stringify(F.exemplo));
  copia.edicao = '3,75';
  assert.equal(F.calcular(JSON.parse(JSON.stringify(copia))).preco,86000);
  assert.equal(F.calcular(F.exemplo).preco,80000);
});
test('Preços cobrem custo e o rateio fecha em centavos em 1.200 cenários',()=>{
  for(let n=0;n<1200;n++) {
    const r=orcar({diretos:String(n)+',33',margem:n%63,taxas:n%36});
    assert.ok(r.ok && r.preco>=r.equilibrio && r.resultado>=0);
    assert.equal(r.preco,r.custo+r.taxas+r.resultado);
    const divisor = 10000-r.v.taxas-r.v.margem;
    assert.ok(r.preco*divisor>=r.custo*10000 && (r.preco-1)*divisor<r.custo*10000);
  }
});
