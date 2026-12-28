import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync,readdirSync } from "node:fs";
import { responder } from "./lib/orcamentos.mts";
import F from "./public/calculo.js";
import P from "./public/proposta.js";

const a={userId:"teste1",email:"a@exemplo.invalid"};
const b={userId:"teste2",email:"b@exemplo.invalid"};
const exemplo={...F.exemplo, nome:"Ensaio exterior",diretos:"100,00",comercial:{
    cliente:"Exemplo",prazo:"5 dias",pagamento:"Pix",entrega:"Galeria",marca:"Estúdio"},
    equipe:[{funcao:"Assistência",valor:"45,00"}],
    album:{modo:"opcional",horas:"1,5",producao:"40",impressaoA:"100",impressaoB:"140",grafica:"A"}};
const outro=()=>({pedido:crypto.randomUUID(),dados:exemplo});

// Mesmo SQL da hospedagem com uma base SQLite isolada e descartável.
function iniciar(t){
  const sqlite=new DatabaseSync(":memory:");
  t.after(()=>sqlite.close());
  for(const nome of readdirSync("./drizzle").filter(x=>x.endsWith(".sql")).sort())
    sqlite.exec(readFileSync("./drizzle/"+nome,"utf8"));
  const db={prepare(sql){
    const s=sqlite.prepare(sql);
    return {bind(...valores){
      return {
        run:async()=>({meta:s.run(...valores)}),
        all:async()=>({results:s.all(...valores)}),
        first:async()=>s.get(...valores)
      };
    }};
  }};
  return async function chamada(conta,method="GET",body,params="",headers={}) {
    const req=new Request("https://exemplo.invalid/api/orcamentos"+params,{
      method,headers:{"Content-Type":"application/json","X-FM-Conta":conta?.userId||"",...headers},
      body:body?JSON.stringify(body):undefined
    });
    const r=await responder(req,conta,db);
    assert.match(r.headers.get("cache-control"),/no-store/);
    return {status:r.status,...await r.json()};
  };
}
test("O modo visitante permite simular, mas não listar, gravar ou excluir no banco",async t=>{
  const req=iniciar(t);
  assert.equal((await req(null,"GET",null,"?perfil=1")).conta,null);
  for(const metodo of ["GET","POST","DELETE"])assert.equal((await req(null,metodo,metodo==="GET"?null:outro())).status,401);
  assert.equal((await req(a,"GET",null,"?perfil=1")).email,a.email);
});
test("Dois acessos com a mesma identidade recuperam preço, horas, custos e proposta",async t=>{
  const req=iniciar(t);
  const original=outro();
  assert.equal((await req(a,"POST",original)).status,201);
  const resposta=await req({...a,email:"atualizado@exemplo.invalid"});
  assert.equal(resposta.orcamentos.length,1);
  const copia=resposta.orcamentos[0];
  assert.deepEqual(copia.dados,exemplo);
  assert.deepEqual(F.calcular(copia.dados),F.calcular(exemplo));
  assert.equal(P.mensagem(P.criar(copia.dados)),P.mensagem(P.criar(exemplo)));
  assert.equal(copia.dono,undefined);
});
test("Uma conta só vê e exclui as próprias cópias, mesmo se os pedidos coincidirem",async t=>{
  const req=iniciar(t), item=outro();
  await req(a,"POST",item);
  assert.deepEqual((await req(b)).orcamentos,[]);
  assert.equal((await req(b,"DELETE",{pedido:item.pedido})).status,404);
  assert.equal((await req(b,"POST",{...item,dados:F.exemplo})).status,201);
  assert.equal((await req(a,"DELETE",{pedido:item.pedido})).status,200);
  assert.equal((await req(b)).orcamentos[0].dados.nome,F.exemplo.nome);
  assert.equal((await req(a)).orcamentos.length,0);
});
test("Sessão trocada e campos extras não podem alterar o proprietário",async t=>{
  const req=iniciar(t);
  assert.equal((await req(a,"POST",outro(),"",{"X-FM-Conta":b.userId})).status,409);
  assert.equal((await req(a,"POST",{...outro(),dono:b.userId})).status,400);
  assert.equal((await req(a,"POST",outro(),"",{origin:"https://outro.invalid"})).status,403);
  assert.equal((await req(a,"POST",outro(),"",{"content-type":"text/plain"})).status,415);
  assert.equal((await req(a)).orcamentos.length,0);
});
test("Um pedido reenviado conserva a cópia inicial. Uma nova gravação mantém as duas",async t=>{
  const req=iniciar(t), o=outro();
  assert.equal((await req(a,"POST",o)).status,201);
  assert.equal((await req(a,"POST",o)).status,200);
  assert.equal((await req(a,"POST",{...o,dados:F.exemplo})).status,409);
  assert.equal((await req(a,"POST",{...outro(),dados:F.exemplo})).status,201);
  const lista=(await req(a)).orcamentos;
  assert.equal(lista.length,2);
  assert.deepEqual(lista[1].dados,exemplo);
});
test("Recusa dados incompletos, valores inválidos e textos grandes demais",async t=>{
  const req=iniciar(t);
  for(const campos of [{nome:" "},{descricao:"z".repeat(40000)},{taxas:"100"},{captacao:"-1"},{hora:"abc"},{comercial:{chave:"x"}}])
    assert.equal((await req(a,"POST",{...outro(),dados:{...exemplo,...campos}})).status,400);
  assert.equal((await req(a)).orcamentos.length,0);
});
test("A paginação inclui todos os registros da conta, do mais recente ao mais antigo",async t=>{
  const req=iniciar(t);
  for(let i=1;i<24;i++)await req(a,"POST",{...outro(),dados:{...exemplo,nome:"Ensaio "+i}});
  const inicio=await req(a), fim=await req(a,"GET",null,"?antes="+inicio.antes);
  assert.equal(inicio.orcamentos.length,20);
  assert.equal(fim.orcamentos.length,3);
  assert.equal(inicio.orcamentos[0].dados.nome,"Ensaio 23");
  assert.equal(fim.orcamentos[2].dados.nome,"Ensaio 1");
  assert.equal(fim.antes,null);
});
