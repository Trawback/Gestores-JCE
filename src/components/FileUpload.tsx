'use client';

import { useRef } from 'react';
import { ExpedienteData } from '@/types/form';

interface FileUploadProps {
  onFileLoad: (data: ExpedienteData) => void;
}

export default function FileUpload({ onFileLoad }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const xml = e.target?.result as string;
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xml, "text/xml");
        
        // Parse XML and convert to ExpedienteData
        const data = parseXMLToExpedienteData(xmlDoc);
        onFileLoad(data);
      } catch (error) {
        console.error('Error parsing XML file:', error);
        alert('Error al procesar archivo XML');
      }
    };
    
    reader.readAsText(file);
  };

  const parseXMLToExpedienteData = (xmlDoc: Document): ExpedienteData => {
    const expediente = xmlDoc.querySelector('Expediente');
    if (!expediente) throw new Error('Invalid XML format');

    const getXMLValue = (parent: Element, tagName: string): string => {
      const element = parent.querySelector(tagName);
      return element?.textContent || '';
    };

    const getXMLAttribute = (element: Element, attribute: string): string => {
      return element.getAttribute(attribute) || '';
    };

    // Parse cliente
    const cliente = expediente.querySelector('Cliente');
    const clienteData = {
      nombre: getXMLValue(cliente!, 'Nombre'),
      rfc: getXMLValue(cliente!, 'RFC'),
      curp: getXMLValue(cliente!, 'CURP'),
      telefono: getXMLValue(cliente!, 'Telefono'),
      email: getXMLValue(cliente!, 'Email'),
      direccion: getXMLValue(cliente!, 'Direccion'),
      estadoCivil: getXMLValue(cliente!, 'EstadoCivil')
    };

    // Parse inmueble
    const inmueble = expediente.querySelector('Inmueble');
    const inmuebleData = {
      tipo: getXMLValue(inmueble!, 'Tipo'),
      direccion: getXMLValue(inmueble!, 'Direccion'),
      municipio: getXMLValue(inmueble!, 'Municipio'),
      estado: getXMLValue(inmueble!, 'Estado'),
      superficie: getXMLValue(inmueble!, 'Superficie'),
      añoConstruccion: getXMLValue(inmueble!, 'AñoConstruccion')
    };

    // Parse documentos
    const documentos = expediente.querySelector('Documentos');
    const parseDocumento = (tagName: string) => {
      const doc = documentos?.querySelector(tagName);
      return {
        tiene: doc?.getAttribute('tiene') === 'true',
        estado: doc?.getAttribute('estado') || '',
        observaciones: doc?.getAttribute('observaciones') || ''
      };
    };

    const documentosData = {
      escritura: parseDocumento('Escritura'),
      identificacion: parseDocumento('Identificacion'),
      ingresos: parseDocumento('Ingresos')
    };

    // Parse pagos
    const predial = expediente.querySelector('Pagos Predial');
    const pagosData = {
      predial: {
        añosPendientes: predial?.getAttribute('añosPendientes') || '',
        monto: predial?.getAttribute('monto') || '',
        estatus: predial?.getAttribute('estatus') || 'alCorriente'
      }
    };

    // Parse objetivo
    const objetivo = expediente.querySelector('Objetivo');
    const objetivoData = {
      finalidad: getXMLValue(objetivo!, 'Finalidad'),
      urgencia: getXMLValue(objetivo!, 'Urgencia')
    };

    // Parse asesor
    const asesor = expediente.querySelector('Asesor');
    const asesorData = {
      email: getXMLValue(asesor!, 'Email')
    };

    // Parse observaciones
    const observaciones = getXMLValue(expediente.querySelector('Observaciones')!, 'Nota');

    return {
      expediente: expediente.getAttribute('numero') || '',
      fecha: expediente.getAttribute('fecha') || new Date().toISOString(),
      cliente: clienteData,
      inmueble: inmuebleData,
      documentos: documentosData,
      pagos: pagosData,
      objetivo: objetivoData,
      asesor: asesorData,
      observaciones
    };
  };

  return (
    <>
      <button
        type="button"
        onClick={handleFileSelect}
        className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
      >
        Cargar XML
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xml"
        onChange={handleFileChange}
        className="hidden"
      />
    </>
  );
}
