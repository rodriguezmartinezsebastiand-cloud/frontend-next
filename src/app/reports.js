"use client";

import { useEffect, useMemo, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/contenedor';
const PAGE_SIZE = 5;

const REPORT_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'exportador', label: 'Exportador' },
  { key: 'declaracion1', label: 'Declaración' },
  { key: 'aduanaRef', label: 'Aduana Ref.' },
  { key: 'formas1', label: 'Formas 1' },
  { key: 'formas2', label: 'Formas 2' },
  { key: 'lista', label: 'Lista' },
  { key: 'registroFecha', label: 'Fecha Registro' },
  { key: 'articulo', label: 'Artículo' },
  { key: 'totBultos', label: 'Total Bultos' },
  { key: 'numReferencia', label: 'N° Referencia' },
  { key: 'consignatario', label: 'Consignatario' },
  { key: 'responsabilidadFinanciera9', label: 'Responsabilidad Financiera' },
  { key: 'codigo10', label: 'Código' },
  { key: 'pais11', label: 'País' },
  { key: 'elementosValor12', label: 'Elementos Valor' },
  { key: 'declarante', label: 'Declarante' },
  { key: 'paisProc15', label: 'País Proc.' },
  { key: 'paisOrigen16', label: 'País Origen' },
  { key: 'paisDestino17', label: 'País Destino' },
  { key: 'buqueLlegada18', label: 'Buque Llegada' },
  { key: 'ct19', label: 'CT' },
  { key: 'condiciones20', label: 'Condiciones' },
  { key: 'buqueFrontera21', label: 'Buque Frontera' },
  { key: 'divisas22', label: 'Divisas' },
  { key: 'tipoCambio23', label: 'Tipo Cambio' },
  { key: 'naturaleza24A', label: 'Naturaleza 24A' },
  { key: 'naturaleza24B', label: 'Naturaleza 24B' },
  { key: 'modoTrsp25', label: 'Modo Trsp. 25' },
  { key: 'modoTrsp26', label: 'Modo Trsp. 26' },
  { key: 'lugarDescarga27', label: 'Lugar Descarga' },
  { key: 'aduanaEntrada29', label: 'Aduana Entrada' },
  { key: 'locMercancias30', label: 'Loc. Mercancías' },
  { key: 'desc31Embalaje', label: 'Desc. 31 Embalaje' },
  { key: 'desc31Arancelaria', label: 'Desc. 31 Arancelaria' },
  { key: 'art32', label: 'Art. 32' },
  { key: 'posicion33', label: 'Posición 33' },
  { key: 'adicional33', label: 'Adicional 33' },
  { key: 'paisOrig34A', label: 'País Orig. 34A' },
  { key: 'pesoBruto35', label: 'Peso Bruto' },
  { key: 'regimen37', label: 'Régimen 37' },
  { key: 'pesoNeto38', label: 'Peso Neto' },
  { key: 'docTransporte40', label: 'Doc. Transporte' },
  { key: 'docsAnterior', label: 'Docs. Anteriores' },
  { key: 'docsDA', label: 'Docs. DA' },
  { key: 'unidadComercial41', label: 'Unidad Comercial' },
  { key: 'codMS', label: 'Cod. MS' },
  { key: 'baseImponible46', label: 'Base Imponible' },
];

export default function Reports() {
  const [rows, setRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRows = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('No se pudieron consultar los registros.');
        }

        const data = await response.json();
        const registros = Array.isArray(data?.registros) ? data.registros : [];
        setRows(registros);
        setCurrentPage(1);
      } catch (fetchError) {
        console.error('Error al cargar reportes:', fetchError);
        setError('No se pudieron cargar los registros desde la base de datos.');
      } finally {
        setLoading(false);
      }
    };

    loadRows();
  }, []);

  const normalizedRows = useMemo(() => {
    return rows.map((row) => {
      const normalized = {};
      REPORT_COLUMNS.forEach(({ key }) => {
        normalized[key] = row?.[key] ?? '';
      });
      return normalized;
    });
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(normalizedRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = normalizedRows.slice(startIndex, startIndex + PAGE_SIZE);

  const handleDownloadExcel = () => {
    if (normalizedRows.length === 0) {
      alert('No hay registros para exportar.');
      return;
    }

    const headers = REPORT_COLUMNS.map((column) => column.label);
    const csvRows = normalizedRows.map((row) =>
      REPORT_COLUMNS.map((column) => `"${String(row[column.key] ?? '').replace(/"/g, '""')}"`).join(',')
    );

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'reporte-dai-dua-estudiantes.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'Arial, sans-serif', background: '#f5f7fb', color: '#000', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '28px' }}>Reporte de DAI / DUA por estudiantes</h1>

          <button
            type="button"
            onClick={handleDownloadExcel}
            style={{
              padding: '10px 18px',
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.22)',
            }}
          >
            Descargar Excel
          </button>
        </div>

        {error ? (
          <div style={{ marginBottom: '16px', padding: '12px 14px', background: '#fff1f2', color: '#b91c1c', borderRadius: '10px', border: '1px solid #fecdd3' }}>
            {error}
          </div>
        ) : null}

        <div style={{ marginBottom: '16px', color: '#334155', fontSize: '14px' }}>
          {loading ? 'Cargando registros...' : `Mostrando ${normalizedRows.length} registro(s) • Página ${safePage} de ${totalPages}`}
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid #dbe3f0', borderRadius: '12px', background: '#ffffff' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', background: '#fff', color: '#000' }}>
            <thead>
              <tr style={{ background: '#eaf0fb' }}>
                {REPORT_COLUMNS.map((column) => (
                  <th key={column.key} style={{ padding: '14px 12px', borderBottom: '1px solid #dbe3f0', textAlign: 'left', color: '#0f172a', fontSize: '13px', fontWeight: 700 }}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={REPORT_COLUMNS.length} style={{ padding: '20px', textAlign: 'center', color: '#475569', background: '#fff' }}>
                    Cargando registros desde la base de datos...
                  </td>
                </tr>
              ) : normalizedRows.length === 0 ? (
                <tr>
                  <td colSpan={REPORT_COLUMNS.length} style={{ padding: '20px', textAlign: 'center', color: '#475569', background: '#fff' }}>
                    No hay registros guardados aún.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, index) => (
                  <tr key={`${row.id || 'row'}-${index}`} style={{ background: index % 2 === 0 ? '#ffffff' : '#f8fbff' }}>
                    {REPORT_COLUMNS.map((column) => (
                      <td key={`${column.key}-${index}`} style={{ padding: '14px 12px', borderBottom: '1px solid #edf2f7', color: '#0f172a', fontSize: '14px' }}>
                        {row[column.key] || '-'}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={safePage <= 1 || loading}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              background: safePage <= 1 || loading ? '#e2e8f0' : '#fff',
              color: '#0f172a',
              cursor: safePage <= 1 || loading ? 'not-allowed' : 'pointer',
            }}
          >
            Anterior
          </button>

          <span style={{ color: '#334155', fontWeight: 'bold' }}>
            Página {safePage} de {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
            disabled={safePage >= totalPages || loading}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              background: safePage >= totalPages || loading ? '#e2e8f0' : '#fff',
              color: '#0f172a',
              cursor: safePage >= totalPages || loading ? 'not-allowed' : 'pointer',
            }}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
