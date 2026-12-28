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

const equipe=[{funcao:'Assistência',valor:'100,00'}, {funcao:'Luz',valor:'50'}];
const album={modo:'opcional',horas:1,producao:'0',impressaoA:'90',impressaoB:150,grafica:'A'};
test('Orçamento antigo fica intacto ao normalizar e ao acrescentar campos vazios',()=>{
  const salvo=JSON.stringify(F.exemplo);
  assert.deepEqual(F.calcular(F.comExtras(JSON.parse(salvo))),orcar({}));
  assert.equal(F.proposta(F.comExtras(F.exemplo)),F.proposta(F.exemplo));
  assert.equal(F.calcular(F.comExtras(F.vazio())).preco,0);
});
test('Equipe aceita vários pagamentos e guarda a remuneração própria em separado',()=>{
  const r=orcar({equipe});
  assert.deepEqual([r.totalEquipe,r.trabalho,r.custo,r.preco,r.resultado],[15000,36000,75000,100000,20000]);
  assert.equal(orcar({equipe:equipe.slice(0,1)}).preco,93334);
  assert.equal(orcar({equipe:[{valor:120}]}).repetidos,true);
  assert.equal(orcar({equipe:[{valor:0},{valor:0}]}).repetidos,false);
  assert.equal(orcar({equipe:[{valor:'20,55'},{valor:'12,75'}]}).totalEquipe,3330);
});
test('Mudar a classificação de um cachê sem duplicar mantém o preço',()=>{
  assert.equal(orcar({diretos:20,equipe:[{valor:100}]}).preco,80000);
});
test('Álbum à parte tem valor separado e iguais taxas e margem',()=>{
  const r=orcar({equipe,album});
  assert.deepEqual([r.preco,r.album.custo,r.album.adicional,r.album.comAlbum],[100000,15000,20000,120000]);
  assert.equal(r.album.trabalho,6000);
  assert.equal(r.album.impressao,9000);
});
test('Pacote com álbum inclui uma única gráfica e fecha a composição',()=>{
  const r=orcar({equipe,album:{...album,modo:'incluso'}});
  assert.deepEqual([r.trabalho,r.despesas,r.custo,r.preco,r.taxas,r.resultado],[42000,48000,90000,120000,6000,24000]);
  const b=orcar({equipe,album:{...album,modo:'incluso',grafica:'B'}});
  assert.equal(b.preco,128000);
  assert.equal(b.album.impressao,15000);
  assert.equal(b.custo + b.taxas + b.resultado,b.preco);
});
test('Produção terceirizada, horas fracionadas e opção sem álbum',()=>{
  const a={modo:'incluso',horas:'1,5',producao:'39,99',impressaoA:'150,01'};
  const r=orcar({album:a});
  assert.equal(r.album.custo,28000);
  assert.equal(r.trabalho,45000);
  assert.equal(r.despesas,43000);
  assert.equal(orcar({album:{...a,modo:'sem'}}).preco,80000);
  assert.ok(orcar({album:{...a,modo:'sem',horas:'-1'}}).ok);
});
test('Valores ausentes, negativos, inválidos e álbum opcional sem custo',()=>{
  for (const valor of ['',-1,'e','1,001',Infinity]) {
    assert.equal(orcar({equipe:[{valor}]}).ok,false);
    for(const k of ['horas','producao','impressaoA','impressaoB'])
      assert.equal(orcar({album:{...album,[k]:valor}}).ok,false);
  }
  assert.equal(orcar({album,hora:0}).ok,false);
  assert.equal(orcar({album:{...album,grafica:'C'}}).ok,false);
  assert.throws(()=>F.proposta({...F.exemplo,album:{modo:'opcional'}}));
});
test('Propostas não contêm os bastidores do serviço',()=>{
  const a={...F.exemplo,nome:'Ensaio',descricao:'20 imagens',equipe,album};
  assert.equal(F.proposta(a),'Proposta de serviço\n\nEnsaio\n\n20 imagens\n\nServiço sem álbum: R$ 1.000,00\nÁlbum opcional: R$ 200,00\nTotal com álbum: R$ 1.200,00');
  a.album={...album,modo:'incluso'};
  assert.equal(F.proposta(a),'Proposta de serviço\n\nEnsaio\n\n20 imagens\n\nTotal com álbum: R$ 1.200,00');
});
test('A soma do serviço e do adicional equivale ao pacote sem diferença de centavo',()=>{
  for(let i=1;i<=220;i++){
    const op={...album,producao:(i/100).toFixed(2),impressaoA:'9,99',horas:'0,67'};
    const dados={equipe,hora:'47,85',diretos:'12,49',taxas:3.87,margem:24.10};
    const r=orcar({...dados,album:op});
    const pacote=orcar({...dados,album:{...op,modo:'incluso'}});
    assert.equal(r.preco+r.album.adicional,pacote.preco);
  }
});


const P = require(existsSync(__dirname+'/proposta.js') ? './proposta.js' : './dist/proposta.js');
const comercial={
  pagamento:'Pix em duas parcelas de R$ 386,67.',condicoes:'Metade na reserva, metade na sessão.',
  cliente:'Marina', marca:'Estúdio Horizonte',entrega:'Galeria privada.',
  prazo:'Até 10 dias úteis após a seleção.',validade:'7 dias',contato:'contato@exemplo.example'
};
const paginaTexto=m=>P.pagina(m).filter(x=>x.tipo==='text').map(x=>x.s).join(' ');
test('A proposta completa mantém o preço do orçamento e o texto informado nos dois formatos',()=>{
  const m=P.criar({...F.exemplo,diretos:'100,00',comercial},'27/12/2026');
  assert.equal(m.cobertura,'2 horas');
  assert.deepEqual(m.precos,[['Valor total','R$ 773,34']]);
  for (const s of [P.mensagem(m),paginaTexto(m)])
    for (const v of ['Tempo de cobertura','Prazo de entrega do material','Forma de pagamento','R$ 773,34',...Object.values(comercial)])
      assert.ok(s.toLowerCase().includes(v.toLowerCase()),v);
});
test('A cobertura usa só a captação e aceita um texto próprio',()=>{
  assert.equal(P.criar({...F.exemplo,captacao:'1,5',preparacao:8,edicao:4,album}).cobertura,'1 hora e 30 min');
  assert.equal(P.criar({...F.exemplo,captacao:'0,25'}).cobertura,'15 min');
  assert.equal(P.criar({...F.exemplo,comercial:{cobertura:'  Até  4 horas  '}}).cobertura,'Até 4 horas');
  assert.equal(P.criar({...F.exemplo,captacao:0}).cobertura,'');
});
test('Um rascunho antigo continua válido sem inventar termos ou cliente',()=>{
  const m=P.criar(JSON.parse(JSON.stringify(F.exemplo)));
  assert.deepEqual(m.precos,[['Valor total','R$ 800,00']]);
  for (const s of [P.mensagem(m),paginaTexto(m)])
    assert.doesNotMatch(s,/undefined|null|pagamento|prazo|validade|Pix|Marina|álbum|Estúdio Horizonte/i);
  const a=F.comExtras({...F.exemplo,comercial});
  a.comercial.cliente='Outro';
  assert.equal(comercial.cliente,'Marina');
});
test('Equipe e gráfica jamais entram nos campos do cliente e o álbum é identificado como opcional',()=>{
  const d={...F.exemplo,equipe,album,comercial:{itemAlbum:'Capa em linho',privado:'teste-interno'}};
  const m=P.criar(d);
  const sem=P.criar({...d,album:{modo:'sem'}});
  const pacote=P.criar({...d,album:{...album,modo:'incluso'}});
  for(const str of [P.mensagem,paginaTexto]) {
    assert.match(str(m),/Álbum opcional · Capa em linho/);
    assert.match(str(m),/R\$ 1\.200,00/);
    assert.match(str(pacote),/Álbum incluído/);
    assert.doesNotMatch(str(pacote),/opcional/);
    assert.doesNotMatch(str(sem),/Capa em linho|álbum/i);
    for(const modelo of [m,sem,pacote])assert.doesNotMatch(str(modelo),/Assistência|Luz|equipe|gráfica|taxas|margem|teste-interno|R\$ (90|150|50|100),00/i);
  }
  const iguais={...d,equipe:[{funcao:'Outro',valor:150}],album:{...album,impressaoB:999}};
  assert.deepEqual(P.pdf(m),P.pdf(P.criar(iguais,m.data)));
});
test('O PDF contém uma página A4, texto pesquisável em português e índices corretos',()=>{
  const m=P.criar({...F.exemplo,comercial});
  const s=Buffer.from(P.pdf(m)).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4'));
  assert.match(s,/\/Count 1/);
  assert.match(s,/\/MediaBox \[0 0 595 842\]/);
  assert.doesNotMatch(s,/\/JavaScript|\/Launch|\/URI|\/EmbeddedFile/);
  const offset=Number(s.match(/startxref\n(\d+)\n%%EOF/)[1]);
  const lines=s.slice(offset).split('\n');
  assert.equal(lines[0],'xref');
  for(let i=1;i<=8;i++)assert.ok(s.slice(parseInt(lines[2+i],10)).startsWith(i+' 0 obj'));
  assert.ok(s.includes(Buffer.from('Ensaio fotográfico','latin1').toString('hex')));
});
test('A proposta bloqueia valores incompletos e sinaliza os caracteres que o PDF não representa',()=>{
  for(const x of [{margem:99},{album:{modo:'opcional'}},{nome:' '},{hora:-5}])
    assert.throws(()=>P.criar({...F.exemplo,...x}));
  const m=P.criar({...F.exemplo,comercial:{cliente:'Teste 📷'}});
  assert.throws(()=>P.pdf(m),/caractere/);
  assert.match(P.mensagem(m),/📷/);
});

const R = require('./rascunhos.js');
const chaveV1 = 'open-accounting-br.foco-margem.rascunhos.v1';
function memoria(bruto = null) {
  return {
    getItem(k) { assert.equal(k, chaveV1); return bruto; },
    setItem(k, v) { assert.equal(k, chaveV1); bruto = v; }
  };
}

test('Cenário da issue #1 com um único cachê, álbum opcional e proposta nos dois formatos', () => {
  const servico = {...F.exemplo, equipe: [{funcao: 'Assistência', valor: '150,00'}]};
  const completo = {
    ...servico, album: {modo: 'opcional', horas: '1', impressaoA: '90,00'},
    comercial: {prazo: 'Até 10 dias úteis após a seleção das fotos.', pagamento: 'Pix',
      condicoes: '50% na reserva e 50% no dia do ensaio.'}
  };
  const r = F.calcular(completo);
  assert.equal(F.calcular(F.exemplo).preco, 80000);
  assert.equal(F.calcular(servico).preco, 100000);
  assert.deepEqual([r.preco, r.album.adicional, r.album.comAlbum], [100000, 20000, 120000]);
  const modelo = P.criar(completo);
  for (const texto of [paginaTexto(modelo), P.mensagem(modelo)]) {
    for (const trecho of ['2 horas', 'R$ 1.000,00', 'R$ 200,00', 'R$ 1.200,00', ...Object.values(completo.comercial)])
      assert.ok(texto.includes(trecho), trecho);
    assert.doesNotMatch(texto, /Assistência|equipe|gráfica|taxas|margem|R\$ (90|150|750),00/i);
  }
  // Mudar só os custos internos, mantendo o preço, deve gerar exatamente o mesmo PDF.
  const outro = {...completo, equipe: [], diretos: '270', album: {...completo.album, impressaoA: '80', producao: '10'}};
  assert.deepEqual(P.pdf(modelo), P.pdf(P.criar(outro, modelo.data)));
});

test('Salvar e reabrir mantém a cópia da versão 0.1.0 e todos os valores do orçamento novo', () => {
  const antigo = {data: '2026-12-27T10:00:00Z', dados: F.exemplo};
  const local = memoria(JSON.stringify([antigo]));
  const dados = F.comExtras({...F.exemplo, equipe, album, comercial});
  R.salvar(local, dados);
  dados.equipe[0].valor = '0';
  dados.comercial.pagamento = '';
  const lista = R.ler(local);
  assert.equal(lista.length, 2);
  assert.ok(lista.every(R.valido));
  assert.deepEqual(lista[1], antigo);
  assert.equal(F.calcular(lista[1].dados).preco, 80000);
  assert.equal(F.calcular(lista[0].dados).album.comAlbum, 120000);
  assert.deepEqual(lista[0].dados.comercial, comercial);
  assert.equal(R.buscar(lista, 'FOTOGRAFICO').length, 2);
  assert.deepEqual(R.buscar(lista, '  marina '), [lista[0]]);
});

test('Reutilizar valores começa sem identificação, descrição, contatos e condições anteriores', () => {
  const anterior = {...F.exemplo, equipe, comercial, album: {...album, nota: 'privado'}};
  const nova = R.reutilizar(anterior);
  assert.equal(nova.nome, '');
  assert.equal(nova.descricao, '');
  assert.equal(nova.comercial, undefined);
  assert.equal(nova.album.nota, undefined);
  assert.ok(nova.equipe.every(item => item.funcao === ''));
  assert.deepEqual(F.calcular(nova), F.calcular(anterior));
  assert.equal(F.calcular(R.reutilizar(F.exemplo)).preco, 80000);
  assert.doesNotMatch(P.mensagem(P.criar({...nova, nome:'Segundo serviço'})), /Marina|Pix|Assistência|privado|Horizonte/);
  nova.album.horas = 0;
  assert.equal(anterior.album.horas, 1);
});

test('Escolher Sem álbum remove do rascunho os detalhes ocultos sem alterar a edição atual', () => {
  const local = memoria();
  const dados = {...F.exemplo, album:{...album, modo:'sem'}, comercial:{...comercial, itemAlbum:'Capa azul'}};
  R.salvar(local, dados);
  const copia = R.ler(local)[0].dados;
  assert.equal(copia.album, undefined);
  assert.equal(copia.comercial.itemAlbum, undefined);
  assert.equal(dados.comercial.itemAlbum, 'Capa azul');
  assert.equal(F.calcular(copia).preco, 80000);
});

test('Uma cópia ilegível permanece guardada e não impede a abertura das válidas', () => {
  const invalido = {data: '2026-12-27T10:00:00Z', dados:{...F.exemplo, equipe:'erro'}};
  const local = memoria(JSON.stringify([invalido, null]));
  R.salvar(local, F.exemplo);
  const itens = R.ler(local);
  assert.equal(itens.filter(R.valido).length, 1);
  assert.deepEqual(itens.slice(1), [invalido, null]);
  for (const bruto of ['{', '', '{}', 'null']) {
    const quebrado = memoria(bruto);
    assert.throws(() => R.salvar(quebrado, F.exemplo));
    assert.equal(quebrado.getItem(chaveV1), bruto);
  }
});

test('Excluir após filtrar ou salvar em outra aba remove apenas a cópia selecionada', () => {
  const local = memoria();
  R.salvar(local, {...F.exemplo, nome: 'Ensaio individual'});
  const [alvo] = R.buscar(R.ler(local), 'individual');
  R.salvar(local, {...F.exemplo, nome: 'Evento'});
  R.excluir(local, alvo);
  assert.throws(() => R.excluir(local, alvo));
  assert.deepEqual(R.ler(local).map(item => item.dados.nome), ['Evento']);
});
