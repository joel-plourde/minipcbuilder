import {projectUrl,publishableKey} from './config.mjs';
import {preset,validate} from './model.mjs';
export const configured=Boolean(projectUrl && publishableKey);
let token='';
let expires=0;
let linkKey='';
export function hasLink(){return Boolean(linkKey);}
export function passwordSession(){return Boolean(token && Date.now()<expires);}
export function signedIn(){return hasLink()||passwordSession();}
export function clearLink(){linkKey='';}
async function capability(action,extra={},key=linkKey){
  const res=await fetch(projectUrl+'/functions/v1/private-builds',{method:'POST',headers:{apikey:publishableKey,'Content-Type':'application/json'},body:JSON.stringify({key,action,...extra}),cache:'no-store'});
  const body=await res.json();if(!res.ok)throw Error(body.error||'Private workspace unavailable.');return body;
}
export async function acceptLink(key){
  if(!/^[0-9a-f]{64}$/.test(key))throw Error('Invalid private workspace link.');
  clearLink();await capability('list',{},key);linkKey=key;
}
export async function createLink(){
  if(!passwordSession())throw Error('Sign in with the owner account to create a private link.');
  const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('');
  const owners=await call('/rest/v1/builder_owner?select=user_id',{},true);if(owners.length!==1)throw Error('Owner access required.');
  await call('/rest/v1/builder_access?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:owners[0].user_id,token_hash:hash})},true);
  return location.origin+location.pathname+'#access='+key;
}
async function call(path,options={},privateCall=false){
  if (!configured) throw Error('Connect Supabase in the self-hosting guide to enable this feature.');
  if(privateCall && !passwordSession()) throw Error('Your session expired. Sign in again.');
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
  try{if(passwordSession()) await call('/auth/v1/logout',{method:'POST'},true);}
  finally{token='';expires=0;clearLink();}
}
export async function library(){
  if(hasLink())return capability('list');
  const seeds=['5080','5090'].map((gpu,index)=>({id:'d5100000-0000-4000-8000-00000000000'+index,build:preset(gpu)}));
  await call('/rest/v1/saved_builds?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates'},body:JSON.stringify(seeds)},true);
  return call('/rest/v1/saved_builds?select=id,build&order=id',{},true);
}
export async function save(build,id){
  if(hasLink())return (await capability('save',{build:validate(build),id:id||null})).id;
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


export async function loadTheme(){if(!configured)return {};const rows=await call('/rest/v1/site_theme?select=colors&singleton=eq.true');return rows?.[0]?.colors||{};}
export async function saveTheme(colors){if(!hasLink())throw Error('Open the private admin link to edit the theme.');return capability('save-theme',{colors});}

export async function themeHistory(before=null){if(!hasLink())throw Error('Open the private admin link to view revisions.');return capability('theme-history',{before});}
