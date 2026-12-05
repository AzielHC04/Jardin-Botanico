declare module 'qrcode' {
  const QRCode:{toDataURL(text:string,opts?:{width?:number;margin?:number,errorCorrectionLevel?:string}):Promise<string>};
  export default QRCode;
}
