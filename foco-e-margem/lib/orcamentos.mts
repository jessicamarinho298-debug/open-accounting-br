import { z } from "zod";

type Identidade = {userId:string; email:string};
type Linha = {pedido:string; criado:string; dados:string; id:number};
const TAMANHO=32768;
const POR_PAGINA=20;
const cabecalhos={
  "Cache-Control":"private, no-store, max-age=0",
  "X-Content-Type-Options":"nosniff",
  "Vary":"Cookie"
};
const responderJSON=(data:unknown,status=200)=>Response.json(data,{status,headers:cabecalhos});
const falha=(erro:string,status:number)=>responderJSON({erro},status);
const curto=(n:number)=>z.string().max(n).optional();
const numero=(limite:number,real=false)=>z.union([z.string().max(24),z.number().finite()])
  .transform(String).refine(v=>{
    let s=v.trim();
    if(real) {
      s=s.replace(/^R\$\s*/i,"");
      if(/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s))s=s.replace(/\./g,"");
    }
    return /^(?:\d+(?:[,.]\d{0,2})?|[,.]\d{1,2})$/.test(s) &&
      Number(s.replace(",","."))<=limite;
  });
const horas=numero(9999.99);
const dinheiro=numero(999999.99,true);
const taxa=numero(100);
const percentual=(s:string)=>Math.round(Number(s.replace(",","."))*100);
const campos=z.object({
  nome:z.string().trim().min(1).max(70), descricao:z.string().max(500),
  preparacao:horas, captacao:horas, edicao:horas, hora:dinheiro,
  diretos:dinheiro, equipamentos:dinheiro, fixos:dinheiro, taxas:taxa, margem:taxa,
  equipe:z.array(z.object({funcao:curto(50),valor:dinheiro}).strict()).max(100).optional(),
  album:z.object({modo:z.enum(["opcional","incluso","sem"]),horas,producao:dinheiro,
    impressaoA:dinheiro,impressaoB:dinheiro,grafica:z.enum(["A","B"])}).strict().optional(),
  comercial:z.object({cobertura:curto(70),prazo:curto(140),entrega:curto(140),pagamento:curto(90),
    condicoes:curto(180),itemAlbum:curto(160),marca:curto(48),cliente:curto(55),
    contato:curto(85),validade:curto(65)}).strict().optional()
}).strict().refine(x=>percentual(x.taxas)+percentual(x.margem)<10000);
const gravacao=z.object({pedido:z.string().uuid(),dados:campos}).strict();
const remocao=z.object({pedido:z.string().uuid()}).strict();

// Limitar o corpo inclusive quando o navegador não envia Content-Length.
async function lerCorpo(req:Request) {
  if(!req.body || Number(req.headers.get("content-length"))>TAMANHO)return null;
  const leitor=req.body.getReader();
  const decoder=new TextDecoder();
  let buffer="",total=0;
  for (;;) {
    const {value,done}=await leitor.read();
    if(done)break;
    total+=value.byteLength;
    if(total>TAMANHO){await leitor.cancel();return null;}
    buffer+=decoder.decode(value,{stream:true});
  }
  try {return JSON.parse(buffer+decoder.decode());} catch {return null;}
}

export async function responder(req:Request,usuario:Identidade|null,db:D1Database|undefined) {
  const url=new URL(req.url);
  const q=url.searchParams;
  if(req.method==="GET" && q.has("perfil"))return responderJSON({
    conta:usuario?.userId||null,email:usuario?.email||null
  });
  if(!usuario?.userId)return falha("entre",401);
  // A plataforma valida a sessão. O cabeçalho da página só detecta troca de conta em outra aba.
  const dono=usuario.userId;
  if(req.headers.get("X-FM-Conta")!==dono)return falha("sessao",409);
  if(!db)return falha("indisponivel",503);
  try {
    if(req.method==="GET") {
      const antes=Number(q.get("antes")??Number.MAX_SAFE_INTEGER);
      if(!Number.isSafeInteger(antes)||antes<=0)return falha("pagina",400);
      const lista=await db.prepare("SELECT pedido,criado,dados,id FROM orcamentos WHERE dono=? AND id<? ORDER BY id DESC LIMIT ?")
        .bind(dono,antes,POR_PAGINA+1).all<Linha>();
      const linhas=lista.results.slice(0,POR_PAGINA);
      return responderJSON({
        orcamentos:linhas.map(l=>({pedido:l.pedido,data:l.criado,dados:JSON.parse(l.dados)})),
        antes:lista.results.length>POR_PAGINA ? linhas[linhas.length-1].id : null
      });
    }
    if(!["POST","DELETE"].includes(req.method))return falha("metodo",405);
    const origem=req.headers.get("origin");
    const site=req.headers.get("sec-fetch-site");
    if((origem && origem!==url.origin)||(site && site!=="same-origin"))return falha("origem",403);
    if(req.headers.get("content-type")?.split(";")[0].trim()!=="application/json")return falha("formato",415);
    const corpo=await lerCorpo(req);
    if(req.method==="DELETE") {
      const parsed=remocao.safeParse(corpo);
      if(!parsed.success)return falha("dados",400);
      const result=await db.prepare("DELETE FROM orcamentos WHERE dono=? AND pedido=?")
        .bind(dono,parsed.data.pedido).run();
      return result.meta.changes===1?responderJSON({ok:true}):falha("ausente",404);
    }

    const parsed=gravacao.safeParse(corpo);
    if(!parsed.success)return falha("dados",400);
    const {pedido,dados}=parsed.data;
    const conteudo=JSON.stringify(dados);
    const criado=new Date().toISOString();
    // Cada gravação explícita cria uma cópia. Uma repetição do mesmo pedido não duplica.
    const result=await db.prepare("INSERT INTO orcamentos (dono,pedido,criado,dados) VALUES (?,?,?,?) ON CONFLICT(dono,pedido) DO NOTHING")
      .bind(dono,pedido,criado,conteudo).run();
    if(result.meta.changes===1)return responderJSON({ok:true,pedido},201);
    const salvo=await db.prepare("SELECT dados FROM orcamentos WHERE dono=? AND pedido=?")
      .bind(dono,pedido).first<{dados:string}>();
    return salvo?.dados===conteudo?responderJSON({ok:true,pedido}):falha("conflito",409);
  } catch {
    // Nenhuma informação de cliente, custo ou sessão vai para logs ou erros públicos.
    return falha("indisponivel",503);
  }
}
