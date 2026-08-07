"use client";

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/contenedor';

const loadExternalScript = (src) => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('El navegador no está disponible.'));
      return;
    }

    const existingScript = document.querySelector(`script[src="${src}"]`);
    if (existingScript) {
      existingScript.onload ? resolve() : resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`No se pudo cargar el script: ${src}`));
    document.body.appendChild(script);
  });
};
const REQUIRED_FIELDS = [
  'exportador',
  'declaracion1',
  'aduanaRef',
  'formas1',
  'formas2',
  'lista',
  'registroFecha',
  'articulo',
  'totBultos',
  'numReferencia',
  'consignatario',
  'responsabilidadFinanciera9',
  'codigo10',
  'pais11',
  'elementosValor12',
  'declarante',
  'paisProc15',
  'paisOrigen16',
  'paisDestino17',
  'buqueLlegada18',
  'ct19',
  'condiciones20',
  'buqueFrontera21',
  'divisas22',
  'tipoCambio23',
  'naturaleza24A',
  'naturaleza24B',
  'modoTrsp25',
  'modoTrsp26',
  'lugarDescarga27',
  'aduanaEntrada29',
  'locMercancias30',
  'desc31Embalaje',
  'desc31Arancelaria',
  'art32',
  'posicion33',
  'paisOrig34A',
  'pesoBruto35',
  'regimen37',
  'pesoNeto38',
  'docTransporte40',
  'docsAnterior',
  'docsDA',
  'unidadComercial41',
  'codMS',
  'baseImponible46'
];

export default function Home() {
  const [formData, setFormData] = useState({
    id: '', // CAMPO 0 (Primary Key)
    // Fila 1
    exportador: '',
    declaracion1: '', 
    aduanaRef: '',
    formas1: '',
    formas2: '',
    lista: '',
    registroFecha: '',
    articulo: '',
    totBultos: '',
    numReferencia: '',
    // Fila 2
    consignatario: '',
    responsabilidadFinanciera9: '',
    codigo10: '',
    pais11: '',
    elementosValor12: '',
    mtf13: '', 
    // Fila 3
    declarante: '',
    paisProc15: '',
    codPaisProdA: '',
    codPaisProdB: '',
    codPaisDestA: '',
    codPaisDestB: '',
    paisOrigen16: '',
    paisDestino17: '',
    // Fila 4
    buqueLlegada18: '',
    ct19: '',
    condiciones20: '',
    condiciones20Detalle: '',
    // Fila 5
    buqueFrontera21: '',
    divisas22: '',
    divisas22Moneda: '',
    tipoCambio23: '',
    naturaleza24A: '',
    naturaleza24B: '',
    // Fila 6 - Casilla 28
    modoTrsp25: '', 
    modoTrsp26: '', 
    lugarDescarga27: '',
    aduanaEntrada29: '',
    locMercancias30: '',
    datosFinancieros28: '',
    codBanco28: '',
    tipoPago28: '', 
    // Fila 7 - Casilla 31
    desc31Embalaje: '',
    desc31Extra: '',
    desc31Arancelaria: '',
    art32: '',
    posicion33: '',
    paisOrig34A: '',
    paisOrig34B: '',
    pesoBruto35: '',
    acuerdo36: '', 
    regimen37: '', // Actualizado para el campo desplegable
    pesoNeto38: '',
    info39: '',
    docTransporte40: '',
    // Fila 8
    docsAnterior: '',
    docsDA: '', 
    unidadComercial41: '',
    codMS: '',
    valorArticulo42: '',
    vm43: '',
    baseImponible46: '',
    
    // Fila 9 - Liquidación (Bases independientes por fila)
    advBase: '', advTarifa: '', advMp: '1',
    tsaBase: '', tsaTarifa: '', tsaMp: '1',
    tssBase: '', tssTarifa: '', tssMp: '1',
    ivaBase: '', ivaTarifa: '16', ivaMp: '1',

    // Fila 9 - Datos contables
    cuentaCredito48: '',
    plazoDeposito49: '',
    modoPagoC: '',
    liqNum: '', liqFecha: '',
    reciboNum: '', reciboFecha: '',
    garantiaNum: '', garantiaFecha: '',
    otrasMonto: '', otrasUnid: '',
    importeTotalC: ''
  });

  const [validationErrors, setValidationErrors] = useState([]);
  const [submitMessage, setSubmitMessage] = useState('');

  const getMissingRequiredFields = () => {
    return REQUIRED_FIELDS.filter((key) => {
      const value = formData[key];
      return value === undefined || value === null || String(value).trim() === '';
    });
  };

  const applyValidationHighlights = (missingFields) => {
    const missingSet = new Set(missingFields);

    document.querySelectorAll('.val').forEach((element) => {
      const isMissing = element.name && missingSet.has(element.name);
      element.classList.toggle('input-error', isMissing);
      element.setAttribute('aria-invalid', isMissing ? 'true' : 'false');
    });
  };

  const computeBaseImponible46 = (data) => {
    const has22 = data.divisas22 !== undefined && String(data.divisas22).trim() !== '';
    const has23 = data.tipoCambio23 !== undefined && String(data.tipoCambio23).trim() !== '';
    if (!has22 || !has23) return '';

    const result = parseNum(data.divisas22) * parseNum(data.tipoCambio23);
    return formatNum(result);
  };

  const formatMobileMoneyInput = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    if (!digits) return '';

    const whole = digits.slice(0, -2) || '0';
    const decimals = digits.slice(-2).padStart(2, '0');
    const formattedWhole = Number(whole).toLocaleString('es-VE');
    return `${formattedWhole},${decimals}`;
  };

  const formatDateInput = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    let formatted = digits;
    if (digits.length > 2) {
      formatted = digits.slice(0, 2) + '/' + digits.slice(2);
    }
    if (digits.length > 4) {
      formatted = formatted.slice(0, 5) + '/' + digits.slice(4, 8);
    }
    return formatted;
  };

  const handleChange = (e) => {
    const nextFormData = { ...formData, [e.target.name]: e.target.value };

    // Campos que deben aceptar solo números positivos sin puntos ni comas
    const integerOnlyFields = ['articulo', 'art32'];
    if (integerOnlyFields.includes(e.target.name)) {
      const digitsOnly = String(e.target.value || '').replace(/\D/g, '');
      nextFormData[e.target.name] = digitsOnly;
    }

    // Campos de fecha con formato automático DD/MM/AAAA
    const dateFields = ['liqFecha', 'reciboFecha', 'garantiaFecha'];
    if (dateFields.includes(e.target.name)) {
      nextFormData[e.target.name] = formatDateInput(e.target.value);
    }

    if (e.target.name === 'aduanaRef') {
      nextFormData.aduanaEntrada29 = e.target.value;
    }

    // Se agregaron los campos garantiaNum, otrasMonto e importeTotalC
    const mobileMoneyFields = [
      'divisas22', 'tipoCambio23', 'advBase', 'tsaBase', 'tssBase', 
      'elementosValor12', 'pesoBruto35', 'pesoNeto38', 'valorArticulo42', 
      'totBultos', 'garantiaNum', 'otrasMonto', 'importeTotalC'
    ];
    
    if (mobileMoneyFields.includes(e.target.name)) {
      nextFormData[e.target.name] = formatMobileMoneyInput(e.target.value);
      const computedBase46 = computeBaseImponible46(nextFormData);
      nextFormData.baseImponible46 = computedBase46;

      // Propagate base46 to ADV/TSA/TSS only when the source of change
      // is divisas22, tipoCambio23 or baseImponible46 itself.
      if ((e.target.name === 'divisas22' || e.target.name === 'tipoCambio23' || e.target.name === 'baseImponible46') && computedBase46) {
        nextFormData.advBase = computedBase46;
        nextFormData.tsaBase = computedBase46;
        nextFormData.tssBase = computedBase46;
      }
    }

    // Recalculate IVA base: baseImponible46 + suma de importes (ADV, TSA, TSS)
    const advImpVal = parseNum(nextFormData.advBase) * (parseNum(nextFormData.advTarifa) / 100);
    const tsaImpVal = parseNum(nextFormData.tsaBase) * (parseNum(nextFormData.tsaTarifa) / 100);
    const tssImpVal = parseNum(nextFormData.tssBase) * (parseNum(nextFormData.tssTarifa) / 100);
    const base46Val = parseNum(nextFormData.baseImponible46);
    const ivaBaseComputed = base46Val + advImpVal + tsaImpVal + tssImpVal;
    nextFormData.ivaBase = ivaBaseComputed ? formatNum(ivaBaseComputed) : '';

    setFormData(nextFormData);

    if (validationErrors.includes(e.target.name)) {
      const updatedErrors = validationErrors.filter((field) => field !== e.target.name);
      setValidationErrors(updatedErrors);

      if (updatedErrors.length === 0) {
        setSubmitMessage('');
      }
    }

    const currentMissing = getMissingRequiredFieldsForData(nextFormData);

    applyValidationHighlights(currentMissing);
  };

  const parseNum = (val) => {
    if (!val) return 0;
    const clean = val.toString().replace(/\./g, '').replace(',', '.');
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  };

  const formatNum = (num) => {
    return num.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getMissingRequiredFieldsForData = (data) => {
    return REQUIRED_FIELDS.filter((key) => {
      const value = data[key];
      return value === undefined || value === null || String(value).trim() === '';
    });
  };

  const validateRequiredFields = (payload) => {
    const missing = getMissingRequiredFieldsForData(payload);

    if (missing.length > 0) {
      throw new Error(`Por favor, completa estos campos antes de enviar: ${missing.join(', ')}`);
    }
  };

  // Cálculos individuales por cada fila de la liquidación
  const advImp = parseNum(formData.advBase) * (parseNum(formData.advTarifa) / 100);
  const tsaImp = parseNum(formData.tsaBase) * (parseNum(formData.tsaTarifa) / 100);
  const tssImp = parseNum(formData.tssBase) * (parseNum(formData.tssTarifa) / 100);
  const ivaImp = parseNum(formData.ivaBase) * (parseNum(formData.ivaTarifa) / 100);

  const totalImp = advImp + tsaImp + tssImp + ivaImp;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      advImporte: advImp,
      tsaImporte: tsaImp,
      tssImporte: tssImp,
      ivaImporte: ivaImp,
      liqTotal: totalImp
    };

    const missingFields = getMissingRequiredFields();

    if (missingFields.length > 0) {
      setValidationErrors(missingFields);
      setSubmitMessage(`Por favor, completa estos campos antes de enviar: ${missingFields.join(', ')}`);
      applyValidationHighlights(missingFields);
      return;
    }

    setValidationErrors([]);
    setSubmitMessage('');

    try {
      if (typeof window !== 'undefined') {
        const savedRecords = JSON.parse(localStorage.getItem('declaracionFormData') || '[]');
        const records = Array.isArray(savedRecords) ? [...savedRecords, payload] : [payload];
        localStorage.setItem('declaracionFormData', JSON.stringify(records));
      }
    } catch (storageError) {
      console.warn('No se pudo guardar el registro localmente:', storageError);
    }

    console.log('Enviando payload a la API:', payload);

    try {
      validateRequiredFields(payload);
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.detalle || result?.error || 'Error al guardar la declaración');
      }

      console.log('Respuesta de la API:', result);
      alert(`✅ Declaración enviada correctamente. ID: ${result.id}`);
    } catch (error) {
      console.error('Error al enviar la petición:', error);
      alert(`❌ No se pudo enviar la declaración: ${error.message}`);
    }
  };

  const exportToPdf = async () => {
    const formElement = document.getElementById('formulario-declaracion');
    if (!formElement) {
      alert('No se encontró el formulario para exportar.');
      return;
    }

    try {
      await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

      const html2canvasFn = window.html2canvas || window.HTML2Canvas;
      const jsPDFConstructor = window.jspdf?.jsPDF || window.jsPDF;

      if (!html2canvasFn || !jsPDFConstructor) {
        throw new Error('No se encontraron las librerías necesarias para exportar a PDF.');
      }

      const canvas = await html2canvasFn(formElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Obtenemos el formulario dentro del documento clonado
          const clonedForm = clonedDoc.getElementById('formulario-declaracion');
          if (!clonedForm) return;

          // Seleccionamos todos los campos problemáticos
          const inputs = clonedForm.querySelectorAll('input, select, textarea');
          
          inputs.forEach(input => {
            const div = clonedDoc.createElement('div');
            
            // Heredamos las clases (como 'val', 'val-center', 'val-right')
            div.className = input.className;
            
            // Heredamos los estilos en línea
            div.style.cssText = input.style.cssText;
            
            // Aseguramos que el div actúe como un bloque de texto que no se recorte
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.minHeight = '14px'; // Altura mínima para evitar cortes
            div.style.whiteSpace = 'pre-wrap';
            div.style.wordBreak = 'break-word';

            // Extraemos el valor dependiendo del tipo de elemento
            if (input.tagName === 'SELECT') {
              div.innerText = input.options[input.selectedIndex]?.text || '';
            } else {
              div.innerText = input.value || '';
            }
            
            // Reemplazamos el input original por el nuevo div en la captura
            input.parentNode.replaceChild(div, input);
          });
        }
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDFConstructor('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save('declaracion-aduanera.pdf');
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      alert('No se pudo generar el PDF. Revisa la consola para más detalles.');
    }
  };

  return (
    <div className="page-wrapper">
      <style>{`
        .page-wrapper { padding: 20px; background-color: #e5e7eb; min-height: 100vh; display: flex; justify-content: center; font-family: Arial, sans-serif; color: #000; }
        .form-container { width: 100%; max-width: 1100px; background: #fff; border: 2px solid #000; display: flex; flex-direction: column; color: #000; }
        .f-row { display: flex; border-bottom: 1px solid #000; width: 100%; color: #000; }
        .f-row:last-child { border-bottom: none; }
        .f-col { display: flex; flex-direction: column; color: #000; }
        .cell { border-right: 1px solid #000; padding: 2px 4px; display: flex; flex-direction: column; flex-grow: 1; color: #000; }
        .cell:last-child { border-right: none; }
        .cell-border-bottom { border-bottom: 1px solid #000; }
        
        .lbl { font-size: 9px; font-weight: bold; line-height: 1.1; margin-bottom: 2px; color: #000 !important; }
        .lbl-sub { font-size: 8px; color: #333; line-height: 1; }
        .val { border: none; outline: none; width: 100%; font-family: inherit; font-size: 11px; line-height: 1.2; min-height: 14px; background: transparent; resize: none; padding: 2px 0; color: #000 !important; box-sizing: border-box; }
        .val:focus { background-color: #f0f4ff; color: #000 !important; }
        .val-center { text-align: center; }
        
        select.val { color: #000 !important; }
        select.val option { color: #000 !important; background: #fff; }

        .inner-table { width: 100%; border-collapse: collapse; font-size: 10px; color: #000; }
        .inner-table th, .inner-table td { border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 0; text-align: right; color: #000; }
        .inner-table th:last-child, .inner-table td:last-child { border-right: none; }
        .inner-table th { background-color: #f9f9f9; font-size: 9px; text-align: center; padding: 2px; color: #000 !important; }
        .inner-table td input { width: 100%; border: none; outline: none; background: transparent; font-size: 10px; text-align: right; padding: 2px; color: #000 !important; }
        .inner-table td input:focus { background-color: #f0f4ff; color: #000 !important; }
        .inner-table td input.center { text-align: center; }
        
        .inline-input-group { display: flex; align-items: center; gap: 2px; color: #000; }
        .inline-input-group span { font-size: 11px; color: #000 !important; }

        .btn-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; margin-top: 20px; width: 100%; max-width: 1100px; }
        .btn-submit, .btn-secondary { padding: 12px; font-weight: bold; cursor: pointer; width: 100%; max-width: 540px; border: none; }
        .btn-submit { background: #0070f3; color: white; }
        .btn-submit:hover { background: #005bb5; }
        .btn-secondary { background: #111827; color: white; }
        .btn-secondary:hover { background: #1f2937; }
        .main-wrapper { display: flex; flex-direction: column; align-items: center; width: 100%; }
        .validation-message {
          width: 100%;
          max-width: 1100px;
          margin-bottom: 12px;
          padding: 10px 12px;
          background: #fff1f1;
          border: 1px solid #dc2626;
          color: #991b1b;
          font-size: 12px;
          font-weight: bold;
        }
        .input-error {
          background-color: #fff1f1 !important;
          border: 1px solid #dc2626 !important;
          box-shadow: inset 0 0 0 1px #dc2626;
        }
        
        .id-highlight { background-color: #fdfae3; }
      `}</style>

      <div className="main-wrapper">
        {submitMessage && (
          <div className="validation-message">{submitMessage}</div>
        )}
        <form id="formulario-declaracion" onSubmit={handleSubmit} className="form-container">
          
          {/* FILA 1 */}
          <div className="f-row">
            <div className="f-col" style={{ width: '55%', borderRight: '1px solid #000' }}>
              <div className="cell cell-border-bottom id-highlight" style={{ borderRight: 'none', padding: '4px' }}>
                <span className="lbl">0. ID (Primary Key)</span>
                <input type="text" name="id" className="val" style={{ fontWeight: 'bold' }} placeholder="Auto-incremento..." value={formData.id} onChange={handleChange} />
              </div>
              <div className="cell" style={{ borderRight: 'none', flexGrow: 1 }}>
                <span className="lbl">2. Exportador</span>
                <textarea name="exportador" className="val" rows="3" placeholder="Escriba aquí" value={formData.exportador} onChange={handleChange} />
              </div>
            </div>
            
            <div className="f-col" style={{ width: '45%' }}>
              <div className="f-row cell-border-bottom">
                <div className="cell" style={{ width: '35%' }}>
                  <span className="lbl">1. DECLARACION</span>
                  <select name="declaracion1" className="val" value={formData.declaracion1} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', width: '100%', padding: '2px', fontSize: '9px', marginTop: '2px' }}>
                    <option value="">Seleccione</option>
                    <option value="Importacion">Importación</option>
                    <option value="Exportacion">Exportación</option>
                    <option value="Transito">Tránsito</option>
                    <option value="InBond">In Bond</option>
                  </select>
                </div>
                <div className="cell" style={{ width: '65%' }}>
                  <span className="lbl">Referencia de Aduana</span>
                  <input type="text" name="aduanaRef" className="val" style={{fontWeight: 'bold'}} placeholder="Escriba aquí" value={formData.aduanaRef} onChange={handleChange} />
                </div>
              </div>
              <div className="f-row cell-border-bottom">
                <div className="cell" style={{ width: '15%' }}>
                  <span className="lbl">3. Formas</span>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                    <input type="text" name="formas1" className="val val-center" style={{ width: '50%', textAlign: 'center' }} placeholder="Escriba aquí" value={formData.formas1} onChange={handleChange} />
                    <input type="text" name="formas2" className="val val-center" style={{ width: '50%', textAlign: 'center' }} placeholder="Escriba aquí" value={formData.formas2} onChange={handleChange} />
                  </div>
                </div>
                <div className="cell" style={{ width: '20%' }}><span className="lbl">4. Lista</span><input type="text" name="lista" className="val val-center" placeholder="Escriba aquí" value={formData.lista} onChange={handleChange} /></div>
                <div className="cell" style={{ width: '60%' }}>
                  <span className="lbl">NUMERO DE REGISTRO / FECHA</span>
                  <input type="text" name="registroFecha" className="val" placeholder="Escriba aquí" value={formData.registroFecha} onChange={handleChange} />
                </div>
              </div>
              <div className="f-row">
                <div className="cell" style={{ width: '30%' }}><span className="lbl">5. Artículo</span><input type="text" inputMode="numeric" pattern="[0-9]*" name="articulo" className="val val-right" placeholder="Escriba aquí" value={formData.articulo} onChange={handleChange} style={{ textAlign: 'right' }} /></div>
                <div className="cell" style={{ width: '30%' }}><span className="lbl">6. Tot. Bultos</span><input type="text" inputMode="decimal" name="totBultos" className="val val-right" placeholder="Escriba aquí" value={formData.totBultos} onChange={handleChange} style={{ textAlign: 'right' }} /></div>
                <div className="cell" style={{ width: '40%' }}><span className="lbl">7. Número de Referencia</span><input type="text" name="numReferencia" className="val" placeholder="Escriba aquí" value={formData.numReferencia} onChange={handleChange} /></div>
              </div>
            </div>
          </div>

          {/* FILA 2 */}
          <div className="f-row">
            <div className="f-col" style={{ width: '55%', borderRight: '1px solid #000' }}>
              <div className="cell cell-border-bottom" style={{ borderRight: 'none', flexGrow: 1 }}>
                <span className="lbl">8. Consignatario</span>
                <textarea name="consignatario" className="val" rows="2" placeholder="Escriba aquí" value={formData.consignatario} onChange={handleChange} />
              </div>
              <div className="cell" style={{ borderRight: 'none' }}>
                <span className="lbl">9. Responsabilidad Financiera</span>
                <input type="text" name="responsabilidadFinanciera9" className="val" placeholder="Escriba aquí" value={formData.responsabilidadFinanciera9} onChange={handleChange} />
              </div>
            </div>
            
            <div className="f-col" style={{ width: '45%' }}>
              <div className="f-row" style={{ height: '100%' }}>
                <div className="cell" style={{ width: '20%' }}>
                  <span className="lbl">10. Código de</span>
                  <div className="inline-input-group" style={{ justifyContent: 'space-between' }}>
                    <select name="codigo10" className="val" value={formData.codigo10} onChange={handleChange} style={{ flex: 1, marginRight: '4px' }}>
                      <option value="">Seleccione</option>
                      <option value="VE">VE</option>
                      <option value="US">US</option>
                      <option value="CN">CN</option>
                      <option value="BR">BR</option>
                      <option value="IN">IN</option>
                      <option value="ES">ES</option>
                      <option value="CO">CO</option>
                      <option value="TR">TR</option>
                      <option value="NL">NL</option>
                      <option value="IT">IT</option>
                    </select>
                    <span style={{ whiteSpace: 'nowrap', fontSize: '11px', color: '#000' }}>con.</span>
                  </div>
                </div>
                <div className="cell" style={{ width: '25%' }}>
                  <span className="lbl">11. País de</span>
                  <div className="inline-input-group" style={{ justifyContent: 'space-between' }}>
                    <select name="pais11" className="val" value={formData.pais11} onChange={handleChange} style={{ flex: 1, marginRight: '4px' }}>
                      <option value="">Seleccione</option>
                      <option value="Venezuela">Venezuela</option>
                      <option value="Estados Unidos">Estados Unidos</option>
                      <option value="China">China</option>
                      <option value="Brasil">Brasil</option>
                      <option value="India">India</option>
                      <option value="España">España</option>
                      <option value="Colombia">Colombia</option>
                      <option value="Turquía">Turquía</option>
                      <option value="Países Bajos">Países Bajos</option>
                      <option value="Italia">Italia</option>
                    </select>
                    <span style={{ whiteSpace: 'nowrap', fontSize: '11px', color: '#000' }}>Adq.</span>
                  </div>
                </div>
                <div className="cell" style={{ width: '35%' }}><span className="lbl">12. Elementos Valor</span><input type="text" inputMode="decimal" name="elementosValor12" className="val val-right" placeholder="Escriba aquí" value={formData.elementosValor12} onChange={handleChange} style={{ textAlign: 'right' }} /></div>
                <div className="cell" style={{ width: '20%' }}>
                  <span className="lbl">13. M.T.F</span>
                  <select name="mtf13" className="val" value={formData.mtf13} onChange={handleChange} style={{ cursor: 'pointer', fontSize: '9px' }}>
                    <option value="">Seleccione</option>
                    <option value="177A - MULTA 177 LOA NUMERAL 9 DAI EXTEMPORANEA">177A - MULTA 177 LOA NUMERAL 9 DAI EXTEMPORANEA</option>
                    <option value="177G - MULTA 177 LOA NUMERAL 7 DUA EXTEMPORANEA">177G - MULTA 177 LOA NUMERAL 7 DUA EXTEMPORANEA</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* FILA 3 */}
          <div className="f-row">
            <div className="cell" style={{ width: '55%' }}>
              <span className="lbl">14. Declarante</span>
              <textarea name="declarante" className="val" rows="2" placeholder="Escriba aquí" value={formData.declarante} onChange={handleChange} />
            </div>
            <div className="f-col" style={{ width: '45%' }}>
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '50%' }}>
                    <span className="lbl">15. País de Procedencia</span>
                    <select name="paisProc15" className="val" value={formData.paisProc15} onChange={handleChange} style={{ cursor: 'pointer' }}>
                      <option value="">Seleccione</option>
                      <option value="Venezuela">Venezuela</option>
                      <option value="Estados Unidos">Estados Unidos</option>
                      <option value="China">China</option>
                      <option value="Brasil">Brasil</option>
                      <option value="India">India</option>
                      <option value="España">España</option>
                      <option value="Colombia">Colombia</option>
                      <option value="Turquía">Turquía</option>
                      <option value="Países Bajos">Países Bajos</option>
                      <option value="Italia">Italia</option>
                    </select>
                 </div>
                 <div className="cell" style={{ width: '25%' }}>
                    <span className="lbl">15. Cod. Pais prod.</span>
                    <div className="inline-input-group">
                      <span>a|</span>
                      <select name="codPaisProdA" className="val" value={formData.codPaisProdA} onChange={handleChange} style={{ width: '60px' }}>
                        <option value="">Seleccione</option>
                        <option value="VE">VE</option>
                        <option value="US">US</option>
                        <option value="CN">CN</option>
                        <option value="BR">BR</option>
                        <option value="IN">IN</option>
                        <option value="ES">ES</option>
                        <option value="CO">CO</option>
                        <option value="TR">TR</option>
                        <option value="NL">NL</option>
                        <option value="IT">IT</option>
                      </select>
                      <span>|b|</span>
                      <select name="codPaisProdB" className="val" value={formData.codPaisProdB} onChange={handleChange} style={{ width: '60px' }}>
                        <option value="">Seleccione</option>
                        <option value="VE">VE</option>
                        <option value="US">US</option>
                        <option value="CN">CN</option>
                        <option value="BR">BR</option>
                        <option value="IN">IN</option>
                        <option value="ES">ES</option>
                        <option value="CO">CO</option>
                        <option value="TR">TR</option>
                        <option value="NL">NL</option>
                        <option value="IT">IT</option>
                      </select>
                    </div>
                 </div>
                 <div className="cell" style={{ width: '25%' }}>
                    <span className="lbl">17. Cod Pais dest.</span>
                    <div className="inline-input-group">
                      <span>a|</span>
                      <select name="codPaisDestA" className="val" value={formData.codPaisDestA} onChange={handleChange} style={{ width: '60px' }}>
                        <option value="">Seleccione</option>
                        <option value="VE">VE</option>
                        <option value="US">US</option>
                        <option value="CN">CN</option>
                        <option value="BR">BR</option>
                        <option value="IN">IN</option>
                        <option value="ES">ES</option>
                        <option value="CO">CO</option>
                        <option value="TR">TR</option>
                        <option value="NL">NL</option>
                        <option value="IT">IT</option>
                      </select>
                      <span>|b|</span>
                      <select name="codPaisDestB" className="val" value={formData.codPaisDestB} onChange={handleChange} style={{ width: '60px' }}>
                        <option value="">Seleccione</option>
                        <option value="VE">VE</option>
                        <option value="US">US</option>
                        <option value="CN">CN</option>
                        <option value="BR">BR</option>
                        <option value="IN">IN</option>
                        <option value="ES">ES</option>
                        <option value="CO">CO</option>
                        <option value="TR">TR</option>
                        <option value="NL">NL</option>
                        <option value="IT">IT</option>
                      </select>
                    </div>
                 </div>
               </div>
               <div className="f-row">
                 <div className="cell" style={{ width: '50%' }}>
                    <span className="lbl">16. País de Origen</span>
                    <select name="paisOrigen16" className="val" value={formData.paisOrigen16} onChange={handleChange} style={{ cursor: 'pointer' }}>
                      <option value="">Seleccione</option>
                      <option value="Venezuela">Venezuela</option>
                      <option value="Estados Unidos">Estados Unidos</option>
                      <option value="China">China</option>
                      <option value="Brasil">Brasil</option>
                      <option value="India">India</option>
                      <option value="España">España</option>
                      <option value="Colombia">Colombia</option>
                      <option value="Turquía">Turquía</option>
                      <option value="Países Bajos">Países Bajos</option>
                      <option value="Italia">Italia</option>
                    </select>
                 </div>
                 <div className="cell" style={{ width: '50%' }}>
                    <span className="lbl">17. País de destino</span>
                    <select name="paisDestino17" className="val" value={formData.paisDestino17} onChange={handleChange} style={{ cursor: 'pointer' }}>
                      <option value="">Seleccione</option>
                      <option value="Venezuela">Venezuela</option>
                      <option value="Estados Unidos">Estados Unidos</option>
                      <option value="China">China</option>
                      <option value="Brasil">Brasil</option>
                      <option value="India">India</option>
                      <option value="España">España</option>
                      <option value="Colombia">Colombia</option>
                      <option value="Turquía">Turquía</option>
                      <option value="Países Bajos">Países Bajos</option>
                      <option value="Italia">Italia</option>
                    </select>
                 </div>
               </div>
            </div>
          </div>

          {/* FILA 4 */}
          <div className="f-row">
            <div className="cell" style={{ width: '60%' }}>
              <span className="lbl">18. Ident. Y País del medio de transporte (llegada)</span>
              <input type="text" name="buqueLlegada18" className="val" placeholder="Escriba aquí" value={formData.buqueLlegada18} onChange={handleChange} />
            </div>
            <div className="cell" style={{ width: '5%' }}>
              <span className="lbl">19. Ct</span>
              <select name="ct19" className="val" value={formData.ct19} onChange={handleChange} style={{ cursor: 'pointer' }}>
                <option value="">Seleccione</option>
                <option value="Si">Si</option>
                <option value="No">No</option>
              </select>
            </div>
            <div className="cell" style={{ width: '35%' }}>
              <span className="lbl">20. Condiciones y lugar de entrega</span>
              <div className="inline-input-group" style={{ gap: '4px' }}>
                <select name="condiciones20" className="val" value={formData.condiciones20} onChange={handleChange} style={{ cursor: 'pointer', flex: 1 }}>
                  <option value="">Seleccione</option>
                  <option value="EXW">EXW: EX Works</option>
                  <option value="FCA">FCA: Free Carrier</option>
                  <option value="FAS">FAS: Free Alongside Ship</option>
                  <option value="FOB">FOB: Free On Board</option>
                  <option value="CFR">CFR: Cost and Freight</option>
                  <option value="CIF">CIF: Cost, Insurance and Freight</option>
                  <option value="CPT">CPT: Carriage Paid To</option>
                  <option value="CIP">CIP: Carriage and Insurance Paid to</option>
                  <option value="DPU">DPU: Delivery at Place Unloaded</option>
                  <option value="DAP">DAP: Delivery At Place</option>
                  <option value="DDP">DDP: Delivery Duty Paid</option>
                </select>
                <input type="text" name="condiciones20Detalle" className="val" value={formData.condiciones20Detalle} onChange={handleChange} placeholder="Escriba aquí" style={{ flex: 1 }} />
              </div>
            </div>
          </div>

          {/* FILA 5 */}
          <div className="f-row">
            <div className="cell" style={{ width: '50%' }}>
              <span className="lbl">21. Ident. Y País del medio de transporte a la frontera</span>
              <input type="text" name="buqueFrontera21" className="val" placeholder="Escriba aquí" value={formData.buqueFrontera21} onChange={handleChange} />
            </div>
            <div className="cell" style={{ width: '25%' }}>
              <span className="lbl">22. Divisas y Total de Factura</span>
              <div className="inline-input-group" style={{ gap: '4px' }}>
                <select name="divisas22Moneda" className="val" value={formData.divisas22Moneda} onChange={handleChange} style={{ cursor: 'pointer', flex: 1 }}>
                  <option value="">Seleccione</option>
                  <option value="EUR">EUR</option>
                  <option value="CNY">CNY</option>
                  <option value="TRY">TRY</option>
                  <option value="RUB">RUB</option>
                  <option value="USD">USD</option>
                </select>
                <input type="text" inputMode="decimal" name="divisas22" className="val" value={formData.divisas22} onChange={handleChange} placeholder="Escriba aquí" style={{ flex: 1 }} />
              </div>
            </div>
            <div className="cell" style={{ width: '15%' }}><span className="lbl">23. Tipo cambio</span><input type="text" inputMode="decimal" name="tipoCambio23" className="val val-center" placeholder="Escriba aquí" value={formData.tipoCambio23} onChange={handleChange} /></div>
            <div className="cell" style={{ width: '10%' }}>
              <span className="lbl">24. Naturaleza</span>
              <div className="inline-input-group">
                <input type="text" name="naturaleza24A" className="val val-center" style={{width: '15px'}} placeholder="Escriba aquí" value={formData.naturaleza24A} onChange={handleChange} />
                <span>|</span>
                <input type="text" name="naturaleza24B" className="val val-center" style={{width: '65px'}} placeholder="Escriba aquí" value={formData.naturaleza24B} onChange={handleChange} />
              </div>
            </div>
          </div>

          {/* FILA 6 */}
          <div className="f-row">
             <div className="f-col" style={{ width: '40%', borderRight: '1px solid #000' }}>
                <div className="f-row cell-border-bottom">
                  <div className="cell" style={{ width: '33%' }}>
                    <span className="lbl">25. Modo trsp. Frontera</span>
                    <select name="modoTrsp25" className="val" value={formData.modoTrsp25} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', width: '100%', padding: '2px', fontSize: '9px', marginTop: '2px' }}>
                      <option value="">Seleccione</option>
                      <option value="1">1 TRANSPORTE MARITIMO</option>
                      <option value="2">2 TRANSPORTE AEREO</option>
                      <option value="3">3 TRANSPORTE TERRESTRE</option>
                      <option value="4">4 TRANSPORTE FERROVIARIO</option>
                      <option value="5">5 TRANSPORTE POSTAL</option>
                      <option value="6">6 TRANSPORTE MULTIMODAL</option>
                      <option value="7">7 COURIER</option>
                      <option value="8">8 TRANSPORTE FLUVIAL</option>
                      <option value="9">9 TRANSPORTE LACUSTRE</option>
                    </select>
                  </div>
                  <div className="cell" style={{ width: '33%' }}>
                    <span className="lbl">26. Modo trsp. Interior</span>
                    <select name="modoTrsp26" className="val" value={formData.modoTrsp26} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', width: '100%', padding: '2px', fontSize: '9px', marginTop: '2px' }}>
                      <option value="">Seleccione</option>
                      <option value="1">1 TRANSPORTE MARITIMO</option>
                      <option value="2">2 TRANSPORTE AEREO</option>
                      <option value="3">3 TRANSPORTE TERRESTRE</option>
                      <option value="4">4 TRANSPORTE FERROVIARIO</option>
                      <option value="5">5 TRANSPORTE POSTAL</option>
                      <option value="6">6 TRANSPORTE MULTIMODAL</option>
                      <option value="7">7 COURIER</option>
                      <option value="8">8 TRANSPORTE FLUVIAL</option>
                      <option value="9">9 TRANSPORTE LACUSTRE</option>
                    </select>
                  </div>
                  <div className="cell" style={{ width: '34%' }}><span className="lbl">27. Lugar de descarga</span><input type="text" name="lugarDescarga27" className="val" placeholder="Escriba aquí" value={formData.lugarDescarga27} onChange={handleChange} /></div>
                </div>
                <div className="f-row" style={{ borderBottom: 'none' }}>
                  <div className="cell" style={{ width: '50%' }}><span className="lbl">29. Aduana de Entrada</span><input type="text" name="aduanaEntrada29" className="val" value={formData.aduanaEntrada29} onChange={handleChange} /></div>
                  <div className="cell" style={{ width: '50%' }}><span className="lbl">30. Localización de mercancias</span><input type="text" name="locMercancias30" className="val" placeholder="Escriba aquí" value={formData.locMercancias30} onChange={handleChange} /></div>
                </div>
             </div>
             <div className="cell" style={{ width: '60%' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                 <span className="lbl" style={{ flex: 1 }}>28. Datos financieros Banco</span>
                 <span className="lbl" style={{ width: '70px', textAlign: 'center' }}>Cód Banco</span>
                 <span className="lbl" style={{ flex: 1, textAlign: 'right' }}>Tipo de pago</span>
               </div>
               <div className="f-row" style={{ border: 'none', gap: '8px', alignItems: 'center', marginTop: '2px' }}>
                 <input type="text" name="datosFinancieros28" className="val" style={{ borderBottom: '1px solid #000', flex: 1 }} placeholder="Escriba aquí" value={formData.datosFinancieros28} onChange={handleChange} />
                 <input type="text" name="codBanco28" className="val" style={{ borderBottom: '1px solid #000', width: '70px', textAlign: 'center' }} placeholder="Escriba aquí" value={formData.codBanco28} onChange={handleChange} />
                 <select name="tipoPago28" className="val" value={formData.tipoPago28} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', padding: '2px', fontSize: '10px', flex: 1 }}>
                   <option value="">Seleccione</option>
                   <option value="CONTADO">CONTADO</option>
                   <option value="Convenio ALADI">Convenio ALADI</option>
                   <option value="MIXTO">MIXTO</option>
                   <option value="NOVENTA (90) DIAS">NOVENTA (90) DIAS</option>
                 </select>
               </div>
             </div>
          </div>

          {/* FILA 7 */}
          <div className="f-row">
            <div className="cell" style={{ width: '10%' }}>
              <span className="lbl">31. Bultos y<br/>Descripción de<br/>Mercancías</span>
            </div>
            
            <div className="cell" style={{ width: '40%', padding: '4px' }}>
               <span className="lbl">Marcas y números - No(s)- Contenedor (es) Número y tipo de embalaje</span>
               
               <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                 <span className="lbl-sub">Número y tipo (de Embalaje)</span>
                 <input type="text" name="desc31Embalaje" className="val" placeholder="Escriba aquí" value={formData.desc31Embalaje} onChange={handleChange} />
                 
                 <div style={{ margin: '4px 0' }}>
                   <input type="text" name="desc31Extra" className="val" placeholder="Escriba aquí" value={formData.desc31Extra} onChange={handleChange} />
                 </div>

                 <span className="lbl-sub" style={{ marginTop: '4px' }}>Contenedor No.</span>
                 
                 <textarea name="desc31Arancelaria" className="val" rows="3" placeholder="Escriba aquí" style={{ marginTop: '8px' }} value={formData.desc31Arancelaria} onChange={handleChange} />
               </div>
            </div>
            
            <div className="f-col" style={{ width: '50%' }}>
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '50%' }}><span className="lbl">32. Art.</span><input type="text" inputMode="numeric" pattern="[0-9]*" name="art32" className="val val-center" placeholder="Escriba aquí" value={formData.art32} onChange={handleChange} /></div>
                 <div className="cell" style={{ width: '50%' }}><span className="lbl">33. Posición</span><input type="text" name="posicion33" className="val" placeholder="Escriba aquí" value={formData.posicion33} onChange={handleChange} /></div>
               </div>
               
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '35%' }}>
                    <span className="lbl">34. País orig.</span>
                    <div className="inline-input-group">
                    <span>a|</span>
                    <select name="paisOrig34A" className="val" value={formData.paisOrig34A} onChange={handleChange} style={{ width: '60px' }}>
                      <option value="">Seleccione</option>
                      <option value="VE">VE</option>
                      <option value="US">US</option>
                      <option value="CN">CN</option>
                      <option value="BR">BR</option>
                      <option value="IN">IN</option>
                      <option value="ES">ES</option>
                      <option value="CO">CO</option>
                      <option value="TR">TR</option>
                      <option value="NL">NL</option>
                      <option value="IT">IT</option>
                    </select>
                    <span>|b|</span>
                    <select name="paisOrig34B" className="val" value={formData.paisOrig34B} onChange={handleChange} style={{ width: '60px' }}>
                      <option value="">Seleccione</option>
                      <option value="VE">VE</option>
                      <option value="US">US</option>
                      <option value="CN">CN</option>
                      <option value="BR">BR</option>
                      <option value="IN">IN</option>
                      <option value="ES">ES</option>
                      <option value="CO">CO</option>
                      <option value="TR">TR</option>
                      <option value="NL">NL</option>
                      <option value="IT">IT</option>
                    </select>
                  </div>
                </div>
                <div className="cell" style={{ width: '30%' }}>
                   <span className="lbl">35. Peso bruto (kg)</span>
                   <input type="text" inputMode="decimal" name="pesoBruto35" className="val val-right" placeholder="Escriba aquí" value={formData.pesoBruto35} onChange={handleChange} style={{ textAlign: 'right' }} />
                </div>
                 <div className="cell" style={{ width: '35%' }}>
                   <span className="lbl">36. Acuerdo</span>
                   <select name="acuerdo36" className="val" value={formData.acuerdo36} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', width: '100%', padding: '2px', fontSize: '9px', marginTop: '2px' }}>
                     <option value="">Seleccione</option>
                     <option value="OPEP">OPEP - Venezuela</option>
                     <option value="T-MEC">T-MEC - Estados Unidos</option>
                     <option value="IFR">IFR - China</option>
                     <option value="MERCOSUR">MERCOSUR - Brasil</option>
                     <option value="BRICS">BRICS - India</option>
                     <option value="UE-ES">UE - España</option>
                     <option value="AP">AP - Colombia</option>
                     <option value="OTAN">OTAN - Turquía</option>
                     <option value="UE-NL">UE - Países Bajos</option>
                     <option value="UE-IT">UE - Italia</option>
                   </select>
                 </div>
               </div>
               
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '35%' }}>
                    <span className="lbl">37. REGIMEN</span>
                    <select name="regimen37" className="val" value={formData.regimen37} onChange={handleChange} style={{ cursor: 'pointer', border: '1px solid #000', width: '100%', padding: '2px', fontSize: '9px', marginTop: '2px' }}>
                      <option value="">Seleccione</option>
                      <option value="000 - IMPORTACION DEFINITIVA">000 - IMPORTACION DEFINITIVA</option>
                      <option value="001 - EXENCION PRESIDENTE DE LA REPÚBLICA.">001 - EXENCION PRESIDENTE DE LA REPÚBLICA.</option>
                      <option value="007 - EXONERACION ADV CUERPO DIPLOMATICO">007 - EXONERACION ADV CUERPO DIPLOMATICO</option>
                      <option value="011 - EXON ADV EMPRESAS DEL ESTADO">011 - EXON ADV EMPRESAS DEL ESTADO</option>
                      <option value="016 - EXON ADV INSTITUTOS DOCENTES">016 - EXON ADV INSTITUTOS DOCENTES</option>
                      <option value="048 - EXENC IVA ART 17">048 - EXENC IVA ART 17</option>
                      <option value="225 - BIENES DE CAPITAL">225 - BIENES DE CAPITAL</option>
                      <option value="226 - BIENES DE INFORMÁTICA Y TECNOLOGÍA">226 - BIENES DE INFORMÁTICA Y TECNOLOGÍA</option>
                      <option value="845 - REPOSICION CON FRANQUICIA ARANCELARIA">845 - REPOSICION CON FRANQUICIA ARANCELARIA</option>
                    </select>
                 </div>
                 <div className="cell" style={{ width: '40%' }}><span className="lbl">38. Peso neto (kg)</span><input type="text" inputMode="decimal" name="pesoNeto38" className="val val-right" placeholder="Escriba aquí" value={formData.pesoNeto38} onChange={handleChange} style={{ textAlign: 'right' }} /></div>
                 <div className="cell" style={{ width: '25%' }}><span className="lbl">39. Info</span><input type="text" name="info39" className="val" placeholder="Escriba aquí" value={formData.info39} onChange={handleChange} /></div>
               </div>

               <div className="cell">
                 <span className="lbl">40. Documento de transporte</span>
                 <input type="text" name="docTransporte40" className="val val-center" placeholder="Escriba aquí" value={formData.docTransporte40} onChange={handleChange} />
               </div>
            </div>
          </div>

          {/* FILA 8 */}
          <div className="f-row">
            <div className="cell" style={{ width: '10%' }}>
              <span className="lbl">44.<br/>Documentos<br/>Adjuntos<br/>Certificados</span>
            </div>
            <div className="cell" style={{ width: '50%' }}>
              <span className="lbl">Anterior &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; CD &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; DQ</span>
              <input type="text" name="docsAnterior" className="val" placeholder="Escriba aquí" value={formData.docsAnterior} onChange={handleChange} />
              
              <div className="inline-input-group" style={{marginTop: '4px'}}>
                 <span style={{fontSize: '11px', fontWeight: 'bold'}}>D.A.</span>
                 <input type="text" name="docsDA" className="val" placeholder="Escriba aquí" value={formData.docsDA} onChange={handleChange} />
              </div>

            </div>
            <div className="f-col" style={{ width: '40%' }}>
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '50%' }}>
                   <span className="lbl">41. Unidad Comercial</span>
                   <input type="text" name="unidadComercial41" className="val" placeholder="Escriba aquí" value={formData.unidadComercial41} onChange={handleChange} />
                 </div>
                 <div className="cell" style={{ width: '30%' }}>
                   <span className="lbl">42. Valor Artículo</span>
                   <input type="text" inputMode="decimal" name="valorArticulo42" className="val val-right" placeholder="Escriba aquí" value={formData.valorArticulo42} onChange={handleChange} style={{ width: '100%', textAlign: 'right' }} />
                 </div>
                 <div className="cell" style={{ width: '20%' }}>
                   <span className="lbl">43. V. M.</span>
                   <input type="text" inputMode="numeric" name="vm43" className="val val-center" placeholder="Escriba aquí" value={formData.vm43} onChange={handleChange} style={{ width: '100%' }} />
                 </div>
               </div>
               <div className="cell">
                 <span className="lbl" style={{textAlign: 'right'}}>46. Base imponible</span>
                 <input type="text" name="baseImponible46" className="val" style={{textAlign: 'right', fontWeight: 'bold'}} value={formData.baseImponible46} readOnly />
               </div>
            </div>
          </div>

          {/* FILA 9 - LIQUIDACIÓN CON BASES IMPONIBLES INDEPENDIENTES */}
          <div className="f-row">
            <div className="cell" style={{ width: '10%' }}><span className="lbl">47. Liquidación</span></div>
            <div className="cell" style={{ width: '45%', padding: 0 }}>
               <table className="inner-table" style={{ borderBottom: 'none' }}>
                 <thead>
                   <tr>
                     <th>Tipo</th><th>Base imponible</th><th>Tarifa</th><th>Importe</th><th style={{borderRight: 'none'}}>MP</th>
                   </tr>
                 </thead>
                 <tbody>
                   {/* ADV */}
                   <tr>
                     <td style={{fontWeight: 'bold', paddingLeft: '4px', textAlign: 'left'}}>ADV</td>
                     <td><input type="text" inputMode="decimal" name="advBase" className="val val-right" value={formData.advBase} readOnly style={{ textAlign: 'right', backgroundColor: '#f4f4f4' }} /></td>
                     <td><input type="text" name="advTarifa" placeholder="Escriba aquí" value={formData.advTarifa} onChange={handleChange} /></td>
                     <td><input type="text disabled" value={formatNum(advImp)} /></td>
                     <td style={{borderRight: 'none'}}><input type="text" name="advMp" className="center" value={formData.advMp} readOnly style={{ backgroundColor: '#f4f4f4', border: '1px solid #ccc' }} /></td>
                   </tr>
                   {/* TSA */}
                   <tr>
                     <td style={{fontWeight: 'bold', paddingLeft: '4px', textAlign: 'left'}}>TSA</td>
                     <td><input type="text" inputMode="decimal" name="tsaBase" className="val val-right" value={formData.tsaBase} readOnly style={{ textAlign: 'right', backgroundColor: '#f4f4f4' }} /></td>
                     <td><input type="text" name="tsaTarifa" placeholder="Escriba aquí" value={formData.tsaTarifa} onChange={handleChange} /></td>
                     <td><input type="text disabled" value={formatNum(tsaImp)} /></td>
                     <td style={{borderRight: 'none'}}><input type="text" name="tsaMp" className="center" value={formData.tsaMp} readOnly style={{ backgroundColor: '#f4f4f4', border: '1px solid #ccc' }} /></td>
                   </tr>
                   {/* TSS */}
                   <tr>
                     <td style={{fontWeight: 'bold', paddingLeft: '4px', textAlign: 'left'}}>TSS</td>
                     <td><input type="text" inputMode="decimal" name="tssBase" className="val val-right" value={formData.tssBase} readOnly style={{ textAlign: 'right', backgroundColor: '#f4f4f4' }} /></td>
                     <td><input type="text" name="tssTarifa" placeholder="Escriba aquí" value={formData.tssTarifa} onChange={handleChange} /></td>
                     <td><input type="text disabled" value={formatNum(tssImp)} /></td>
                     <td style={{borderRight: 'none'}}><input type="text" name="tssMp" className="center" value={formData.tssMp} readOnly style={{ backgroundColor: '#f4f4f4', border: '1px solid #ccc' }} /></td>
                   </tr>
                   {/* IVA */}
                   <tr>
                     <td style={{fontWeight: 'bold', paddingLeft: '4px', textAlign: 'left'}}>IVA</td>
                     <td><input type="text" name="ivaBase" value={formData.ivaBase} readOnly style={{ textAlign: 'right', backgroundColor: '#f4f4f4' }} /></td>
                    <td><input type="text" name="ivaTarifa" value={formData.ivaTarifa} readOnly style={{ textAlign: 'center' }} /></td>
                     <td><input type="text disabled" value={formatNum(ivaImp)} /></td>
                     <td style={{borderRight: 'none'}}><input type="text" name="ivaMp" className="center" value={formData.ivaMp} readOnly style={{ backgroundColor: '#f4f4f4', border: '1px solid #ccc' }} /></td>
                   </tr>
                   {/* TOTAL */}
                   <tr>
                     <td colSpan="3" style={{textAlign: 'center', fontWeight: 'bold'}}>Total</td>
                     <td><input type="text" readOnly value={formatNum(totalImp)} style={{fontWeight: 'bold', cursor: 'default'}} /></td>
                     <td style={{borderRight: 'none'}}><input type="text" disabled className="center" value="1" /></td>
                   </tr>
                 </tbody>
               </table>
            </div>
            <div className="f-col" style={{ width: '45%' }}>
               <div className="f-row cell-border-bottom">
                 <div className="cell" style={{ width: '50%' }}><span className="lbl">48. Cuenta de crédito</span><input type="text" name="cuentaCredito48" className="val" placeholder="Escriba aquí" value={formData.cuentaCredito48} onChange={handleChange} /></div>
                 <div className="cell" style={{ width: '50%' }}><span className="lbl">49. Identif. Plazo en depósito</span><input type="text" name="plazoDeposito49" className="val" placeholder="Escriba aquí" value={formData.plazoDeposito49} onChange={handleChange} /></div>
               </div>
               
               {/* SECCIÓN B DATOS CONTABLE - CORREGIDA Y ALINEADA */}
               <div className="cell" style={{ gap: '4px' }}>
                 <span className="lbl" style={{ marginBottom: '4px' }}>B DATOS CONTABLE</span>
                 
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px' }}>Modo de pago</span>
                    </div>
                    <div>
                      <input type="text" name="modoPagoC" className="val" style={{ borderBottom: '1px solid #000', textAlign: 'left' }} placeholder="Escriba aquí" value={formData.modoPagoC} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px' }}>No de Liquidación</span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input type="text" name="liqNum" className="val" style={{ borderBottom: '1px solid #000', flex: 1 }} placeholder="Escriba aquí" value={formData.liqNum} onChange={handleChange} />
                      <span style={{ fontSize: '9px' }}>Fecha</span>
                      <input type="text" name="liqFecha" className="val" style={{ borderBottom: '1px solid #000', width: '70px', textAlign: 'center' }} placeholder="DD/MM/AAAA" value={formData.liqFecha} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px' }}>No de Recibo</span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input type="text" name="reciboNum" className="val" style={{ borderBottom: '1px solid #000', flex: 1 }} placeholder="Escriba aquí" value={formData.reciboNum} onChange={handleChange} />
                      <span style={{ fontSize: '9px' }}>Fecha</span>
                      <input type="text" name="reciboFecha" className="val" style={{ borderBottom: '1px solid #000', width: '70px', textAlign: 'center' }} placeholder="DD/MM/AAAA" value={formData.reciboFecha} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px' }}>Garantía</span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input type="text" inputMode="decimal" name="garantiaNum" className="val" style={{ borderBottom: '1px solid #000', flex: 1 }} placeholder="Escriba aquí" value={formData.garantiaNum} onChange={handleChange} />
                      <span style={{ fontSize: '9px' }}>Fecha</span>
                      <input type="text" name="garantiaFecha" className="val" style={{ borderBottom: '1px solid #000', width: '70px', textAlign: 'center' }} placeholder="DD/MM/AAAA" value={formData.garantiaFecha} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px' }}>Otras</span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input type="text" inputMode="decimal" name="otrasMonto" className="val" style={{ borderBottom: '1px solid #000', flex: 1 }} placeholder="Escriba aquí" value={formData.otrasMonto} onChange={handleChange} />
                      <span style={{ fontSize: '9px' }}>Unid. Mon.</span>
                      <input type="text" name="otrasUnid" className="val" style={{ borderBottom: '1px solid #000', width: '70px' }} placeholder="Escriba aquí" value={formData.otrasUnid} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', fontWeight: 'bold' }}>Importe total</span>
                    </div>
                    <div>
                      <input type="text" inputMode="decimal" name="importeTotalC" className="val" style={{ borderBottom: '1px solid #000', fontWeight: 'bold', textAlign: 'left' }} placeholder="Escriba aquí" value={formData.importeTotalC} onChange={handleChange} />
                    </div>
                 </div>
               </div>

            </div>
          </div>

          {/* FILA 10 (Ajustada para rellenar a mano) */}
          <div className="f-row">
            <div className="f-col" style={{ width: '55%' }}>
               <div className="cell cell-border-bottom" style={{ borderRight: 'none', minHeight: '80px', justifyContent: 'space-between' }}>
                 <span className="lbl">50. Principal &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; No. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Firma</span>
                 <div style={{paddingTop: '4px', borderTop: '1px solid #000'}}>
                   <span className="lbl">Responsable tránsito</span>
                 </div>
               </div>
               <div className="cell" style={{ borderRight: 'none', minHeight: '40px' }}>
                 <span className="lbl">51. Aduana de paso previo y país</span>
               </div>
            </div>
            <div className="cell" style={{ width: '45%', borderLeft: '1px solid #000' }}>
               <span className="lbl">C ADUANA DE SALIDA</span>
            </div>
          </div>

          {/* FILA 11 (Ajustada para rellenar a mano) */}
          <div className="f-row">
            <div className="cell" style={{ width: '55%', minHeight: '40px' }}>
               <span className="lbl">52. Garantía no valida para</span>
            </div>
            <div className="cell" style={{ width: '5%' }}>
               <span className="lbl">Cod.</span>
            </div>
            <div className="cell" style={{ width: '40%' }}>
               <span className="lbl">53. Aduana de Destino y (país) /</span>
            </div>
          </div>

          {/* FILA 12 (Ajustada para rellenar a mano) */}
          <div className="f-row">
            <div className="cell" style={{ width: '40%', minHeight: '100px', justifyContent: 'space-between' }}>
               <span className="lbl">D CONTROL DE LA ADUANA DE DESTINO</span>
               <span className="lbl">Firma</span>
            </div>
            <div className="cell" style={{ width: '20%' }}>
               <span className="lbl">Sello:</span>
            </div>
            <div className="f-col" style={{ width: '40%' }}>
               <div className="cell" style={{ borderRight: 'none', height: '100%', justifyContent: 'space-between' }}>
                 <span className="lbl">54. Lugar y Fecha</span>
                 <span className="lbl">Firma y nombre declarante/representante</span>
               </div>
            </div>
          </div>
          
        </form>

        <div className="btn-row">
          <button type="button" className="btn-secondary" onClick={exportToPdf}>
            EXPORTAR FORMULARIO A PDF
          </button>
          <button type="submit" className="btn-submit" form="formulario-declaracion">
            ENVIAR Y GUARDAR DECLARACIÓN ADUANERA (MARIADB)
          </button>
        </div>
      </div>
    </div>
  );
}