import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getAdminData } from '@/lib/commerce.functions';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { formatOrderNumber } from '@/lib/order-rules';
import { AdminProductEditorDialog } from '@/components/AdminProductEditorDialog';
import { AdminProductsPanel } from '@/components/AdminProductsPanel';
import { AdminOrdersPanel } from '@/components/AdminOrdersPanel';
import { AdminStatisticsPanel } from '@/components/AdminStatisticsPanel';
import type { Tables } from '@/integrations/supabase/types';
export const Route=createFileRoute('/_authenticated/admin')({head:()=>({meta:[{title:'Administración — Armónica Burguer'},{name:'description',content:'Productos, pedidos y cancelaciones de Armónica Burguer.'},{property:'og:title',content:'Administración — Armónica Burguer'},{property:'og:description',content:'Gestión privada del negocio.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Admin});
function Admin(){
 const fetchData=useServerFn(getAdminData);const queryClient=useQueryClient();const navigate=useNavigate();const query=useQuery({queryKey:['admin'],queryFn:()=>fetchData(),refetchInterval:20000});const [tab,setTab]=useState('pedidos');const [editing,setEditing]=useState<Partial<Tables<'products'>>|null>(null);const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const [search,setSearch]=useState('');const [sort,setSort]=useState<'recientes'|'az'|'za'>('recientes');const [uploading,setUploading]=useState(false);
 async function upload(file?:File){if(!file||!editing)return;setNotice('');if(file.size>10*1024*1024){setNotice('La foto supera 10 MB.');return;}setUploading(true);const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';const name=`${crypto.randomUUID()}.${ext}`;const {error}=await supabase.storage.from('productos').upload(name,file,{contentType:file.type});setUploading(false);if(error){setNotice('No se pudo subir la foto.');return;}setEditing(current=>current?{...current,image:`/api/public/fotos/${name}`}:current);}
 async function mutate(action:()=>PromiseLike<{error:unknown}>){setBusy(true);try{const result=await action();if(result.error)throw result.error;setEditing(null);await queryClient.invalidateQueries();setNotice('Cambios guardados');}catch{setNotice('No se pudo guardar el cambio. Revisa el estado y tus permisos.');}finally{setBusy(false);}}
 const data=query.data;
 const q=search.trim().toLowerCase();
 const orders=(data?.orders??[]).filter(o=>!q||[o.order_number!=null?formatOrderNumber(o.order_number):'',o.customer_name,o.phone].some(v=>String(v??'').toLowerCase().includes(q)));
 const products=[...(data?.products??[])].sort((a,b)=>sort==='az'?a.name.localeCompare(b.name,'es'):sort==='za'?b.name.localeCompare(a.name,'es'):String(b.created_at).localeCompare(String(a.created_at)));
 return <main className="armonica-surface mx-auto max-w-6xl px-5 py-10 text-foreground"><header className="flex flex-wrap items-center justify-between gap-4"><Link to="/">← Armónica Burguer</Link><Button variant="outline" onClick={async()=>{await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}}>Cerrar sesión</Button></header><h1 className="my-8 text-3xl font-bold">Hola, Mateo 👋</h1>{query.isPending&&<p>Cargando…</p>}{query.error&&<p role="alert">{query.error.message}</p>}{notice&&!editing&&<p role="status" className="my-4">{notice}</p>}
 {data&&<><nav className="mb-8 flex flex-wrap gap-3"><Button variant={tab==='pedidos'?'default':'outline'} onClick={()=>setTab('pedidos')}>Pedidos ({data.orders.length})</Button><Button variant={tab==='productos'?'default':'outline'} onClick={()=>setTab('productos')}>Productos</Button><Button variant={tab==='estadisticas'?'default':'outline'} onClick={()=>setTab('estadisticas')}>Estadísticas</Button></nav>
 {tab==='productos'?<><AdminProductsPanel
  products={products}
  categories={data.categories}
  busy={busy}
  sort={sort}
  onSortChange={setSort}
  onCreate={() => { setNotice(''); setEditing({ name: '', description: '', price: 0, category_id: data.categories[0]?.id ?? '', active: true }); }}
  onEdit={(product) => { setNotice(''); setEditing(product); }}
  onToggle={(product) => void mutate(() => supabase.from('products').update({ active: !product.active }).eq('id', product.id))}
  onDelete={(product) => { if (window.confirm(`¿Eliminar ${product.name}?`)) void mutate(() => supabase.from('products').update({ deleted: true }).eq('id', product.id)); }}
/>
{editing && <AdminProductEditorDialog
  product={editing}
  categories={data.categories}
  busy={busy}
  uploading={uploading}
  notice={notice}
  onChange={setEditing}
  onPhotoSelect={(file) => void upload(file)}
  onSave={() => {
    if (!editing) return;
    const id = editing.id ?? crypto.randomUUID();
    void mutate(() => supabase.from('products').upsert({ ...editing, id, name: editing.name ?? '', price: editing.price ?? 0, category_id: editing.category_id ?? '' }));
  }}
  onClose={() => setEditing(null)}
/>}
 </>:tab==='estadisticas'?<AdminStatisticsPanel orders={data.orders} items={data.items}/>:
 <AdminOrdersPanel
  orders={orders}
  allOrders={data.orders}
  items={data.items}
  requests={data.requests}
  search={search}
  onSearchChange={setSearch}
  busy={busy}
  onStatusChange={(orderId, status) => void mutate(() => supabase.from('orders').update({ status }).eq('id', orderId))}
  onReviewCancellation={(requestId, accept) => void mutate(() => supabase.rpc('review_cancellation', { rid: requestId, accept }))}
/>}</>}
 </main>;
}