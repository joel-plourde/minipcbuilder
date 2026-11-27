import {projectUrl,publishableKey} from './config.mjs';
import {preset,validate} from './model.mjs';
export const configured=Boolean(projectUrl && publishableKey);
let token='';
let expires=0;
export function signedIn(){return token && Date.now()<expires;}
async function call(path,options={},privateCall=false){
  if (!configured) throw Error('Connect Supabase in the self-hosting guide to enable this feature.');
  if(privateCall && !signedIn()) throw Error('Your session expired. Sign in again.');
  const headers={apikey:publishableKey,'Content-Type':'application/json',...options.headers};
  if(privateCall) headers.Authorization='Bearer '+token;
  const response=await fetch(projectUrl+path,{...options,headers});
  if(!response.ok) throw Error('Request failed ('+response.status+'). Check your connection or account access.');
  const body=await response.text();
  return body?JSON.parse(body):null;
}
export async function signIn(email,password){
  const session=await call('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
  token=session.access_token;
  expires=Date.now()+session.expires_in*1000;
  try{
    const owners=await call('/rest/v1/builder_owner?select=user_id',{},true);
    if(!owners.length) throw Error('This account does not have owner access.');
  } catch(error){await signOut();throw error;}
}
export async function signOut(){
  try{if(signedIn()) await call('/auth/v1/logout',{method:'POST'},true);}
  finally{token='';expires=0;}
}
export async function library(){
  const seeds=['5080','5090'].map((gpu,index)=>({id:'d5100000-0000-4000-8000-00000000000'+index,build:preset(gpu)}));
  await call('/rest/v1/saved_builds?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates'},body:JSON.stringify(seeds)},true);
  return call('/rest/v1/saved_builds?select=id,build&order=id',{},true);
}
export async function save(build,id){
  const path='/rest/v1/saved_builds'+(id?'?id=eq.'+encodeURIComponent(id):'');
  const rows=await call(path,{method:id?'PATCH':'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({build:validate(build)})},true);
  if(!rows?.length) throw Error('Build could not be saved.');
  return rows[0].id;
}
export async function observations(sku){
  if(!configured) return [];
  const start=new Date();start.setUTCFullYear(start.getUTCFullYear()-1);
  const query=new URLSearchParams({select:'retailer,stock,price_cents,observed_at,url',sku:'eq.'+sku,observed_at:'gte.'+start.toISOString(),order:'observed_at.desc'});
  const rows=[];
  query.set('order','observed_at.desc,retailer.asc');
  query.set('limit','500');
  for(let offset=0;;offset+=500){
    query.set('offset',String(offset));
    const page=await call('/rest/v1/offer_observations?'+query);
    rows.push(...page);
    if(page.length<500) return rows;
  }
}

