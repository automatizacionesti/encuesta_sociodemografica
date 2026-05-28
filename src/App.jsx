import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { LogIn, LogOut, FileText, Users, AlertCircle, CheckCircle2, Clock, Menu, X } from 'lucide-react';
import { getCollaboratorData, updateCollaboratorData, getAllCollaborators } from './services/sheetService';
import SurveyForm from './components/SurveyForm';
import AdminReports from './components/AdminReports';
import UserProfileView from './components/UserProfileView';
import { differenceInDays, parseISO } from 'date-fns';
import './App.css';
import ImagenSociodemograficaUrl from './assets/ImagenSociodemografica.png'; 

function App() {
  const { user, token, login, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState('survey');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [collaboratorData, setCollaboratorData] = useState(null);
  const [allCollaborators, setAllCollaborators] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  // Emails de administradores autorizados
  const admins = ['psanchez@socya.org.co', 'gerencia.pyo@empresa.com', 'bienestar@empresa.com', 'sst@empresa.com'];
  const isAdmin = user && admins.includes(user.email);

  useEffect(() => {
    if (user && token) {
      loadUserData();
      if (isAdmin) loadAllData();
    }
  }, [user, token, isAdmin]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const data = await getCollaboratorData(user.email, token);
      setCollaboratorData(data);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllData = async () => {
    try {
      const data = await getAllCollaborators(token);
      setAllCollaborators(data);
    } catch (error) {
      console.error('Error loading all data:', error);
    }
  };

  const handleSaveSurvey = async (formData) => {
  setIsLoading(true);
  try {
    // 1. Guardar en la nube
    await updateCollaboratorData(user.email, { ...formData, email: user.email }, token);
    
    // 2. Mensaje profesional
    setMessage({ 
      type: 'success', 
      text: '¡Información actualizada! Tu perfil está al día.' 
    });

    // 3. RECUPERAR DATOS FRESCOS (Esto actualiza la burbuja verde de arriba)
    const freshData = await getCollaboratorData(user.email, token);
    setCollaboratorData({...freshData});

    // 4. Auto-ocultar el mensaje después de 4 segundos
    setTimeout(() => setMessage(null), 4000);

    // 5. Opcional: Regresar al primer paso del formulario
    // setStep(1); 

  } catch (error) {
    setMessage({ type: 'error', text: 'No pudimos conectar con el servidor. Intenta de nuevo.' });
  } finally {
    setIsLoading(false);
  }
};

  const getUpdateStatus = () => {
    if (!collaboratorData?.Fecha_Ultima_Actualizacion) return { label: 'Pendiente', class: 'status-danger', icon: <AlertCircle size={20} /> };
    
    const days = differenceInDays(new Date(), parseISO(collaboratorData.Fecha_Ultima_Actualizacion));
    if (days > 365) return { label: 'Vencida', class: 'status-danger', icon: <Clock size={20} /> };
    if (days > 330) return { label: 'Por vencer', class: 'status-warning', icon: <AlertCircle size={20} /> };
    return { label: 'Al día', class: 'status-success', icon: <CheckCircle2 size={20} /> };
  };


  
if (!user) {
  return (
    <div className="login-container">
  <div className="login-card">
    {/* Reemplazamos el logo de archivo de texto por la imagen de equipo circular */}
    <div className="login-logo login-logo-image-container">
      {ImagenSociodemograficaUrl ? (
        <img 
          src={ImagenSociodemograficaUrl} 
          alt="Imagen de Bienestar y SST" 
          className="login-logo-image" 
        />
      ) : (
        // Comentario corregido: Marcador de posición si no hay imagen
        <div className="login-logo-placeholder">Bienestar y SST</div>
      )}
    </div>
    
    {/* Cambiamos el título dinámicamente si está validando */}
    <h1>{token ? 'Verificando sesión...' : 'Bienvenido'}</h1>
    
    <p>
      {token 
        ? 'Estamos validando tus credenciales con Google, un momento por favor.' 
        : 'Portal de Actualización Sociodemográfica. Por favor, inicia sesión con tu cuenta corporativa para continuar.'}
    </p>

    {/* Si no hay token, mostramos el botón. Si hay token, podemos mostrar un spinner */}
    {!token ? (
      <button onClick={() => login()} className="login-button">
        <LogIn size={20} />
        Ingresar con Google
      </button>
    ) : (
      <div className="loading-spinner-simple"></div> 
    )}

    <div className="login-footer">
      © 2026 Departamento de Bienestar y SST
    </div>
  </div>
</div>
  );
}


  const status = getUpdateStatus();

  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="sidebar-header">
          {/* <FileText size={24} /> */}
          <h2>Información Sociodemográfica</h2>
          <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        <ul className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
          <li>
            <button 
              className={activeTab === 'survey' ? 'active' : ''} 
              onClick={() => { setActiveTab('survey'); setIsMenuOpen(false); }}
            >
              <FileText size={20} />
              Mi Información
            </button>
          </li>
          {isAdmin && (
            <li>
              <button 
                className={activeTab === 'admin' ? 'active' : ''} 
                onClick={() => { setActiveTab('admin'); setIsMenuOpen(false); }}
              >
                <Users size={20} />
                Administración
              </button>
            </li>
          )}
        </ul>
        <div className="sidebar-footer">
          <div className="user-info">
            {/* Añadimos referrerPolicy y el símbolo ? para evitar errores */}
            {user?.picture ? (
              <img 
                src={user.picture} 
                alt={user.name} 
                referrerPolicy="no-referrer" 
              />
            ) : (
              <div className="user-avatar-placeholder">
                {user?.name?.charAt(0) || 'U'}
              </div>
            )}
            
            <div className="user-text">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          
          <button onClick={logout} className="logout-button">
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <main 
        className="content" 
        style={{ 
          flex: 1,          
          minWidth: 0,      
          maxWidth: '100%',  
          overflowX: 'hidden' 
        }}
      >
        <header className="content-header">
          <div className="header-main">
            <h1>Hola, {user.given_name}</h1>
            <p>Portal sociodemográfico para el bienestar y seguridad laboral.</p>
          </div>
          <div className={`header-status ${status.class}`}>
            {status.icon}
            <span>Información {status.label}</span>
          </div>
        </header>

        {message && (
          <div className={`alert-toast ${message.type === 'error' ? 'error' : ''}`}>
            {message.type === 'success' ? (
              <CheckCircle2 size={24} color="#10b981" />
            ) : (
              <AlertCircle size={24} color="#ef4444" />
            )}
            <p>{message.text}</p>
          </div>
        )}

        {activeTab === 'survey' ? (
            <div className="card">
              {/* CABECERA DINÁMICA */}
                {/* CABECERA DINÁMICA - Forzada con estilos en línea */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    width: '100%', 
                    marginBottom: '24px', 
                    gap: '16px',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ flex: '1', minWidth: '0' }}>
                      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px 0' }}>
                        {isEditing ? 'Actualiza tus datos personales' : 'Tu Perfil Sociodemográfico'}
                      </h3>
                      <p className="card-desc" style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                        {isEditing 
                          ? 'Completa los 5 pasos para mantener tu información al día.' 
                          : 'Resumen de tu información registrada en el sistema.'}
                      </p>
                    </div>
                    
                    {/* Botón para alternar entre ver y editar */}
                    {!isLoading && collaboratorData && (
                      <div style={{ flexShrink: 0 }}>
                        <button 
                          onClick={() => setIsEditing(!isEditing)} 
                          className={isEditing ? "btn-secondary" : "btn-primary"}
                          style={{ 
                            padding: '10px 20px', 
                            borderRadius: '8px', 
                            cursor: 'pointer', 
                            whiteSpace: 'nowrap',
                            fontWeight: '600',
                            fontSize: '14px',
                            display: 'block'
                          }}
                        >
                          {isEditing ? 'Volver al Perfil' : '✏️ Actualizar Información'}
                        </button>
                      </div>
                    )}
                  </div>

              {/* CONTENIDO DINÁMICO */}
              {isEditing ? (
                <SurveyForm 
                  key={collaboratorData?.Fecha_Ultima_Actualizacion || 'new-form'} 
                  initialData={collaboratorData} 
                  onSave={(data) => {
                    handleSaveSurvey(data);
                    setIsEditing(false); // Al guardar con éxito, vuelve a la vista de perfil
                  }} 
                  isLoading={isLoading} 
                />
              ) : (
                <UserProfileView data={collaboratorData} isLoading={isLoading} />
              )}
            </div>
          ) : (
            <AdminReports collaborators={allCollaborators} />
          )}
      </main>
    </div>
  );
}

export default App;
