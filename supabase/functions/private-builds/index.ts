// Private owner capability. The bearer key stays in the URL fragment/client; only its hash is stored.
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"apikey, content-type, authorization, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const json=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{...headers,"Content-Type":"application/json"}});
const origin=Deno.env.get("SUPABASE_URL")!;
const admin=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
async function rest(path:string, options:RequestInit={}){
  const res=await fetch(origin+"/rest/v1/"+path,{...options,headers:{apikey:admin,Authorization:"Bearer "+admin,"Content-Type":"application/json",...options.headers}});
  if(!res.ok)throw new Error("Database operation failed");
  const body=await res.text();return body?JSON.parse(body):null;
}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  try{
    const body=await req.text();
    if(body.length>32768)return json({error:"Request too large"},413);
    let input;try{input=JSON.parse(body)}catch{return json({error:"Invalid request"},400)}
    if(typeof input?.key!=="string"||!(/^[0-9a-f]{64}$/).test(input.key))return json({error:"Invalid private link"},401);
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(input.key))),v=>v.toString(16).padStart(2,"0")).join("");
    const keys=await rest("builder_access?select=user_id&token_hash=eq."+digest+"&limit=1");
    if(!Array.isArray(keys)||keys.length!==1)return json({error:"Private link is invalid or revoked"},401);
    const owner=keys[0].user_id;
    if(input.action==="theme-history"){
      const before=input.before;
      if(before!=null&&(!Number.isSafeInteger(before)||before<1))return json({error:"Invalid revision cursor"},400);
      const rows=await rest("site_theme_revisions?select=revision,colors,saved_at&order=revision.desc&limit=100"+(before==null?"":"&revision=lt."+before));
      return json(rows);
    }
    if(input.action==="save-theme"){
      const colors=input.colors;
      const allowed=new Set(["page","header","banner","toolbar","panel","preview","stage","appearance","appearanceAccent","build","buildAccent","assembly","assemblyAccent","cards","insights","notes","notesAccent","estimate","estimateAccent","estimateHero","power","powerAccent","powerHero","dialog","chart","callout","controls","activeControl","border","text","muted","accent","price","primary","primaryText"]);
      if(!colors||typeof colors!=="object"||Array.isArray(colors)||Object.entries(colors).some(([key,value])=>!allowed.has(key)||typeof value!=="string"||!/^#[0-9a-f]{6}$/i.test(value)))return json({error:"Invalid theme colors"},400);
      await rest("site_theme?singleton=eq.true",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({colors,updated_at:new Date().toISOString()})});
      return json({ok:true});
    }
    if(input.action==="list")return json(await rest("saved_builds?select=id,build&user_id=eq."+owner+"&order=id"));
    if(input.action!=="save")return json({error:"Unknown action"},400);
    const b=input.build;
    if(!b||typeof b!=="object"||Array.isArray(b)||b.version!==1||typeof b.name!=="string"||!b.name.trim()||b.name.length>100||new TextEncoder().encode(JSON.stringify(b)).length>23000)return json({error:"Invalid build"},400);
    if(input.id!=null&&(typeof input.id!=="string"||!uuid.test(input.id)))return json({error:"Invalid build ID"},400);
    const path=input.id?"saved_builds?user_id=eq."+owner+"&id=eq."+input.id:"saved_builds";
    const rows=await rest(path,{method:input.id?"PATCH":"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(input.id?{build:b}:{build:b,user_id:owner})});
    if(!rows?.length)return json({error:"Build not found"},404);
    return json({id:rows[0].id});
  }catch{return json({error:"Unable to access private builds"},500)}
});
