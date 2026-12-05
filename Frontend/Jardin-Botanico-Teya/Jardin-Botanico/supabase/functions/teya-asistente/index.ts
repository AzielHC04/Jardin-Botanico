// Base para Perplexity. Requiere habilitación explícita, clave y endpoint verificables.
// Por seguridad sólo permite usuarios autenticados; añadir rate limiting antes de abrir al público.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.118.0';
function response(data:unknown,status=200,origin=''){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'}});}
Deno.serve(async(req)=>{
 const origin=Deno.env.get('SITE_ORIGIN')||'';
 if(req.method==='OPTIONS')return response({},200,origin);
 if(req.method!=='POST')return response({error:'Método no permitido'},405,origin);
 if(Deno.env.get('ASISTENTE_HABILITADO')!=='true')return response({error:'Asistente no habilitado'},503,origin);
 const key=Deno.env.get('PERPLEXITY_API_KEY'),endpoint=Deno.env.get('PERPLEXITY_API_URL'),model=Deno.env.get('PERPLEXITY_MODEL');
 if(!key||!endpoint||!model)return response({error:'Asistente sin configuración de proveedor'},503,origin);
 // La API Agent puede tener otro contrato; este adaptador usa formato chat compatible.
 if(!endpoint.startsWith('https://api.perplexity.ai/'))return response({error:'Endpoint Perplexity no permitido'},503,origin);
 const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:req.headers.get('Authorization')||''}}});
 const {data:{user},error:authError}=await sb.auth.getUser();
 if(authError||!user)return response({error:'Inicia sesión para utilizar el asistente'},401,origin);
 try{
  const data=await req.json();const pregunta=String(data.pregunta||'').trim();
  if(pregunta.length<3||pregunta.length>600)return response({error:'Pregunta fuera de longitud permitida'},400,origin);
  const {data:config}=await sb.from('configuracion_sitio').select('nombre,descripcion,direccion,horarios_atencion,telefono,email').eq('id',1).maybeSingle();
  const {data:eventos}=await sb.from('eventos').select('titulo,descripcion,fecha_inicio').eq('activo',true).gte('fecha_inicio',new Date().toISOString()).limit(12);
  const contexto=JSON.stringify({institucion:config,eventos:eventos||[]}).slice(0,9000);
  const text=`Eres el asistente informativo del Jardín Botánico de Teya. Usa SOLO el contexto oficial aportado. No inventes precios, cupos, disponibilidad ni confirmes reservas o pagos. Si falta información, remite a Contacto. Nunca solicites datos bancarios o contraseñas. Contexto: ${contexto}`;
  const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
   body:JSON.stringify({model,messages:[{role:'system',content:text},{role:'user',content:pregunta}],max_tokens:350})});
  if(!result.ok)return response({error:'El proveedor de IA no está disponible.'},502,origin);
  const raw=await result.json();const respuesta=raw?.choices?.[0]?.message?.content;
  if(typeof respuesta!=='string')return response({error:'Contrato de API no compatible; revisa la configuración.'},502,origin);
  return response({respuesta:respuesta.slice(0,4000)},200,origin);
 }catch(e){console.error('Asistente error',String(e));return response({error:'Error al procesar pregunta'},500,origin);}
});
