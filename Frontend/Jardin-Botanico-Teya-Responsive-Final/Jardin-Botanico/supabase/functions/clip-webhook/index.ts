/** El webhook nunca confirma por su cuerpo: consulta el estado real a Clip. */
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.118.0';
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async(req)=>{
  if(req.method!=='POST')return reply({error:'Método no permitido'},405);
  if(Deno.env.get('CLIP_HABILITADO')!=='true')return reply({error:'Pasarela deshabilitada'},503);
  const key=Deno.env.get('CLIP_API_KEY'),secret=Deno.env.get('CLIP_API_SECRET');
  if(!key||!secret)return reply({error:'Credenciales no configuradas'},503);
  try{
    const body=await req.json();
    // Clip publica dos esquemas: en el webhook detallado `id` identifica LA NOTIFICACIÓN,
    // mientras que `payment_request_id` identifica EL COBRO. En el esquema compacto
    // el identificador del cobro viene en `id`. Priorizar siempre el campo específico.
    const id = body?.payment_request_id ?? body?.id;
    if(typeof id!=='string'||!/^[a-zA-Z0-9-]{16,100}$/.test(id))return reply({error:'Referencia inválida'},400);
    const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const {data:p,error:lookupError}=await sb.from('pagos_clip').select('solicitud_id,monto,moneda').eq('solicitud_id',id).maybeSingle();
    if(lookupError)return reply({error:'No se pudo consultar el pago'},500);
    if(!p)return reply({recibido:true}); // Entregas que aún no se correlacionan: no autorizan ninguna reserva.
    const remote=await fetch(`https://api.payclip.com/v2/checkout/${encodeURIComponent(id)}`,{
      headers:{Authorization:'Basic '+btoa(`${key}:${secret}`),Accept:'application/json'}});
    if(!remote.ok)return reply({error:'No se pudo verificar el pago con Clip'},502);
    const payment=await remote.json();
    if(payment.payment_request_id!==id || Number(payment.amount)!==Number(p.monto) || payment.currency!==p.moneda)return reply({error:'Datos de Clip distintos a la reserva'},409);
    if(payment.status!=='CHECKOUT_COMPLETED'||!payment.receipt_no)return reply({recibido:true,confirmado:false,estado:payment.status});
    const {data,error}=await sb.rpc('confirmar_pago_clip',{p_solicitud_id:id,p_monto:Number(payment.amount),p_moneda:payment.currency});
    if(error){console.error('Confirmar Clip',error.code);return reply({error:'No se pudo confirmar la reserva'},500);}
    return reply({recibido:true,...data});
  }catch(e){console.error('Notificación Clip',String(e));return reply({error:'No se pudo procesar la notificación'},500);}
});
