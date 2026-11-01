import { useEffect,useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { getOrder,cancelOrder } from '@/lib/commerce.functions';
import { canCancel } from '@/lib/order-rules';
import { Button } from '@/components/ui/button';
export type SavedOrder={id:string;token:string};
export function OrderStatus(){
 const [saved,setSaved]=useState<SavedOrder|null>(null);const [reason,setReason]=useState('');const [open,setOpen]=useState(false);const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const read=useServerFn(getOrder);const cancel=useServerFn(cancelOrder);
 useEffect(()=>{function load(){try{const value=localStorage.getItem('armonica-last-order');if(value)setSaved(JSON.parse(value));}catch{/* no saved order */}}load();window.addEventListener('armonica-order',load);return()=>window.removeEventListener('armonica-order',load);},[]);
 const query=useQuery({queryKey:['order-status',saved?.id],queryFn:()=>saved?read({data:saved}):Promise.resolve(null),enabled:!!saved,refetchInterval:15000});
 if(!saved)return null;
 return <section className="border-y border-border bg-background px-6 py-6 text-foreground"><div className="mx-auto max-w-5xl"><h3 className="font-bold">Pedido {saved.id.slice(0,8)}</h3><p>Estado: {query.data?.status??'Consultando…'}</p>{query.error&&<p role="alert">No se pudo consultar el pedido.</p>}{query.data?.request&&<p>Solicitud de cancelación: {query.data.request.status}</p>}{query.data&&canCancel(query.data.status)&&!query.data.request&&<Button variant="outline" className="mt-3" onClick={()=>setOpen(true)}>Solicitar cancelación</Button>}{open&&<form className="mt-4 flex max-w-lg flex-col gap-3" onSubmit={async e=>{e.preventDefault();if(!window.confirm('¿Enviar esta solicitud de cancelación para revisión?'))return;setBusy(true);try{await cancel({data:{...saved,reason}});setOpen(false);await query.refetch();setNotice('Solicitud enviada para revisión.');}catch{setNotice('No se pudo enviar: el pedido debe estar pendiente.');}finally{setBusy(false);}}}><label className="field">Motivo<textarea required minLength={3} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label><Button type="submit" disabled={busy}>Enviar solicitud</Button><Button type="button" variant="ghost" onClick={()=>setOpen(false)}>Volver</Button></form>}{notice&&<p role="status">{notice}</p>}</div></section>;
}