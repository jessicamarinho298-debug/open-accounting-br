import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { responder } from "../../../lib/orcamentos.mts";

export const dynamic = "force-dynamic";

async function tratar(req:Request){
  const usuario=await getChatGPTUser();
  return responder(req,usuario,env.DB);
}
export const GET=tratar;
export const POST=tratar;
export const DELETE=tratar;
