import html from "./orcamento.html?raw";
import { chatGPTSignInPath, chatGPTSignOutPath } from "./chatgpt-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const entrada=chatGPTSignInPath("/#orcamentos");
  const saida=chatGPTSignOutPath("/");
  const pagina=html.replaceAll("__ENTRAR__",entrada).replaceAll("__SAIR__",saida);
  return new Response(pagina,{headers:{
    "Content-Type":"text/html; charset=utf-8",
    "Cache-Control":"private, no-store",
    "Referrer-Policy":"same-origin",
    "X-Content-Type-Options":"nosniff",
  }});
}
