import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { orderInput, orderCredentials } from "./order-rules";
import type { Category, Product } from "@/data/catalog";
import type { Json } from "@/integrations/supabase/types";

export const getCatalog = createServerFn({method: "GET"}).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error("Catálogo no disponible");
  const client = createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers); if(h.get('Authorization')===`Bearer ${key}` && key.startsWith('sb_')) h.delete('Authorization'); h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
  const [cats, products] = await Promise.all([client.from('categories').select('*').order('position'),client.from('products').select('*').order('position')]);
  if (cats.error || products.error) throw new Error("No se pudo cargar el catálogo");
  const mapped = (products.data ?? []).map(row => ({...row.details,id:row.id,name:row.name,desc:row.description,price:row.price,active:row.active,...(row.image ? {img:row.image}:{}),categoryId:row.category_id})) as (Product & {categoryId:string})[];
  return {categories:(cats.data ?? []).filter(c=>c.id!=='adicionales').map(c=>({...c,products:mapped.filter(p=>p.categoryId===c.id)})) as Category[],extras:mapped.filter(p=>p.categoryId==='adicionales')};
});

async function hashToken(token:string) {
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}

export const saveOrder = createServerFn({method:'POST'}).inputValidator(orderInput).handler(async ({data})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:rows,error}=await supabaseAdmin.from('products').select('*').eq('active',true).eq('deleted',false);
  if(error || !rows) throw new Error('No se pudo verificar el pedido');
  const items=data.items.map(item=>{
    const p=rows.find(r=>r.id===item.productId);
    if(!p) throw new Error('Un producto ya no está disponible');
    const details=p.details as {variants?:{label:string;price:number}[];ingredients?:string[]};
    const variant=item.variantLabel ? details.variants?.find(v=>v.label===item.variantLabel):undefined;
    if(item.variantLabel && !variant) throw new Error('Variante no disponible');
    if((item.removed??[]).some(r=>!details.ingredients?.includes(r))) throw new Error('Ingrediente inválido');
    const toppings=(item.toppings??[]).map(t=>{const extra=rows.find(r=>r.id===t.id && r.category_id==='adicionales');if(!extra) throw new Error('Adicional no disponible');return {id:extra.id,name:extra.name,price:extra.price,qty:t.qty};});
    const basePrice=variant?.price??p.price;
    return {...item,name:p.name,basePrice,unitPrice:basePrice+toppings.reduce((s,t)=>s+t.price*t.qty,0),toppings};
  });
  const subtotal=items.reduce((s,i)=>s+i.unitPrice*i.qty,0);
  const {data:id,error:saveError}=await supabaseAdmin.rpc('save_guest_order',{payload:{request_id:data.requestId,token_hash:await hashToken(data.token),customer_name:data.name,phone:data.phone,delivery:data.delivery,address:data.address,neighborhood:data.neighborhood,payment:data.payment,subtotal},items:items as Json});
  if(saveError) throw new Error('No se pudo registrar el pedido. Intenta nuevamente.');
  const {data:saved}=await supabaseAdmin.from('orders').select('order_number').eq('id',id).single();
  return {id,orderNumber:saved?.order_number??null,items,subtotal};
});

export const getOrder = createServerFn({method:'POST'}).inputValidator(orderCredentials).handler(async ({data})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:order,error}=await supabaseAdmin.from('orders').select('id,order_number,status,subtotal,created_at').eq('id',data.id).eq('token_hash',await hashToken(data.token)).maybeSingle();
  if(error || !order) throw new Error('Pedido no encontrado');
  const {data:request}=await supabaseAdmin.from('cancellation_requests').select('status,reason').eq('order_id',order.id).maybeSingle();
  return {...order,request};
});
export const cancelOrder = createServerFn({method:'POST'}).inputValidator(orderCredentials.extend({reason:z.string().trim().min(3).max(500)})).handler(async({data})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.rpc('request_cancellation',{oid:data.id,secret_hash:await hashToken(data.token),why:data.reason});
  if(error) throw new Error('Solo se puede solicitar la cancelación de un pedido pendiente.');
  return {ok:true};
});

export const getAdminData=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(!allowed) throw new Error('Tu cuenta aún no tiene autorización de administrador.');
  const [products,categories,orders,items,requests]=await Promise.all([context.supabase.from('products').select('*').eq('deleted',false).order('position'),context.supabase.from('categories').select('*').order('position'),context.supabase.from('orders').select('id,order_number,customer_name,phone,delivery,address,neighborhood,payment,subtotal,status,created_at').order('created_at',{ascending:false}),context.supabase.from('order_items').select('*'),context.supabase.from('cancellation_requests').select('*')]);
  if([products,categories,orders,items,requests].some(r=>r.error)) throw new Error('No se pudo cargar la administración');
  return {products:products.data??[],categories:categories.data??[],orders:orders.data??[],items:items.data??[],requests:requests.data??[]};
});