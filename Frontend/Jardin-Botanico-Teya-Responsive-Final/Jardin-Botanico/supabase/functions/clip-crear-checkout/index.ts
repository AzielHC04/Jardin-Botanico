/** Crea Checkout Redireccionado Clip v2 para una reserva autenticada.
 * Nunca acepta importe, moneda ni identidad del comprador desde el navegador.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.118.0';
const siteOrigin = (Deno.env.get('SITE_ORIGIN') || '').replace(/\/$/, '');
function headers(req: Request) {
  const origin = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': siteOrigin && origin === siteOrigin ? origin : siteOrigin,
    'Access-Control-Allow-Headers': 'authorization,apikey,content-type,x-client-info',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Vary': 'Origin', 'Content-Type': 'application/json', 'Cache-Control': 'no-store',
  };
}
function json(req: Request, value: unknown, code = 200) { return new Response(JSON.stringify(value), {status:code, headers:headers(req)}); }
function clipAuth(): string | null {
  const key = Deno.env.get('CLIP_API_KEY'); const secret = Deno.env.get('CLIP_API_SECRET');
  if (!key || !secret) return null;
  return 'Basic ' + btoa(`${key}:${secret}`);
}
function safeClipUrl(raw: string): boolean {
  try {const url = new URL(raw); return url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && (url.hostname === 'payclip.com' || url.hostname.endsWith('.payclip.com'));}
  catch {return false;}
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, {headers:headers(req)});
  if (req.method !== 'POST') return json(req,{error:'Método no permitido'},405);
  if (Deno.env.get('CLIP_HABILITADO') !== 'true') return json(req,{error:'Los pagos con Clip aún no están habilitados.'},503);
  const auth = clipAuth(); if (!auth) return json(req,{error:'Credenciales de Clip pendientes de configurar.'},503);
  const bearer = req.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+$/i.test(bearer)) return json(req,{error:'Inicia sesión para pagar.'},401);
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const {data:{user},error:userError} = await sb.auth.getUser(bearer.replace(/^Bearer\s+/i,''));
    if (userError || !user) return json(req,{error:'Sesión no válida.'},401);
    const {token_consulta} = await req.json();
    if (typeof token_consulta !== 'string' || !/^[a-f0-9]{64}$/i.test(token_consulta)) return json(req,{error:'Referencia de reserva inválida.'},400);
    const {data:r,error} = await sb.from('reservas').select('id,folio,evento_id,usuario_id,estado,estado_pago,monto_total,moneda,expira_en').eq('token_consulta',token_consulta).maybeSingle();
    if (error || !r || r.usuario_id !== user.id) return json(req,{error:'Reserva no encontrada para esta cuenta.'},404);
    if (r.estado === 'cancelada' || r.estado_pago !== 'pendiente' || !r.expira_en || new Date(r.expira_en).getTime() <= Date.now()) return json(req,{error:'La reserva ya no admite pagos.'},409);
    if (!Number.isFinite(Number(r.monto_total)) || Number(r.monto_total) < 1 || r.moneda !== 'MXN') return json(req,{error:'Importe no apto para checkout.'},400);
    const {data:existing,error:exError} = await sb.from('pagos_clip').select('checkout_url,estado').eq('reserva_id',r.id).in('estado',['creado','pendiente']).order('created_at',{ascending:false}).limit(1).maybeSingle();
    if (exError) return json(req,{error:'No se pudo consultar el estado de cobro.'},500);
    if (existing?.checkout_url && safeClipUrl(existing.checkout_url)) return json(req,{url:existing.checkout_url});
    const base = Deno.env.get('PUBLIC_SITE_URL');
    if (!base || !base.startsWith('https://')) return json(req,{error:'Falta PUBLIC_SITE_URL HTTPS.'},503);
    const site = new URL(base);
    if (siteOrigin && site.origin !== siteOrigin) return json(req,{error:'Origen del sitio no coincide.'},503);
    const result = new URL('/pago/resultado',site);
    result.searchParams.set('folio',r.folio);
    const callback = `${Deno.env.get('SUPABASE_URL')}/functions/v1/clip-webhook`;
    const {data:evento} = await sb.from('eventos').select('titulo').eq('id',r.evento_id).maybeSingle();
    const response = await fetch('https://api.payclip.com/v2/checkout',{
      method:'POST',headers:{Authorization:auth,'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({amount:Number(r.monto_total),currency:'MXN',purchase_description:`${evento?.titulo || 'Reserva Teya'} - ${r.folio}`.slice(0,250),
        redirection_url:{success:result.toString(),error:result.toString(),default:result.toString()},webhook_url:callback}),
    });
    if (!response.ok) {console.error('Clip checkout status',response.status);return json(req,{error:'Clip no pudo crear el enlace de pago. Revisa credenciales y estado de la cuenta.'},502);}
    const checkout = await response.json();
    if (typeof checkout.payment_request_id !== 'string' || typeof checkout.payment_request_url !== 'string' || !safeClipUrl(checkout.payment_request_url)) return json(req,{error:'Clip devolvió un enlace no válido.'},502);
    const {error:dbError} = await sb.from('pagos_clip').insert({reserva_id:r.id,solicitud_id:checkout.payment_request_id,monto:r.monto_total,moneda:'MXN',checkout_url:checkout.payment_request_url,estado:'pendiente'});
    if (dbError) {
      // Un intento concurrente puede haber creado un checkout primero; nunca devolvemos el enlace no persistido.
      console.error('Error persistiendo checkout',dbError.code);
      const {data:concurrent} = await sb.from('pagos_clip').select('checkout_url').eq('reserva_id',r.id).in('estado',['creado','pendiente']).limit(1).maybeSingle();
      if (concurrent?.checkout_url && safeClipUrl(concurrent.checkout_url)) return json(req,{url:concurrent.checkout_url});
      return json(req,{error:'No se pudo vincular el pago con la reserva.'},500);
    }
    return json(req,{url:checkout.payment_request_url});
  } catch (e) {console.error('No se pudo crear checkout',String(e));return json(req,{error:'No se pudo iniciar el pago.'},500);}
});
