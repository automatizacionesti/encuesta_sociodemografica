import React from 'react';
import { Home, Users, AlertTriangle, PawPrint, MapPin, Edit3, User, ShieldAlert } from 'lucide-react';

const UserProfileView = ({ data, isLoading, onUpdateClick }) => {
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', flexDirection: 'column', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #e5e7eb', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>Cargando perfil...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: '24px', backgroundColor: '#eff6ff', borderLeft: '4px solid #3b82f6', borderRadius: '12px', color: '#1e40af', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ display: 'block', marginBottom: '4px' }}>Perfil no inicializado</strong>
          <span style={{ fontSize: '14px', color: '#1d4ed8' }}>No hay información registrada en el sistema de gestión SST.</span>
        </div>
        <button 
          onClick={onUpdateClick}
          style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(37,99,235,0.2)' }}
        >
          <Edit3 size={16} /> Registrar Datos
        </button>
      </div>
    );
  }

  // Renderizador semántico de etiquetas
  const renderBadges = (items, variant = 'blue') => {
    if (!items || items.length === 0) return <span style={{ color: '#9ca3af', fontSize: '13px', fontStyle: 'italic' }}>Ninguno</span>;
    
    const colors = {
      blue: { bg: '#eff6ff', text: '#2563eb', border: '#dbeafe' },
      red: { bg: '#fef2f2', text: '#dc2626', border: '#fee2e2' },
      purple: { bg: '#f3e8ff', text: '#7c3aed', border: '#e9d5ff' },
      green: { bg: '#f0fdf4', text: '#16a34a', border: '#dcfce7' }
    };
    const theme = colors[variant] || colors.blue;

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
        {items.map((item, i) => (
          <span key={i} style={{ backgroundColor: theme.bg, color: theme.text, border: `1px solid ${theme.border}`, padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
            {item}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1f2937', maxWidth: '1200px', margin: '0 auto', padding: '16px' }}>
      
   

      {/* ─── CUERPO DEL PERFIL ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        
        {/* Bloque Vivienda */}
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', margin: '0 0 16px 0', color: '#374151' }}>
            <Home size={18} style={{ color: '#2563eb' }} /> Vivienda y Ubicación
          </h3>
          <div style={{ display: 'grid', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Dirección</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} style={{ color: '#9ca3af' }} /> {data.direccion}</p>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Tipo de Propiedad e Infraestructura</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>{data.tipo_vivienda} <span style={{ color: '#6b7280', fontWeight: '400' }}>(Estrato {data.estrato})</span></p>
            </div>
            <div style={{ borderTop: '1px dashed #e5e7eb', paddingTop: '12px' }}>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Servicios Públicos Faltantes</span>
              {renderBadges(data.servicios_faltantes, 'purple')}
            </div>
          </div>
        </div>

        {/* Bloque Familia */}
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', margin: '0 0 16px 0', color: '#374151' }}>
            <Users size={18} style={{ color: '#16a34a' }} /> Núcleo Familiar
          </h3>
          <div style={{ display: 'grid', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Estado Civil</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>{data.estado_civil}</p>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Dependientes</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>{data.familiares?.length || 0} personas a cargo</p>
            </div>
            {data.familiares?.length > 0 && (
              <div style={{ backgroundColor: '#f9fafb', padding: '12px', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {data.familiares.map((f, i) => (
                  <span key={i} style={{ fontSize: '12px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', padding: '4px 8px', borderRadius: '4px', color: '#4b5563' }}>
                    {f.parentesco}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bloque Riesgos */}
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', margin: '0 0 12px 0', color: '#374151' }}>
            <AlertTriangle size={18} style={{ color: '#dc2626' }} /> Alertas de Riesgo Extra-laboral
          </h3>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 14px 0' }}>Factores de riesgo identificados en las encuestas de autoreporte.</p>
          {renderBadges(data.riesgos_vivienda, 'red')}
        </div>

        {/* Bloque Mascotas */}
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', margin: '0 0 16px 0', color: '#374151' }}>
            <PawPrint size={18} style={{ color: '#7c3aed' }} /> Información de Bienestar (Mascotas)
          </h3>
          <div style={{ display: 'grid', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>¿Tiene animales de compañía?</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>{data.detalle_mascotas?.length > 0 ? 'Sí, registrados' : 'No'}</p>
            </div>
            {data.detalle_mascotas?.length > 0 && (
              <div>
                <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Nombres de los compañeros</span>
                {renderBadges(data.detalle_mascotas.map(m => m.nombre), 'green')}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserProfileView;