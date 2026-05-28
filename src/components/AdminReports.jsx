import React, { useState, useMemo } from 'react';
import { Mail, AlertTriangle, CheckCircle, Users, Clock, Search, UserX } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';

// 1. Función de estado fuera del componente
const getStatus = (lastUpdate) => {
  if (!lastUpdate) return { label: 'Sin Datos', class: 'status-danger', icon: <AlertTriangle size={12} /> };
  
  let dateParsed;
  if (typeof lastUpdate === 'string' && lastUpdate.includes('/')) {
    const [datePart] = lastUpdate.split(' ');
    const [day, month, year] = datePart.split('/');
    dateParsed = new Date(`${year}-${month}-${day}T00:00:00`);
  } else {
    dateParsed = new Date(lastUpdate);
  }

  if (isNaN(dateParsed.getTime())) {
    return { label: 'Sin Datos', class: 'status-danger', icon: <AlertTriangle size={12} /> };
  }
  
  const days = differenceInDays(new Date(), dateParsed);
  if (days > 365) return { label: 'Vencido', class: 'status-danger', icon: <AlertTriangle size={12} /> };
  if (days > 330) return { label: 'Vence pronto', class: 'status-warning', icon: <Clock size={12} /> };
  return { label: 'Vigente', class: 'status-success', icon: <CheckCircle size={12} /> };
};

const AdminReports = ({ collaborators = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // 2. Optimización de estadísticas
  const stats = useMemo(() => {
    return collaborators.reduce(
      (acc, collab) => {
        const fechaRaw = collab.Fecha_Ultima_Actualizacion || collab['Marca temporal'];
        const statusLabel = getStatus(fechaRaw).label;
        acc.total += 1;
        if (statusLabel === 'Vencido' || statusLabel === 'Sin Datos') acc.vencidos += 1;
        if (statusLabel === 'Vigente') acc.alDia += 1;
        return acc;
      },
      { total: 0, vencidos: 0, alDia: 0 }
    );
  }, [collaborators]);

  // 3. Filtrado en tiempo real
  const filteredCollaborators = useMemo(() => {
    return collaborators.filter((collab) => {
      const name = (collab.nombre || collab['Nombres y apellidos completos'] || '').toLowerCase();
      const email = (collab.email || collab['ID (Email)'] || '').toLowerCase();
      const area = (collab.area || collab['Área / Departamento'] || 'General').toLowerCase();
      const iden = (collab.identificacion || collab['Identificación'] || '').toString().toLowerCase();
      
      const search = searchTerm.toLowerCase();
      return name.includes(search) || email.includes(search) || area.includes(search) || iden.includes(search);
    });
  }, [collaborators, searchTerm]);

  const sendInvitation = (collab) => {
    const userEmail = collab.email || collab['ID (Email)'];
    const userName = collab.nombre || collab['Nombres y apellidos completos'] || 'Colaborador';
    
    const subject = encodeURIComponent('Acción Requerida: Actualización SST');
    const body = encodeURIComponent(
      `Hola ${userName},\n\nTu información sociodemográfica requiere actualización.\n\nAccede aquí: ${window.location.origin}`
    );
    window.location.href = `mailto:${userEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="admin-container" style={{ maxWidth: '100%', padding: '16px', boxSizing: 'border-box' }}>
      {/* Cards de Resumen Compactas */}
      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="stat-card" style={{ padding: '12px 16px' }}>
          <div className="stat-icon blue"><Users size={20} /></div>
          <div className="stat-info">
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Total Colaboradores</span>
            <strong style={{ fontSize: '20px' }}>{stats.total}</strong>
          </div>
        </div>
        <div className="stat-card" style={{ padding: '12px 16px' }}>
          <div className="stat-icon green"><CheckCircle size={20} /></div>
          <div className="stat-info">
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Información al Día</span>
            <strong style={{ fontSize: '20px' }}>{stats.alDia}</strong>
          </div>
        </div>
        <div className="stat-card" style={{ padding: '12px 16px' }}>
          <div className="stat-icon red"><AlertTriangle size={20} /></div>
          <div className="stat-info">
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Pendientes / Vencidos</span>
            <strong style={{ fontSize: '20px' }}>{stats.vencidos}</strong>
          </div>
        </div>
      </div>

      {/* Report Card Principal */}
      <div className="report-card" style={{ background: '#ffffff', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div className="report-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0, color: '#111827' }}>Directorio de Personal</h2>
            <p style={{ fontSize: '12px', margin: '2px 0 0 0', color: '#6b7280' }}>Gestiona y supervisa la actualización de datos SST</p>
          </div>
          
          <div className="search-container" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={16} style={{ position: 'absolute', marginLeft: '12px', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Buscar por nombre, área o documento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '34px', height: '36px', borderRadius: '6px', border: '1px solid #e5e7eb', width: '260px', fontSize: '13px' }}
            />
          </div>
        </div>
        
        {filteredCollaborators.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center', padding: '2rem 1rem', color: '#6b7280' }}>
            <UserX size={36} style={{ marginBottom: '0.5rem', color: '#9ca3af' }} />
            <p style={{ fontSize: '13px' }}>No se encontraron colaboradores que coincidan con la búsqueda.</p>
          </div>
        ) : (
          /* Contenedor responsivo con scroll horizontal elegante */
          <div className="table-responsive" style={{ width: '100%', overflowX: 'auto', border: '1px solid #f3f4f6', borderRadius: '8px' }}>
            <table className="modern-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <tr>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px' }}>Colaborador</th>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px' }}>Identificación</th>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px' }}>Área / Departamento</th>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px' }}>Última Conexión</th>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px' }}>Estado de Datos</th>
                  <th style={{ padding: '10px 14px', fontWeight: '600', color: '#4b5563', fontSize: '12px', textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody style={{ color: '#374151' }}>
                {filteredCollaborators.map((collab, index) => {
                  const fechaRaw = collab.Fecha_Ultima_Actualizacion || collab['Marca temporal'];
                  const status = getStatus(fechaRaw);
                  
                  let fechaMostrar = 'Sin registro';
                  if (fechaRaw) {
                    if (typeof fechaRaw === 'string' && fechaRaw.includes('/')) {
                      const [datePart] = fechaRaw.split(' ');
                      const [day, month, year] = datePart.split('/');
                      const dateObj = new Date(`${year}-${month}-${day}T00:00:00`);
                      if (!isNaN(dateObj.getTime())) {
                        fechaMostrar = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
                      }
                    } else {
                      const dateObj = new Date(fechaRaw);
                      if (!isNaN(dateObj.getTime())) {
                        fechaMostrar = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
                      }
                    }
                  }

                  return (
                    <tr key={collab.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      {/* Celda Colaborador */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                        <div className="user-cell" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="user-avatar" style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e0e7ff', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '11px' }}>
                            {(collab.nombre || collab['Nombres y apellidos completos'])?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div className="user-details" style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                            <span className="name" style={{ fontWeight: '500', color: '#111827', fontSize: '13px' }}>
                              {collab.nombre || collab['Nombres y apellidos completos'] || 'No registrado'}
                            </span>
                            <span className="email" style={{ fontSize: '11px', color: '#6b7280' }}>
                              {collab.email || collab['ID (Email)']}
                            </span>
                          </div>
                        </div>
                      </td>
                      
                      {/* Celda Identificación */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                        <span className="identificacion-text" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: '500', color: '#4b5563', fontSize: '13px' }}>
                          {collab.identificacion || collab['Identificación'] || 'Sin documento'}
                        </span>
                      </td>
                      
                      {/* Celda Área */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                        <span className="area-tag" style={{ fontSize: '12px', background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px', color: '#4b5563' }}>
                          {collab.area || collab['Área / Departamento'] || 'General'}
                        </span>
                      </td>
                      
                      {/* Celda Fecha */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap', color: '#6b7280', fontSize: '12px' }}>
                        <span className="date-text">{fechaMostrar}</span>
                      </td>
                      
                      {/* Celda Estado */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                        <span className={`badge ${status.class}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', padding: '2px 6px', borderRadius: '4px', fontWeight: '500' }}>
                          {status.icon}
                          {status.label}
                        </span>
                      </td>

                      {/* Celda Acciones */}
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap', textAlign: 'right' }}>
                        <button 
                          onClick={() => sendInvitation(collab)} 
                          className="btn-icon-text" 
                          style={{ inlineFlex: 'center', gap: '4px', fontSize: '12px', padding: '4px 10px', height: '28px', borderRadius: '6px', border: '1px solid #e5e7eb', background: '#ffffff', cursor: 'pointer', color: '#374151' }}
                        >
                          <Mail size={12} style={{ marginRight: '4px', display: 'inline', verticalAlign: 'middle' }} />
                          <span style={{ verticalAlign: 'middle' }}>Recordar</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;