/** Verificación autenticada de pago tras regresar de Clip (nunca confía en la redirección). */
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.118.0';
const origin=(Deno.env.get('SITE_ORIGIN')||'').replace(/\/$/,'');
function hdr(){return {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};}
function send(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:hdr()});}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:hdr()});
 if(req.method!=='POST')return send({error:'Método no permitido'},405);
 if(Deno.env.get('CLIP_HABILITADO')!=='true')return send({error:'Pasarela no habilitada'},503);
 const key=Deno.env.get('CLIP_API_KEY'),secret=Deno.env.get('CLIP_API_SECRET');
 if(!key||!secret)return send({error:'Faltan credenciales de Clip'},503);
 const bearer=req.headers.get('authorization')||'';
 if(!/^Bearer\s+\S+$/i.test(bearer))return send({error:'Inicia sesión para consultar tu pago'},401);
 try{
  const {folio}=await req.json();
  if(typeof folio!=='string'||!/^TEYA-[A-Z0-9]{12}$/.test(folio))return send({error:'Folio inválido'},400);
  const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const {data:{user}}=await sb.auth.getUser(bearer.replace(/^Bearer\s+/i,''));
  if(!user)return send({error:'Sesión no válida'},401);
  const {data:r}=await sb.from('reservas').select('id,usuario_id,estado,estado_pago').eq('folio',folio).maybeSingle();
  if(!r||r.usuario_id!==user.id)return send({error:'Reserva no encontrada'},404);
  if(r.estado_pago==='pagado')return send({estado_pago:'pagado',confirmado:true});
  const {data:p}=await sb.from('pagos_clip').select('solicitud_id,monto,moneda').eq('reserva_id',r.id).order('created_at',{ascending:false}).limit(1).maybeSingle();
  if(!p?.solicitud_id)return send({estado_pago:r.estado_pago,confirmado:false,mensaje:'Aún no se ha creado el enlace de pago.'});
  const remote=await fetch(`https://api.payclip.com/v2/checkout/${encodeURIComponent(p.solicitud_id)}`,{headers:{Authorization:'Basic '+btoa(`${key}:${secret}`),Accept:'application/json'}});
  if(!remote.ok)return send({error:'No se pudo consultar Clip. Intenta de nuevo.'},502);
  const data=await remote.json();
  if(data.payment_request_id!==p.solicitud_id || Number(data.amount)!==Number(p.monto) || data.currency!==p.moneda)return send({error:'La respuesta de Clip no coincide con la reserva.'},409);
  if(data.status!=='CHECKOUT_COMPLETED'||!data.receipt_no)return send({estado_pago:r.estado_pago,confirmado:false,clip_estado:data.status});
  const {data:confirmed,error}=await sb.rpc('confirmar_pago_clip',{p_solicitud_id:p.solicitud_id,p_monto:Number(data.amount),p_moneda:data.currency});
  if(error)return send({error:'El pago requiere revisión administrativa.'},500);
  return send({estado_pago:'pagado',confirmado:confirmed?.confirmado===true,mensaje:confirmed?.motivo||null});
 }catch(e){console.error('Consulta Clip',String(e));return send({error:'No fue posible verificar el pago.'},500);}
});
