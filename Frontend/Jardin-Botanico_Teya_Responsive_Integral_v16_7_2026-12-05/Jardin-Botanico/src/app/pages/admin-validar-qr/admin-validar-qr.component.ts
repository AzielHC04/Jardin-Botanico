import {CommonModule} from '@angular/common';
import {Component,ElementRef,OnDestroy,ViewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {ReservasAvanzadasService} from '../../core/services/reservas-avanzadas.service';
@Component({selector:'app-admin-validar-qr',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./admin-validar-qr.component.html',styleUrl:'./admin-validar-qr.component.css'})
export class AdminValidarQrComponent implements OnDestroy{
 @ViewChild('videoCamara')videoCamara?:ElementRef<HTMLVideoElement>;
 codigo='';error='';ocupado=false;camaraActiva=false;
 respuesta:{valido:boolean;motivo?:string;folio?:string;nombre?:string;personas?:number;evento?:string}|null=null;
 private stream?:MediaStream;private intervalo?:ReturnType<typeof setInterval>;
 constructor(private rs:ReservasAvanzadasService){}
 async validar():Promise<void>{this.ocupado=true;this.error='';this.respuesta=null;
  try {const codigo=this.codigo.trim();if(!/^[a-f0-9]{48}$/i.test(codigo))throw new Error('Introduce un código QR válido de 48 caracteres.');
   this.respuesta=await this.rs.validar(codigo);if(this.respuesta.valido){this.codigo='';this.detenerCamara();}
  }catch(e){this.error=String(e);}finally{this.ocupado=false;}
 }
 async iniciarCamara():Promise<void>{this.error='';
   type Detector = {detect(element:HTMLVideoElement):Promise<Array<{rawValue:string}>>};
   const BarcodeReader=(window as Window & {BarcodeDetector?:new(options:{formats:string[]})=>Detector}).BarcodeDetector;
   if(!BarcodeReader||!navigator.mediaDevices?.getUserMedia){this.error='Este navegador no admite lectura de QR. Utiliza un lector externo o pega el código.';return;}
   try{
    this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
    this.camaraActiva=true;
    // Esperar a que Angular presente el elemento de video.
    await Promise.resolve();
    const video=this.videoCamara?.nativeElement;
    if(!video){this.detenerCamara();throw new Error('No se pudo inicializar la vista de cámara.');}
    video.srcObject=this.stream;await video.play();
    const detector=new BarcodeReader({formats:['qr_code']});
    this.intervalo=setInterval(async()=>{
      if(this.ocupado||!this.camaraActiva||!video.videoWidth)return;
      try{const codigos=await detector.detect(video);const valor=codigos.find(x=>/^[a-f0-9]{48}$/i.test(x.rawValue));
        if(valor){this.codigo=valor.rawValue;await this.validar();}}
      catch {/* El fotograma actual puede no contener un QR. */}
    },600);
   }catch(e){this.detenerCamara();this.error='No se pudo utilizar la cámara: '+String(e);}
 }
 detenerCamara():void{if(this.intervalo)clearInterval(this.intervalo);this.intervalo=undefined;
  this.stream?.getTracks().forEach(t=>t.stop());this.stream=undefined;this.camaraActiva=false;
 }
 ngOnDestroy():void{this.detenerCamara();}
}
