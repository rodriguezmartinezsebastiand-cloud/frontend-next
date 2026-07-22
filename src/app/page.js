"use client"; // Muy importante en Next.js para formularios interactivos

import { useState } from 'react';

export default function Home() {
  const [formData, setFormData] = useState({
    exportador: '',
    consignatario: '',
    declarante: ''
  });
  const [mensaje, setMensaje] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('Enviando...');

    try {
      // Hacemos la petición al backend en el puerto 3001
      const res = await fetch('http://localhost:3001/api/contenedor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje('✅ ' + data.mensaje);
        setFormData({ exportador: '', consignatario: '', declarante: '' }); // Limpiar los inputs
      } else {
        setMensaje('❌ Error del servidor: ' + data.error);
      }
    } catch (error) {
      setMensaje('❌ Error: No se pudo conectar con el backend. Revisa que siga corriendo en el puerto 3001.');
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h2>Registro de Contenedores</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', maxWidth: '300px', gap: '15px' }}>
        
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Exportador:
          <input type="text" name="exportador" value={formData.exportador} onChange={handleChange} required style={{ padding: '8px' }} />
        </label>
        
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Consignatario:
          <input type="text" name="consignatario" value={formData.consignatario} onChange={handleChange} required style={{ padding: '8px' }} />
        </label>
        
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Declarante:
          <input type="text" name="declarante" value={formData.declarante} onChange={handleChange} required style={{ padding: '8px' }} />
        </label>

        <button type="submit" style={{ padding: '10px', background: '#0070f3', color: 'white', border: 'none', cursor: 'pointer' }}>
          Guardar en Base de Datos
        </button>
      </form>
      
      {mensaje && <p style={{ marginTop: '20px', fontWeight: 'bold' }}>{mensaje}</p>}
    </div>
  );
}
