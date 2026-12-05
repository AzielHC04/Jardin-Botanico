import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export type EstadoSolicitud = 'pendiente' | 'aprobada' | 'rechazada';
export interface SolicitudEscolar {
  id: string; folio: string; usuario_id: string; institucion: string; responsable: string | null;
  email: string; telefono: string | null; nivel_educativo: string | null; visitantes: number | null;
  fecha_preferida: string | null; paquete: string; mensaje: string | null;
  documento_path: string | null; estado: EstadoSolicitud; nota_admin: string | null;
  created_at: string; updated_at: string;
}
export interface NuevaSolicitud {
  institucion: string; email: string; fecha_preferida: string | null; paquete: string;
}
const BUCKET = 'solicitudes-escolares';

@Injectable({providedIn:'root'})
export class SolicitudesEscolaresService {
  constructor(private readonly sb: SupabaseService) {}

  async enviar(nueva: NuevaSolicitud, archivo: File | null): Promise<string> {
    const cliente = this.sb.client;
    const {data:{user},error:sesionError} = await cliente.auth.getUser();
    if (sesionError || !user) throw new Error('Inicia sesión para enviar tu solicitud.');
    if (!archivo) throw new Error('Debes adjuntar el formato de requerimientos completado y firmado.');
    if (!['visita-botanica','experiencia-educativa'].includes(nueva.paquete)) throw new Error('Selecciona uno de los paquetes disponibles.');
    const id = crypto.randomUUID();
    let ruta: string | null = null;
    {
      const extension = archivo.name.toLowerCase().split('.').pop();
      const tipos: Record<string,string> = {pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
      if (!extension || !tipos[extension] || archivo.type !== tipos[extension] || archivo.size > 5 * 1024 * 1024 || !archivo.size) {
        throw new Error('Adjunta un PDF o DOCX válido de hasta 5 MB.');
      }
      // La validación real del tipo y seguridad del archivo corresponde al servidor y al bucket.
      ruta = `${user.id}/${id}/solicitud.${extension}`;
      const {error} = await cliente.storage.from(BUCKET).upload(ruta,archivo,{contentType:tipos[extension],upsert:false});
      if (error) {
        console.error('[Solicitudes escolares] Error de Storage:', error);
        const detalle = (error.message || '').toLowerCase();
        if (detalle.includes('bucket') && (detalle.includes('not found') || detalle.includes('does not exist'))) {
          throw new Error('El almacenamiento de documentos escolares no está configurado. Contacta a la administración.');
        }
        if (detalle.includes('row-level security') || detalle.includes('permission') || detalle.includes('unauthorized') || String((error as {statusCode?:string}).statusCode)==='403') {
          throw new Error('No hay autorización para guardar el documento. Comprueba que tu sesión esté activa y contacta a la administración.');
        }
        if (detalle.includes('mime') || detalle.includes('type') || detalle.includes('size') || detalle.includes('exceeded')) {
          throw new Error('El almacenamiento rechazó el archivo. Comprueba que sea PDF o DOCX y que no supere 5 MB.');
        }
        throw new Error('No se pudo adjuntar el documento. Contacta a la administración si el problema continúa.');
      }
    }
    const {data,error} = await cliente.from('solicitudes_escolares').insert({
      id,usuario_id:user.id,...nueva,documento_path:ruta
    }).select('folio').single();
    if (error) {
      console.error('[Solicitudes escolares] Error de registro:', error);
      if (ruta) await cliente.storage.from(BUCKET).remove([ruta]);
      throw new Error('No se pudo registrar la solicitud. Revisa tus datos o inténtalo nuevamente.');
    }
    return String(data.folio);
  }

  async listar(): Promise<SolicitudEscolar[]> {
    const {data,error} = await this.sb.client.from('solicitudes_escolares').select('*').order('created_at',{ascending:false});
    if (error) throw error;
    return (data??[]) as SolicitudEscolar[];
  }
  async actualizarEstado(id:string, estado: EstadoSolicitud, nota_admin:string): Promise<void> {
    const {error} = await this.sb.client.from('solicitudes_escolares').update({estado,nota_admin:nota_admin.trim() || null}).eq('id',id);
    if (error) throw error;
  }
  async descargarDocumento(ruta:string): Promise<{archivo:Blob;nombre:string}> {
    // Storage aplica su política RLS también durante la descarga. Nunca usar URL pública.
    const {data,error} = await this.sb.client.storage.from(BUCKET).download(ruta);
    if(error || !data) throw new Error('No se pudo descargar el documento privado.');
    const extension = ruta.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx';
    return {archivo:data,nombre:`formato-escolar-recibido.${extension}`};
  }
}
