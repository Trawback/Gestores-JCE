'use client';

import { useState, useEffect } from 'react';
import { ExpedienteData, StatusMessage } from '@/types/form';
import FileUpload from './FileUpload';
import EmailInput from './EmailInput';
import PhoneInput from './PhoneInput';
import RFCInput from './RFCInput';
import CURPInput from './CURPInput';

export default function AsesoriaForm() {
  const [formData, setFormData] = useState<ExpedienteData>({
    expediente: '',
    fecha: '',
    cliente: {
      nombre: '',
      rfc: '',
      curp: '',
      telefono: '',
      email: '',
      direccion: '',
      estadoCivil: ''
    },
    inmueble: {
      tipo: '',
      direccion: '',
      municipio: '',
      estado: '',
      superficie: '',
      añoConstruccion: ''
    },
    documentos: {
      escritura: { tiene: false, estado: '', observaciones: '' },
      identificacion: { tiene: false, estado: '', observaciones: '' },
      ingresos: { tiene: false, estado: '', observaciones: '' }
    },
    pagos: {
      predial: { añosPendientes: '', monto: '', estatus: 'alCorriente' }
    },
    objetivo: {
      finalidad: '',
      urgencia: ''
    },
    asesor: {
      email: 'asesor@inmuebles.com'
    },
    observaciones: ''
  });

  const [statusMessage, setStatusMessage] = useState<StatusMessage>({
    text: '',
    type: 'info',
    show: false
  });

  const [showShareModal, setShowShareModal] = useState(false);

  // Generate unique case number
  const generarNumeroExpediente = (): string => {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const hora = String(fecha.getHours()).padStart(2, '0');
    const minuto = String(fecha.getMinutes()).padStart(2, '0');
    const segundo = String(fecha.getSeconds()).padStart(2, '0');
    return `EXP-${año}${mes}${dia}-${hora}${minuto}${segundo}`;
  };

  // Initialize form
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      expediente: generarNumeroExpediente(),
      fecha: new Date().toISOString()
    }));

    // Load advisor email from localStorage
    const asesorEmail = localStorage.getItem('asesorEmail');
    if (asesorEmail) {
      setFormData(prev => ({
        ...prev,
        asesor: { ...prev.asesor, email: asesorEmail }
      }));
    }
  }, []);

  // Show status message
  const mostrarMensaje = (texto: string, tipo: 'success' | 'error' | 'info') => {
    setStatusMessage({ text: texto, type: tipo, show: true });
    setTimeout(() => {
      setStatusMessage(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  // Handle input changes
  const handleInputChange = (field: string, value: string | boolean) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof ExpedienteData] as any),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  // Handle document changes
  const handleDocumentChange = (docType: keyof typeof formData.documentos, field: keyof typeof formData.documentos.escritura, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      documentos: {
        ...prev.documentos,
        [docType]: {
          ...prev.documentos[docType],
          [field]: value
        }
      }
    }));
  };

  // Escape XML characters
  const escapeXML = (text: string): string => {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  // Convert data to XML
  const datosAXML = (datos: ExpedienteData): string => {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<ExpedienteInmobiliario>\n';
    xml += `  <Expediente numero="${datos.expediente}" fecha="${datos.fecha}">\n`;
    
    // Cliente
    xml += '    <Cliente>\n';
    xml += `      <Nombre>${escapeXML(datos.cliente.nombre)}</Nombre>\n`;
    xml += `      <RFC>${escapeXML(datos.cliente.rfc)}</RFC>\n`;
    xml += `      <CURP>${escapeXML(datos.cliente.curp)}</CURP>\n`;
    xml += `      <Telefono>${escapeXML(datos.cliente.telefono)}</Telefono>\n`;
    xml += `      <Email>${escapeXML(datos.cliente.email)}</Email>\n`;
    xml += `      <Direccion>${escapeXML(datos.cliente.direccion)}</Direccion>\n`;
    xml += `      <EstadoCivil>${escapeXML(datos.cliente.estadoCivil)}</EstadoCivil>\n`;
    xml += '    </Cliente>\n';
    
    // Inmueble
    xml += '    <Inmueble>\n';
    xml += `      <Tipo>${escapeXML(datos.inmueble.tipo)}</Tipo>\n`;
    xml += `      <Direccion>${escapeXML(datos.inmueble.direccion)}</Direccion>\n`;
    xml += `      <Municipio>${escapeXML(datos.inmueble.municipio)}</Municipio>\n`;
    xml += `      <Estado>${escapeXML(datos.inmueble.estado)}</Estado>\n`;
    xml += `      <Superficie>${escapeXML(datos.inmueble.superficie)}</Superficie>\n`;
    xml += `      <AñoConstruccion>${escapeXML(datos.inmueble.añoConstruccion)}</AñoConstruccion>\n`;
    xml += '    </Inmueble>\n';
    
    // Documentos
    xml += '    <Documentos>\n';
    Object.entries(datos.documentos).forEach(([tipo, doc]) => {
      const capitalizedType = tipo.charAt(0).toUpperCase() + tipo.slice(1);
      xml += `      <${capitalizedType} tiene="${doc.tiene}" estado="${escapeXML(doc.estado)}" observaciones="${escapeXML(doc.observaciones)}"/>\n`;
    });
    xml += '    </Documentos>\n';
    
    // Pagos
    xml += '    <Pagos>\n';
    xml += `      <Predial añosPendientes="${datos.pagos.predial.añosPendientes}" monto="${datos.pagos.predial.monto}" estatus="${datos.pagos.predial.estatus}"/>\n`;
    xml += '    </Pagos>\n';
    
    // Objetivo
    xml += '    <Objetivo>\n';
    xml += `      <Finalidad>${escapeXML(datos.objetivo.finalidad)}</Finalidad>\n`;
    xml += `      <Urgencia>${escapeXML(datos.objetivo.urgencia)}</Urgencia>\n`;
    xml += '    </Objetivo>\n';
    
    // Asesor
    xml += '    <Asesor>\n';
    xml += `      <Email>${escapeXML(datos.asesor.email)}</Email>\n`;
    xml += '    </Asesor>\n';
    
    // Observaciones
    xml += '    <Observaciones>\n';
    xml += `      <Nota>${escapeXML(datos.observaciones)}</Nota>\n`;
    xml += '    </Observaciones>\n';
    
    xml += '  </Expediente>\n';
    xml += '</ExpedienteInmobiliario>';
    
    return xml;
  };

  // Download file
  const descargarArchivo = (contenido: string, nombreArchivo: string, tipo: string = 'text/plain') => {
    const blob = new Blob([contenido], { type: tipo });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Save locally
  const guardarLocal = () => {
    try {
      const expediente = formData.expediente;
      
      // Save to localStorage
      localStorage.setItem(`expediente_${expediente}`, JSON.stringify(formData));
      localStorage.setItem('ultimoExpediente', JSON.stringify(formData));
      
      // Create XML file
      const xml = datosAXML(formData);
      descargarArchivo(xml, `expediente_${expediente}.xml`, 'text/xml');
      
      mostrarMensaje('Expediente guardado localmente y descargado como archivo XML.', 'success');
    } catch (error) {
      mostrarMensaje('Error al guardar localmente.', 'error');
      console.error(error);
    }
  };

  // Create email body
  const crearCuerpoEmail = (datos: ExpedienteData): string => {
    return `NUEVO EXPEDIENTE INMOBILIARIO
===============================

Número de Expediente: ${datos.expediente}
Fecha: ${new Date(datos.fecha).toLocaleString()}

INFORMACIÓN DEL CLIENTE
----------------------
Nombre: ${datos.cliente.nombre}
RFC: ${datos.cliente.rfc}
CURP: ${datos.cliente.curp}
Teléfono: ${datos.cliente.telefono}
Email: ${datos.cliente.email}
Dirección: ${datos.cliente.direccion}
Estado Civil: ${datos.cliente.estadoCivil}

INFORMACIÓN DEL INMUEBLE
-----------------------
Tipo: ${datos.inmueble.tipo}
Dirección: ${datos.inmueble.direccion}
Municipio: ${datos.inmueble.municipio}
Estado: ${datos.inmueble.estado}
Superficie: ${datos.inmueble.superficie} m²
Año de Construcción: ${datos.inmueble.añoConstruccion}

OBJETIVO DEL CLIENTE
--------------------
Finalidad: ${datos.objetivo.finalidad}
Urgencia: ${datos.objetivo.urgencia}

OBSERVACIONES
-------------
${datos.observaciones || 'Sin observaciones adicionales'}

-----------------------------------
Se adjunta archivo XML con información completa.
Archivo generado automáticamente por el sistema.
${new Date().toLocaleString()}
`;
  };

  // Send by email
  const enviarPorEmail = () => {
    // Save local copy first
    guardarLocal();
    
    // Create email content
    const asunto = `Nuevo Expediente Inmobiliario: ${formData.expediente}`;
    const cuerpo = crearCuerpoEmail(formData);
    
    // Create mailto link
    const mailtoLink = `mailto:${formData.asesor.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    
    try {
      // Open email client
      window.open(mailtoLink);
      
      mostrarMensaje('Cliente de correo abierto. Archivo XML descargado para adjuntar.', 'success');
      
      // Reset form after a moment
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          expediente: generarNumeroExpediente(),
          fecha: new Date().toISOString(),
          cliente: {
            nombre: '',
            rfc: '',
            curp: '',
            telefono: '',
            email: '',
            direccion: '',
            estadoCivil: ''
          },
          inmueble: {
            tipo: '',
            direccion: '',
            municipio: '',
            estado: '',
            superficie: '',
            añoConstruccion: ''
          },
          documentos: {
            escritura: { tiene: false, estado: '', observaciones: '' },
            identificacion: { tiene: false, estado: '', observaciones: '' },
            ingresos: { tiene: false, estado: '', observaciones: '' }
          },
          pagos: {
            predial: { añosPendientes: '', monto: '', estatus: 'alCorriente' }
          },
          objetivo: {
            finalidad: '',
            urgencia: ''
          },
          observaciones: ''
        }));
        mostrarMensaje('Formulario reiniciado.', 'success');
      }, 2000);
      
    } catch (error) {
      mostrarMensaje('Error al abrir cliente de correo. Se guardó una copia local.', 'error');
      console.error(error);
    }
  };

  // Handle file load
  const handleFileLoad = (data: ExpedienteData) => {
    setFormData(data);
    mostrarMensaje('Archivo XML cargado exitosamente.', 'success');
  };

  // Show share options
  const mostrarOpcionesCompartir = () => {
    const xml = datosAXML(formData);
    
    // Create temporary file
    const blob = new Blob([xml], { type: 'text/xml' });
    const url = window.URL.createObjectURL(blob);
    
    // Prepare message
    const mensaje = `Expediente Inmobiliario: ${formData.expediente}
Cliente: ${formData.cliente.nombre}
Finalidad: ${formData.objetivo.finalidad}
Urgencia: ${formData.objetivo.urgencia}

Se adjunta archivo XML con información completa.`;
    
    // Set up share links
    const whatsappLink = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    const telegramLink = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(mensaje)}`;
    const emailShareLink = `mailto:?subject=${encodeURIComponent(`Expediente: ${formData.expediente}`)}&body=${encodeURIComponent(mensaje)}`;
    
    // Show modal
    setShowShareModal(true);
    
    // Save local copy
    descargarArchivo(xml, `expediente_${formData.expediente}.xml`, 'text/xml');
    
    // Clean up URL after a while
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 60000);
  };

  // Auto-save every 3 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData.cliente.nombre) {
        guardarLocal();
        console.log('Auto-guardado completado');
      }
    }, 180000);

    return () => clearInterval(interval);
  }, [formData.cliente.nombre]);

  // Prevent data loss on close
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (formData.cliente.nombre) {
        guardarLocal();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formData.cliente.nombre]);

  return (
    <div className="min-h-screen bg-gray-100 py-5 px-5">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
        <header className="text-center mb-8 border-b-2 border-gray-200 pb-5">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Sistema de Asesoría Notarial</h1>
          <p className="text-gray-600">Expediente Digital Confidencial</p>
          <div className="mt-4 p-3 bg-blue-50 text-blue-800 rounded-lg">
            Expediente No: <span className="font-bold text-lg text-blue-600">{formData.expediente}</span>
          </div>
        </header>

        <form className="space-y-8">
          {/* INFORMACIÓN DEL CLIENTE */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              1. INFORMACIÓN DEL CLIENTE
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-bold text-gray-700">Nombre Completo *</label>
                <input
                  type="text"
                  value={formData.cliente.nombre}
                  onChange={(e) => handleInputChange('cliente.nombre', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">RFC *</label>
                <RFCInput
                  value={formData.cliente.rfc}
                  onChange={(value) => handleInputChange('cliente.rfc', value)}
                  required={true}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">CURP *</label>
                <CURPInput
                  value={formData.cliente.curp}
                  onChange={(value) => handleInputChange('cliente.curp', value)}
                  required={true}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Teléfono *</label>
                <PhoneInput
                  value={formData.cliente.telefono}
                  onChange={(value) => handleInputChange('cliente.telefono', value)}
                  required={true}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Correo Electrónico *</label>
                <EmailInput
                  value={formData.cliente.email}
                  onChange={(value) => handleInputChange('cliente.email', value)}
                  required={true}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Estado Civil</label>
                <select
                  value={formData.cliente.estadoCivil}
                  onChange={(e) => handleInputChange('cliente.estadoCivil', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                >
                  <option value="" className="text-black">Seleccione una opción</option>
                  <option value="soltero" className="text-black">Soltero(a)</option>
                  <option value="casado" className="text-black">Casado(a)</option>
                  <option value="divorciado" className="text-black">Divorciado(a)</option>
                  <option value="viudo" className="text-black">Viudo(a)</option>
                  <option value="unionLibre" className="text-black">Unión Libre</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block mb-2 font-bold text-gray-700">Dirección Actual *</label>
              <input
                type="text"
                value={formData.cliente.direccion}
                onChange={(e) => handleInputChange('cliente.direccion', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                required
              />
            </div>
          </div>

          {/* INFORMACIÓN DEL INMUEBLE */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              2. INFORMACIÓN DEL INMUEBLE
            </div>
            
            <div>
              <label className="block mb-2 font-bold text-gray-700">Tipo de Inmueble *</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: 'casa', label: 'Casa' },
                  { value: 'terreno', label: 'Terreno' },
                  { value: 'departamento', label: 'Departamento' },
                  { value: 'local', label: 'Local' },
                  { value: 'otro', label: 'Diagnostico de documentos o tramites' }
                ].map((option) => (
                  <label key={option.value} className="flex items-center text-black">
                    <input
                      type="radio"
                      name="tipoInmueble"
                      value={option.value}
                      checked={formData.inmueble.tipo === option.value}
                      onChange={(e) => handleInputChange('inmueble.tipo', e.target.value)}
                      className="mr-2"
                      required
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-bold text-gray-700">Dirección Completa del Inmueble *</label>
                <input
                  type="text"
                  value={formData.inmueble.direccion}
                  onChange={(e) => handleInputChange('inmueble.direccion', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Municipio/Alcaldía *</label>
                <input
                  type="text"
                  value={formData.inmueble.municipio}
                  onChange={(e) => handleInputChange('inmueble.municipio', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Estado *</label>
                <input
                  type="text"
                  value={formData.inmueble.estado}
                  onChange={(e) => handleInputChange('inmueble.estado', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Superficie (m²)</label>
                <input
                  type="number"
                  value={formData.inmueble.superficie}
                  onChange={(e) => handleInputChange('inmueble.superficie', e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Año de Construcción</label>
                <input
                  type="number"
                  value={formData.inmueble.añoConstruccion}
                  onChange={(e) => handleInputChange('inmueble.añoConstruccion', e.target.value)}
                  min="1900"
                  max="2025"
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>
            </div>
          </div>

          {/* DOCUMENTACIÓN */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              3. DOCUMENTACIÓN ACTUAL
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[600px]">
                <thead>
                  <tr>
                    <th className="border border-gray-300 p-3 bg-gray-50 font-bold text-left text-black">Documento</th>
                    <th className="border border-gray-300 p-3 bg-gray-50 font-bold text-left text-black">Tiene</th>
                    <th className="border border-gray-300 p-3 bg-gray-50 font-bold text-left text-black">Estado</th>
                    <th className="border border-gray-300 p-3 bg-gray-50 font-bold text-left text-black">Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-3 text-black">Escritura Pública</td>
                    <td className="border border-gray-300 p-3 text-black">
                      <input
                        type="checkbox"
                        checked={formData.documentos.escritura.tiene}
                        onChange={(e) => handleDocumentChange('escritura', 'tiene', e.target.checked)}
                      />
                    </td>
                    <td className="border border-gray-300 p-3 text-black">
                      <select
                        value={formData.documentos.escritura.estado}
                        onChange={(e) => handleDocumentChange('escritura', 'estado', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      >
                        <option value="" className="text-black">N/A</option>
                        <option value="original" className="text-black">Original</option>
                        <option value="copia" className="text-black">Copia</option>
                      </select>
                    </td>
                    <td className="border border-gray-300 p-3 text-black">
                      <input
                        type="text"
                        value={formData.documentos.escritura.observaciones}
                        onChange={(e) => handleDocumentChange('escritura', 'observaciones', e.target.value)}
                        placeholder="Observaciones"
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-3 text-black">Testamento o Sucesión</td>
                    <td className="border border-gray-300 p-3 text-black">
                      <input
                        type="checkbox"
                        checked={formData.documentos.identificacion.tiene}
                        onChange={(e) => handleDocumentChange('identificacion', 'tiene', e.target.checked)}
                      />
                    </td>
                    <td className="border border-gray-300 p-3 text-black">
                      <select
                        value={formData.documentos.identificacion.estado}
                        onChange={(e) => handleDocumentChange('identificacion', 'estado', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      >
                        <option value="" className="text-black">N/A</option>
                        <option value="original" className="text-black">Original</option>
                        <option value="copia" className="text-black">Copia</option>
                      </select>
                    </td>
                    <td className="border border-gray-300 p-3">
                      <input
                        type="text"
                        value={formData.documentos.identificacion.observaciones}
                        onChange={(e) => handleDocumentChange('identificacion', 'observaciones', e.target.value)}
                        placeholder="Observaciones"
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-3 text-black">Poder o Documento en tramite</td>
                    <td className="border border-gray-300 p-3 text-black">
                      <input
                        type="checkbox"
                        checked={formData.documentos.ingresos.tiene}
                        onChange={(e) => handleDocumentChange('ingresos', 'tiene', e.target.checked)}
                      />
                    </td>
                    <td className="border border-gray-300 p-3 text-black">
                      <select
                        value={formData.documentos.ingresos.estado}
                        onChange={(e) => handleDocumentChange('ingresos', 'estado', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      >
                        <option value="" className="text-black">N/A</option>
                        <option value="original" className="text-black">Original</option>
                        <option value="copia" className="text-black">Copia</option>
                      </select>
                    </td>
                    <td className="border border-gray-300 p-3 text-black">
                      <input
                        type="text"
                        value={formData.documentos.ingresos.observaciones}
                        onChange={(e) => handleDocumentChange('ingresos', 'observaciones', e.target.value)}
                        placeholder="Observaciones"
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* HISTORIAL DE PAGOS */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              4. HISTORIAL DE PAGOS
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-2 font-bold text-gray-700">Años Pendientes de Predial</label>
                <input
                  type="number"
                  value={formData.pagos.predial.añosPendientes}
                  onChange={(e) => handleInputChange('pagos.predial.añosPendientes', e.target.value)}
                  min="0"
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Monto Estimado Predial</label>
                <input
                  type="number"
                  value={formData.pagos.predial.monto}
                  onChange={(e) => handleInputChange('pagos.predial.monto', e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                />
              </div>

              <div>
                <label className="block mb-2 font-bold text-gray-700">Estatus Predial</label>
                <select
                  value={formData.pagos.predial.estatus}
                  onChange={(e) => handleInputChange('pagos.predial.estatus', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
                >
                    <option value="alCorriente" className="text-black">Al corriente</option>
                    <option value="pendiente" className="text-black">Pendiente</option>
                </select>
              </div>
            </div>
          </div>

          {/* OBJETIVO DEL CLIENTE */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              5. OBJETIVO DEL CLIENTE
            </div>
            
            <div>
              <label className="block mb-2 font-bold text-gray-700">Finalidad del Inmueble *</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: 'venta', label: 'Venta' },
                  { value: 'renta', label: 'Renta' },
                  { value: 'donacion', label: 'Donación' },
                  { value: 'herencia', label: 'Herencia' },
                  { value: 'otro', label: 'Diagnostico de documentos o tramites' }
                ].map((option) => (
                  <label key={option.value} className="flex items-center text-black">
                    <input
                      type="radio"
                      name="finalidad"
                      value={option.value}
                      checked={formData.objetivo.finalidad === option.value}
                      onChange={(e) => handleInputChange('objetivo.finalidad', e.target.value)}
                      className="mr-2"
                      required
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block mb-2 font-bold text-gray-700">Urgencia *</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: 'inmediata', label: 'Inmediata (1-3 meses)' },
                  { value: 'corto', label: 'Corto plazo (3-6 meses)' },
                  { value: 'mediano', label: 'Mediano plazo (6-12 meses)' },
                  { value: 'sinPrisa', label: 'Sin prisa' }
                ].map((option) => (
                  <label key={option.value} className="flex items-center text-black">
                    <input
                      type="radio"
                      name="urgencia"
                      value={option.value}
                      checked={formData.objetivo.urgencia === option.value}
                      onChange={(e) => handleInputChange('objetivo.urgencia', e.target.value)}
                      className="mr-2"
                      required
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* INFORMACIÓN DEL ASESOR */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              6. INFORMACIÓN DEL ASESOR
            </div>
            
            <div>
              <label className="block mb-2 font-bold text-gray-700">Email del Asesor *</label>
              <EmailInput
                value={formData.asesor.email}
                onChange={(value) => {
                  handleInputChange('asesor.email', value);
                  localStorage.setItem('asesorEmail', value);
                }}
                required={true}
                className="w-full p-3 border border-gray-300 rounded-lg text-base text-black"
              />
            </div>
          </div>

          {/* OBSERVACIONES ADICIONALES */}
          <div className="space-y-4">
            <div className="bg-blue-500 text-white p-3 rounded-lg font-bold">
              7. OBSERVACIONES ADICIONALES
            </div>
            
            <div>
              <label className="block mb-2 font-bold text-gray-700">Información adicional que considere relevante o Descripción de su tramite o caso</label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => handleInputChange('observaciones', e.target.value)}
                placeholder="Escriba aquí cualquier información adicional..."
                className="w-full p-3 border border-gray-300 rounded-lg text-base h-24 resize-y text-black"
              />
            </div>
          </div>

          {/* BUTTONS */}
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <button
              type="button"
              onClick={guardarLocal}
              className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
              Guardar Localmente
            </button>
            <button
              type="button"
              onClick={enviarPorEmail}
              className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              Enviar al Asesor
            </button>
            <button
              type="button"
              onClick={mostrarOpcionesCompartir}
              className="px-8 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              Compartir
            </button>
            <FileUpload onFileLoad={handleFileLoad} />
          </div>

          {/* STATUS MESSAGE */}
          {statusMessage.show && (
            <div className={`p-3 rounded-lg text-center mt-4 ${
              statusMessage.type === 'success' ? 'bg-green-100 text-green-700 border border-green-300' :
              statusMessage.type === 'error' ? 'bg-red-100 text-red-700 border border-red-300' :
              'bg-blue-100 text-blue-700 border border-blue-300'
            }`}>
              {statusMessage.text}
            </div>
          )}
        </form>
      </div>

      {/* SHARE MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl max-w-md w-11/12">
            <h2 className="text-center text-xl font-bold mb-5">Compartir Expediente</h2>
            <div className="space-y-3">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Expediente Inmobiliario: ${formData.expediente}\nCliente: ${formData.cliente.nombre}\nFinalidad: ${formData.objetivo.finalidad}\nUrgencia: ${formData.objetivo.urgencia}\n\nSe adjunta archivo XML con información completa.`)}`}
                className="block w-full py-3 px-5 bg-green-500 text-white rounded-lg text-center hover:bg-green-600 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Compartir por WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(`Expediente Inmobiliario: ${formData.expediente}\nCliente: ${formData.cliente.nombre}\nFinalidad: ${formData.objetivo.finalidad}\nUrgencia: ${formData.objetivo.urgencia}\n\nSe adjunta archivo XML con información completa.`)}`}
                className="block w-full py-3 px-5 bg-blue-500 text-white rounded-lg text-center hover:bg-blue-600 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Compartir por Telegram
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(`Expediente: ${formData.expediente}`)}&body=${encodeURIComponent(`Expediente Inmobiliario: ${formData.expediente}\nCliente: ${formData.cliente.nombre}\nFinalidad: ${formData.objetivo.finalidad}\nUrgencia: ${formData.objetivo.urgencia}\n\nSe adjunta archivo XML con información completa.`)}`}
                className="block w-full py-3 px-5 bg-red-500 text-white rounded-lg text-center hover:bg-red-600 transition-colors"
              >
                Compartir por Email
              </a>
            </div>
            <button
              onClick={() => setShowShareModal(false)}
              className="w-full mt-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
