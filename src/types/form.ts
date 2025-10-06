export interface Cliente {
  nombre: string;
  rfc: string;
  curp: string;
  telefono: string;
  email: string;
  direccion: string;
  estadoCivil: string;
}

export interface Inmueble {
  tipo: string;
  direccion: string;
  municipio: string;
  estado: string;
  superficie: string;
  añoConstruccion: string;
}

export interface Documento {
  tiene: boolean;
  estado: string;
  observaciones: string;
}

export interface Documentos {
  escritura: Documento;
  identificacion: Documento;
  ingresos: Documento;
}

export interface Predial {
  añosPendientes: string;
  monto: string;
  estatus: string;
}

export interface Pagos {
  predial: Predial;
}

export interface Objetivo {
  finalidad: string;
  urgencia: string;
}

export interface Asesor {
  email: string;
}

export interface ExpedienteData {
  expediente: string;
  fecha: string;
  cliente: Cliente;
  inmueble: Inmueble;
  documentos: Documentos;
  pagos: Pagos;
  objetivo: Objetivo;
  asesor: Asesor;
  observaciones: string;
}

export interface StatusMessage {
  text: string;
  type: 'success' | 'error' | 'info';
  show: boolean;
}
