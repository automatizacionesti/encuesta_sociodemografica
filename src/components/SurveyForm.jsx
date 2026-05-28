import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Save, ChevronRight, ChevronLeft, User, Users, Heart, 
  GraduationCap, DollarSign, Home, AlertCircle, HeartPlus,
  Bus,Edit2,Trash2 ,
  Check
} from 'lucide-react';

const SurveyForm = ({ initialData, onSave, isLoading }) => {
  // --- ESTADOS PARA LA API DE COLOMBIA ---
  const [departamentos, setDepartamentos] = useState([]);
  const [municipiosResidencia, setMunicipiosResidencia] = useState([]);
  const [municipiosLaboral, setMunicipiosLaboral] = useState([]);
  const [loadingCities, setLoadingCities] = useState({ res: false, lab: false });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentFamiliar, setCurrentFamiliar] = useState({
    parentesco: '', Fecha_Nacimiento: '', estudia: 'No', nivel: ''
  });
  const [editIndex, setEditIndex] = useState(null); 

  const [step, setStep] = useState(1);

  // Estados para el Modal de Mascotas
const [isMascotaModalOpen, setIsMascotaModalOpen] = useState(false);
const [currentMascota, setCurrentMascota] = useState({
  nombre: '', especie: '', otra_especie: '', edad: '', esterilizado: 'No'
});
const [editMascotaIndex, setEditMascotaIndex] = useState(null);
// Estados para el Modal de Hijos
const [isHijoModalOpen, setIsHijoModalOpen] = useState(false);
const [editHijoIndex, setEditHijoIndex] = useState(null);
const [currentHijo, setCurrentHijo] = useState({
  nombre: '',
  fecha_nacimiento: '',
  edad: '',
  estudia: 'No',
  nivel: 'Ninguno'
});

const abrirMascotaModal = (index = null) => {
  if (index !== null) {
    setCurrentMascota(formData.detalle_mascotas[index]);
    setEditMascotaIndex(index);
  } else {
    setCurrentMascota({ nombre: '', especie: '', otra_especie: '', edad: '', esterilizado: 'No' });
    setEditMascotaIndex(null);
  }
  setIsMascotaModalOpen(true);
};

const guardarMascota = () => {
  if (!currentMascota.nombre || !currentMascota.especie) {
    alert("Nombre y especie son obligatorios");
    return;
  }
  let nuevasMascotas = [...formData.detalle_mascotas];
  if (editMascotaIndex !== null) {
    nuevasMascotas[editMascotaIndex] = { ...currentMascota };
  } else {
    nuevasMascotas.push({ ...currentMascota });
  }
  setFormData(prev => ({ ...prev, detalle_mascotas: nuevasMascotas }));
  setIsMascotaModalOpen(false);
};

const eliminarMascota = (index) => {
  if (window.confirm("¿Eliminar esta mascota?")) {
    const nuevas = formData.detalle_mascotas.filter((_, i) => i !== index);
    setFormData({ ...formData, detalle_mascotas: nuevas });
  }
};


// Función para abrir el modal de hijos
const abrirHijoModal = (index = null) => {
  if (index !== null) {
    setEditHijoIndex(index);
    setCurrentHijo({ ...formData.detalle_hijos[index] });
  } else {
    setEditHijoIndex(null);
    setCurrentHijo({
      nombre: '',
      fecha_nacimiento: '',
      edad: '',
      estudia: 'No',
      nivel: 'Ninguno'
    });
  }
  setIsHijoModalOpen(true);
};

// Función para guardar o actualizar el hijo
const guardarHijo = () => {
  if (!currentHijo.nombre.trim() || !currentHijo.fecha_nacimiento || !currentHijo.genero) {
    alert("Por favor, complete los campos obligatorios (Nombre, Fecha de Nacimiento y Género).");
    return;
  }

  let nuevosHijos = [...(formData.detalle_hijos || [])];

  if (editHijoIndex !== null) {
    nuevosHijos[editHijoIndex] = currentHijo;
  } else {
    nuevosHijos.push(currentHijo);
  }

  // --- AUTOMATIZACIÓN DE LOS CONTADORES ---
  const conteoHombres = nuevosHijos.filter(h => h.genero === 'Masculino').length;
  const conteoMujeres = nuevosHijos.filter(h => h.genero === 'Femenino').length;

  setFormData(prev => ({ 
    ...prev, 
    detalle_hijos: nuevosHijos,
    hijos_hombres: conteoHombres, // Actualiza el campo numérico del formData
    hijos_mujeres: conteoMujeres  // Actualiza el campo numérico del formData
  }));
  
  setIsHijoModalOpen(false);
};

// Función para eliminar un hijo (esta la usará el botón de tu tabla)
const eliminarHijo = (index) => {
  const nuevosHijos = formData.detalle_hijos.filter((_, idx) => idx !== index);
  
  const conteoHombres = nuevosHijos.filter(h => h.genero === 'Masculino').length;
  const conteoMujeres = nuevosHijos.filter(h => h.genero === 'Femenino').length;

  setFormData({ 
    ...formData, 
    detalle_hijos: nuevosHijos,
    hijos_hombres: conteoHombres,
    hijos_mujeres: conteoMujeres
  });
};




  // ESTADO PRINCIPAL DEL FORMULARIO
  const [formData, setFormData] = useState({
  // Sección 1: Básica e Identificación
    autorizacion: 'Acepto',
    nombre: '', 
    identificacion: '', 
    tipo_doc: 'Cédula de ciudadanía', 
  
    depto_residencia: '', 
    residencia: '', // ciudad residencia
    depto_laboral: '', 
    laboral_ciudad: '', // ciudad laboral
    // ---------------------
    
    // Sección 2: Biodiversidad e Inclusión 
    identidad_genero: '',
    orientacion_sexual: '', 
    etnia: 'Ninguna',
    religion: '',
    discapacidad_propia: 'Ninguna',
    cargo_discapacidad: 'No', 

    // Sección 3: Núcleo Familiar y Salud
    estado_civil: 'Soltero', 
    personas_vive: 0, 
    tiene_mascotas: 'No',
    detalle_mascotas: [],
    tiene_hijos: 'No',
    hijos_hombres: 0, 
    hijos_mujeres: 0, 
    detalle_hijos: [], 

    // LA CLAVE: Aquí va toda la información que viajará a la hoja "Detalle_Familia"
    familiares: [],
    afecciones_salud: [],
    situaciones_familiares: [],
    cubrimiento_salud: 'No',
    red_apoyo: 'No',
    emergencia_nombre: '',
    emergencia_tel: '',
    emergencia_parentesco: '',

    // Sección 4: Educación y Finanzas
    ultimo_nivel: '', 
    titulos: '', 
    estudia_actualmente: 'No', 
    titulos_proximos: '',
    ingresos: '', 
    responsable_economia: 'Sí', 
    destino_ingresos: [], 
    egresos_superan: 'No', 
    ahorra: 'No', 
    propósito_ahorro: [], 
    emprendimiento: 'No',

    // Sección 5: Vivienda y Estilo de Vida
    tipo_vivienda: '', 
    direccion: '', 
    estrato: '', 
    servicios_faltantes: [],
    riesgos_vivienda: [], 
    mejoramiento_vivienda: [],
    transporte_propio: 'No', 
    tipo_vehiculo: 'No aplica', 
    transporte_trabajo: '',
    conduce_por_cargo: 'No aplica', 
    tiempo_libre: ''
  });

  // 1. CARGAR DEPARTAMENTOS AL INICIAR
  useEffect(() => {
    const fetchDeptos = async () => {
      try {
        const res = await axios.get('https://api-colombia.com/api/v1/Department');
        setDepartamentos(res.data.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (err) { console.error("Error API Deptos", err); }
    };
    fetchDeptos();
  }, []);

  // 2. CARGAR CIUDADES DE RESIDENCIA
  useEffect(() => {
    const fetchCitiesRes = async () => {
      const depto = departamentos.find(d => d.name === formData.depto_residencia);
      if (!depto) return;
      setLoadingCities(prev => ({...prev, res: true}));
      try {
        const res = await axios.get(`https://api-colombia.com/api/v1/Department/${depto.id}/cities`);
        setMunicipiosResidencia(res.data.sort((a, b) => a.name.localeCompare(b.name)));
      } finally { setLoadingCities(prev => ({...prev, res: false})); }
    };
    fetchCitiesRes();
  }, [formData.depto_residencia, departamentos]);

  // 3. CARGAR CIUDADES LABORALES
  useEffect(() => { 
    const fetchCitiesLab = async () => {
      const depto = departamentos.find(d => d.name === formData.depto_laboral);
      if (!depto) return;
      setLoadingCities(prev => ({...prev, lab: true}));
      try {
        const res = await axios.get(`https://api-colombia.com/api/v1/Department/${depto.id}/cities`);
        setMunicipiosLaboral(res.data.sort((a, b) => a.name.localeCompare(b.name)));
      } finally { setLoadingCities(prev => ({...prev, lab: false})); }
    };
    fetchCitiesLab();
  }, [formData.depto_laboral, departamentos]);

  useEffect(() => {
    if (initialData) setFormData(prev => ({ ...prev, ...initialData }));
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
  const { name, value, checked } = e.target;
  
  setFormData(prev => {
    // ESTA LÍNEA ES LA CLAVE:
    // Si lo que hay en el estado es un STRING, lo convertimos en ARRAY primero.
    const currentVal = prev[name];
    const currentArray = Array.isArray(currentVal) 
      ? currentVal 
      : (typeof currentVal === 'string' && currentVal.length > 0 ? currentVal.split(', ') : []);

    if (checked) {
      // Evitamos duplicados con el Set
      const newArray = [...new Set([...currentArray, value])];
      return { ...prev, [name]: newArray };
    } else {
      return { ...prev, [name]: currentArray.filter(item => item !== value) };
    }
  });
};


  const abrirModal = (index = null) => {
  if (index !== null) {
    setCurrentFamiliar(formData.familiares[index]);
    setEditIndex(index);
  } else {
    setCurrentFamiliar({ parentesco: '', fecha_nacimiento: '', estudia: 'No', nivel: '' });
    setEditIndex(null);
  }
  setIsModalOpen(true);
};

const guardarFamiliar = () => {
  if (!currentFamiliar.parentesco || !currentFamiliar.fecha_nacimiento) {
    alert("Por favor completa los campos obligatorios");
    return;
  }

  let nuevosFamiliares = [...formData.familiares];
  
  if (editIndex !== null) {
    nuevosFamiliares[editIndex] = { ...currentFamiliar };
  } else {
    nuevosFamiliares.push({ ...currentFamiliar });
  }

  setFormData(prev => ({ 
    ...prev, 
    familiares: nuevosFamiliares 
  }));

  setIsModalOpen(false);
  setEditIndex(null); 
  
  // IMPORTANTE: Resetear con los valores iniciales por defecto
  setCurrentFamiliar({
    parentesco: '',
    fecha_nacimiento: '',
    estudia: 'No',
    nivel: 'Ninguno' // Asegúrate que 'Ninguno' exista en las opciones del select
  });
};

const eliminarFamiliar = (index) => {
  const nuevosFamiliares = formData.familiares.filter((_, i) => i !== index);
  setFormData({ ...formData, familiares: nuevosFamiliares });
};

const calcularEdadExacta = (fechaNacimiento) => {
  if (!fechaNacimiento) return "";
  
  const hoy = new Date();
  const cumple = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - cumple.getFullYear();
  const mes = hoy.getMonth() - cumple.getMonth();

  // Ajuste por si aún no ha llegado el día del cumpleaños este año
  if (mes < 0 || (mes === 0 && hoy.getDate() < cumple.getDate())) {
    edad--;
  }

  return edad >= 0 ? edad : 0;
};

const handleNext = () => {
  // Si estamos en el paso de residencia (asumiendo que es el paso 2, por ejemplo)
  if (step === 1) {
    if (!formData.depto_residencia || !formData.residencia) {
      alert("Por favor, completa los campos obligatorios 📍");
      return; // Bloqueamos el avance
    }
  }
  
  // Si pasa las validaciones, avanzamos
  setStep(step + 1);
};


useEffect(() => {
  // Buscamos el contenedor de los pasos (el stepper) que está arriba del todo
  const stepper = document.querySelector('.multi-step-form');
  
  if (stepper) {
    // Le dice al navegador que mueva la pantalla hasta que el stepper sea visible
    stepper.scrollIntoView({
      behavior: 'smooth',
      block: 'start' 
    });
  } else {
    // Respaldo absoluto por si falla el querySelector
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}, [step]); 


  const sections = [
    { id: 1, label: 'Básica', icon: <User size={18} /> },
    { id: 2, label: 'Biodiversidad e inclusión', icon: <Heart size={18} /> },
    { id: 3, label: 'Familia', icon: <Users size={18} /> },
    { id: 4, label: 'Salud', icon: <HeartPlus size={18} /> },
    { id: 5, label: 'Educación', icon: <GraduationCap size={18} /> },
    { id: 6, label: 'Finanzas', icon: <DollarSign size={18} /> },
    { id: 7, label: 'Vivienda', icon: <Home size={18} /> },
    { id: 8, label: 'Movilidad y Ocio', icon: <Bus size={18} /> }
  ];

  return (
     <div className="multi-step-form">
      <div className="stepper-container">
      {sections.map((s) => (
        <div 
          key={s.id} 
          className={`step-item ${step === s.id ? 'active' : ''} ${step > s.id ? 'completed' : ''}`}
        >
          <div className="step-icon">
            {step > s.id ? <Check size={16} /> : s.icon}
          </div>
          <span className="step-label">{s.label}</span>
        </div>
      ))}
    </div>

      <form className="survey-form" onSubmit={(e) => e.preventDefault()}>
        
      {/* PASO 1: BÁSICA  */}
        {step === 1 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Información General</h3>
              <p className="section-subtitle">Por favor, ingresa tus datos básicos tal como aparecen en tu documento de identidad.</p>
            </div>

            {/* Tarjeta 1: Autorización de Datos */}
            <div className="form-card" style={{ borderLeft: '6px solid #1a73e8' }}>
              <label className="option-item">
                <input 
                  type="checkbox" 
                  checked={formData.autorizacion === 'Acepto'} 
                  onChange={(e) => setFormData({...formData, autorizacion: e.target.checked ? 'Acepto' : 'No'})} 
                />
                <span style={{ fontSize: '14px', lineHeight: '1.5' }}>
                  Autorizo el tratamiento de mis datos personales según la política de la Fundación SOCYA. *
                </span>
              </label>
            </div>

            {/* Tarjeta 2: Identidad */}
            <div className="form-card">
              <div className="form-grid-card">
                <div className="form-group full-width">
                  <label className="card-label">Nombre Completo *</label>
                  <input 
                    type="text" 
                    name="nombre" 
                    className="input-field"
                    value={formData.nombre} 
                    onChange={handleChange} 
                    placeholder="Como aparece en su documento" 
                  />
                </div>

                <div className="form-group">
                  <label className="card-label">Tipo de Documento *</label>
                  <select name="tipo_doc" className="input-field" value={formData.tipo_doc} onChange={handleChange}>
                    <option value="Cédula de ciudadanía">Cédula de ciudadanía</option>
                    <option value="Cédula de extranjería">Cédula de extranjería</option>
                    <option value="Permiso especial de permanencia">Permiso especial de permanencia</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="card-label">Número de Identificación *</label>
                  <input 
                    type="text" 
                    name="identificacion" 
                    className="input-field"
                    value={formData.identificacion} 
                    onChange={handleChange} 
                    placeholder="Sin puntos ni comas" 
                  />
                </div>
              </div>
            </div>

            {/* Tarjeta 3: Ubicación de Residencia */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                📍 Lugar de Residencia
              </h4>
              <div className="form-grid-card">
                <div className="form-group">
                  <label className="card-label">Departamento *</label>
                  <select name="depto_residencia" className="input-field" value={formData.depto_residencia} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    {departamentos.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="card-label">Ciudad *</label>
                  <select 
                    name="residencia" 
                    className="input-field"
                    value={formData.residencia} 
                    onChange={handleChange}
                    disabled={!formData.depto_residencia || loadingCities.res}
                  >
                    <option value="">{loadingCities.res ? 'Cargando...' : 'Seleccione Ciudad...'}</option>
                    {municipiosResidencia.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Tarjeta 4: Ubicación Laboral */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                💼 Ubicación Laboral (Sitio de trabajo)
              </h4>
              <div className="form-grid-card">
                <div className="form-group">
                  <label className="card-label">Departamento Laboral *</label>
                  <select name="depto_laboral" className="input-field" value={formData.depto_laboral} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    {departamentos.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="card-label">Ciudad Laboral *</label>
                  <select 
                    name="laboral_ciudad" 
                    className="input-field"
                    value={formData.laboral_ciudad} 
                    onChange={handleChange}
                    disabled={!formData.depto_laboral || loadingCities.lab}
                  >
                    <option value="">{loadingCities.lab ? 'Cargando...' : 'Seleccione Ciudad...'}</option>
                    {municipiosLaboral.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
          )}

      {/* PASO 2: BIODIVERSIDAD E INCLUSIÓN */}
        {step === 2 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Biodiversidad e Inclusión</h3>
              <p className="section-subtitle">Valoramos la diversidad para construir un entorno más inclusivo.</p>
            </div>

        {/* Bloque 1: Identidad y Orientación */}
        <div className="form-card">
          <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
          📒 Identidad y Orientación
          </h4>
          <div className="form-grid-card">
            <div className="form-group">
              <label className="card-label">Género *</label>
              <select name="genero" className="input-field" value={formData.genero} onChange={handleChange}>
                <option value="">Seleccione...</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Transgénero">Transgénero</option>
                <option value="No binario">No binario</option>
                <option value="Prefiero no decirlo">Prefiero no decirlo</option>
              </select>
            </div>

            <div className="form-group">
              <div className="label-with-tooltip">
                <label className="card-label">
                  Orientación Sexual *
                </label>

                <div className="tooltip-container">
                  <button
                    type="button"
                    className="info-button"
                  >
                    ⓘ
                  </button>

                  <div className="custom-tooltip">
                    <strong>Bisexual:</strong> atracción hacia el mismo sexo o sexo contrario.
                    <br /><br />

                    <strong>Pansexual:</strong> atracción hacia otras personas independientemente
                    del sexo, género o identidad de género.
                    <br /><br />

                    <strong>Asexual:</strong> no desean contacto sexual total o parcialmente.
                  </div>
                </div>
              </div>

              <select
                name="orientacion"
                className="input-field"
                value={formData.orientacion}
                onChange={handleChange}
              >
                <option value="">Seleccione...</option>
                <option value="Heterosexual">Heterosexual</option>
                <option value="Homosexual">Homosexual</option>
                <option value="Bisexual">Bisexual</option>
                <option value="Pansexual">Pansexual</option>
                <option value="Asexual">Asexual</option>
              </select>
            </div>
          </div>
       

        {/* Bloque 2: Pertenencia y Creencias */}
        
          <div className="form-grid-card">
            <div className="form-group">
              <label className="card-label">Etnia *</label>
              <select name="etnia" className="input-field" value={formData.etnia} onChange={handleChange}>
                <option value="">Seleccione...</option>
                <option value="Indígena">Indígena</option>
                <option value="Rom o Gitana">Rom o Gitana</option>
                <option value="Afro">Afro</option>
                <option value="Raizal">Raizal</option>
                <option value="Ninguna">Ninguna</option>
              </select>
            </div>

            <div className="form-group">
              <label className="card-label">Religión o Creencia *</label>
              <select name="religion" className="input-field" value={formData.religion} onChange={handleChange}>
                <option value="">Seleccione...</option>
                <option value="Católica">Católica</option>
                <option value="Cristiana">Cristiana</option>
                <option value="Evangélica">Evangélica</option>
                <option value="Testigos de Jehová">Testigos de Jehová</option>
                <option value="Budista">Budista</option>
                <option value="Judía">Judía</option>
                <option value="Musulmana">Musulmana</option>
                <option value="Ateo">Ateo</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
          </div>
        

          {/* Bloque 3: Capacidades Diversas */}
          
            <div className="form-grid-card">
              <div className="form-group">
                <label className="card-label">¿Tienes alguna discapacidad? *</label>
                <select 
                  name="discapacidad_propia" 
                  className="input-field"
                  value={formData.discapacidad_propia} 
                  onChange={handleChange}
                >
                  <option value="Ninguna">Ninguna</option>
                  <option value="Visual">Visual</option>
                  <option value="Auditiva">Auditiva</option>
                  <option value="Intelectual">Intelectual</option>
                  <option value="Física">Física</option>
                  <option value="Psicosocial (mental)">Psicosocial (mental)</option>
                  <option value="Múltiple">Múltiple</option>
                </select>
              </div>

              <div className="form-group">
                <label className="card-label">¿Tienes personas a cargo con discapacidad? *</label>
                <select name="cargo_discapacidad" className="input-field" value={formData.cargo_discapacidad} onChange={handleChange}>
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                </select>
              </div>

            <div className="form-group">
                <label className="card-label">Estado civil *</label>
                <select 
                    name="estado_civil" 
                    className="input-field"
                    value={formData.estado_civil} 
                    onChange={handleChange}
                  >
                    {/* Usa valores simples sin paréntesis para evitar errores de coincidencia */}
                    <option value="Soltero">Soltero(a)</option>
                    <option value="Casado">Casado(a)</option>
                    <option value="Divorciado">Divorciado(a)</option>
                    <option value="Viudo">Viudo(a)</option>
                    <option value="Union Libre">Unión Libre</option>
                  </select>
              </div>
            </div>


          </div>
        </div>
        )}

      {/* PASO 3: FAMILIA */} 
        {step === 3 && (
          <div className="form-section animate-fade-in">
            {/* Encabezado Principal */}
            <div className="header-container">
              <div>
                <h3 className="section-title">Composición Familiar</h3>
                <p className="section-subtitle">Agrega a tus familiares, hijos y situaciones del entorno hogar.</p>
              </div>
            </div>  

                    {/* CARDA 1: SECCIÓN EXCLUSIVA DE HIJOS */}
                    <div className="form-card animate-fade-in" style={{ marginTop: '15px' }}>
                      <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                        👶 Información sobre Hijos
                      </h4>
                      
                      <div style={{ marginBottom: '20px' }}>
                        <label className="card-label" style={{ display: 'block', marginBottom: '8px' }}>¿Tienes hijos? *</label>
                        <select 
                          name="tiene_hijos" 
                          className="input-field" 
                          value={formData.tiene_hijos} 
                          onChange={handleChange}
                        >
                          <option value="No">No</option>
                          <option value="Sí">Sí</option>
                        </select>
                      </div>
        
                      {formData.tiene_hijos === 'Sí' && (
                        <div className="table-container" style={{ marginTop: '15px', borderTop: '1px dashed #eee', paddingTop: '15px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <label className="card-label" style={{ marginBottom: '0' }}>Listado de Hijos registrados</label>
                            <button 
                              type="button" 
                              onClick={() => abrirHijoModal()} // <--- Nueva función de modal para tus Hijos
                              className="btn-add-small"
                              style={{ 
                                backgroundColor: '#1a73e8', color: 'white', padding: '8px 16px', borderRadius: '20px', 
                                fontSize: '13px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', 
                                gap: '5px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
                              }}
                            >
                              <span>+</span> Agregar Hijo
                            </button>
                          </div>
        
                          <table className="tabla-custom" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                            <thead>
                              <tr style={{ backgroundColor: '#f1f3f4', textAlign: 'left' }}>
                                <th style={{ padding: '12px' }}>Nombre completo</th>
                                <th style={{ padding: '12px' }}>Edad</th>
                                <th style={{ padding: '12px' }}>Estudia</th>
                                <th style={{ padding: '12px' }}>Nivel Educativo</th>
                                <th className="text-center" style={{ padding: '12px' }}>Acciones</th>
                              </tr>
                            </thead>
                            <tbody>
                              {formData.detalle_hijos && formData.detalle_hijos.length > 0 ? (
                                formData.detalle_hijos.map((hijo, idx) => (
                                  <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '12px' }}><strong>{hijo.nombre}</strong></td>
                                    <td style={{ padding: '12px' }}>{hijo.edad} años</td>
                                    <td style={{ padding: '12px' }}>{hijo.estudia}</td>
                                    <td style={{ padding: '12px' }}>{hijo.nivel || 'N/A'}</td>
                                    <td style={{ padding: '12px' }}>
                                      <button type="button" onClick={() => abrirHijoModal(idx)} style={{ color: '#1a73e8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500', marginRight: '10px' }}>Editar</button>
                                      <button type="button" onClick={() => eliminarHijo(idx)} style={{ color: '#d93025', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}>Eliminar</button>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#70757a', fontStyle: 'italic' }}>
                                    No has registrado hijos. Haz clic en "+ Agregar Hijo".
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

            {/* CARDA 2: INTEGRANTES DEL HOGAR (Otros familiares) */}
            <div className="form-card animate-fade-in" style={{ marginTop: '15px' }}>
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                📋 Integrantes del Hogar
              </h4>
              <p style={{ fontSize: '13px', color: '#70757a', marginTop: '-10px', marginBottom: '15px' }}>
                Registra los familiares con los que convives actualmente (ej: Cónyuge, Padres, Hermanos), **excluyendo a tus hijos**.
              </p>

              <div className="table-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <label className="card-label" style={{ marginBottom: '0' }}>Listado de Integrantes</label>
                  <button 
                    type="button" 
                    onClick={() => abrirModal()} // Abre tu modal actual de familiares
                    className="btn-add-small"
                    style={{ 
                      backgroundColor: '#1a73e8', color: 'white', padding: '8px 16px', borderRadius: '20px', 
                      fontSize: '13px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', 
                      gap: '5px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
                    }}
                  >
                    <span>+</span> Agregar Integrante
                  </button>
                </div>

                <table className="tabla-custom" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f3f4', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Parentesco</th>
                      <th style={{ padding: '12px' }}>Edad</th>
                      <th style={{ padding: '12px' }}>Estudia</th>
                      <th style={{ padding: '12px' }}>Nivel</th>
                      <th className="text-center" style={{ padding: '12px' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.familiares.length > 0 ? (
                      formData.familiares.map((fam, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '12px' }}>{fam.parentesco}</td>
                          <td style={{ padding: '12px' }}>{calcularEdadExacta(fam.fecha_nacimiento)}</td>
                          <td style={{ padding: '12px' }}>{fam.estudia}</td>
                          <td style={{ padding: '12px' }}>{fam.nivel || 'N/A'}</td>
                          <td style={{ padding: '12px' }}>
                            <button type="button" onClick={() => abrirModal(index)} style={{ color: '#1a73e8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500', marginRight: '10px' }}>Editar</button>
                            <button type="button" onClick={() => eliminarFamiliar(index)} style={{ color: '#d93025', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}>Eliminar</button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#70757a', fontStyle: 'italic' }}>
                          No has registrado otros integrantes en el hogar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>


            {/* CARDA 3: SUBSECCIÓN DE MASCOTAS */}
            <div className="form-card animate-fade-in" style={{ marginTop: '15px' }}>
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🐾 Mascotas en el Hogar
              </h4>
              <label className="card-label">¿Tienes mascotas? *</label>
              <select name="tiene_mascotas" className="input-field" value={formData.tiene_mascotas} onChange={handleChange}>
                <option value="No">No</option>
                <option value="Sí">Sí</option>
              </select>
          
              {formData.tiene_mascotas === 'Sí' && (
                <div style={{ marginTop: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', color: '#5f6368' }}>📋 Listado de Mascotas</h4>
                    <button type="button" onClick={() => abrirMascotaModal()} className="btn-add-small" style={{ marginBottom: '15px' }}>
                      + Agregar
                    </button>
                  </div>

                  {formData.detalle_mascotas.length > 0 ? (
                    <table className="tabla-custom">
                      <thead>
                        <tr>
                          <th>Nombre</th>
                          <th>Especie</th>
                          <th>Edad</th>
                          <th>Esterilizado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.detalle_mascotas.map((m, idx) => (
                          <tr key={idx}>
                            <td><strong>{m.nombre}</strong></td>
                            <td>{m.especie === 'Otro' ? m.otra_especie : m.especie}</td>
                            <td>{m.edad}</td>
                            <td>{m.esterilizado}</td>
                            <td>
                              <div className="actions-cell">
                                <button type="button" onClick={() => abrirMascotaModal(idx)} className="btn-table-edit">Editar</button>
                                <button type="button" onClick={() => eliminarMascota(idx)} className="btn-table-delete">Eliminar</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p style={{ textAlign: 'center', color: '#999', fontSize: '13px', marginTop: '10px' }}>No hay mascotas registradas.</p>
                  )}
                </div>
              )}
            </div>

            {/* CARDA 4: SITUACIONES FAMILIARES */}
            <div className="form-card" style={{ background: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #ddd', marginTop: '20px' }}>
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                ⚠️ Situaciones Familiares
              </h4>
              <label className="input-label" style={{ fontWeight: 'bold', display: 'block', marginBottom: '15px' }}>
                ¿Cuáles de las siguientes situaciones están presentes en tu vida familiar?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  "Deudas", "Problemas de conducta de los hijos", "Dificultades económicas", 
                  "Desempleo de algún miembro de su familia", "Separación - divorcio", 
                  "Dificultades en el relacionamiento y/o convivencia familiar", 
                  "Violencia Intrafamiliar", "Adicciones, al licor, juegos, tabaquismo, etc.", 
                  "Enfermedad grave de algún miembro de la familia", 
                  "Enfermedad de salud mental de algún miembro de la familia", 
                  "Discapacidad médica o adquirida de algún miembro del hogar", "Ninguna"
                ].map((situacion) => (
                  <label key={situacion} className='option-item'>
                    <input 
                      type="checkbox" 
                      checked={formData.situaciones_familiares?.includes(situacion)} 
                      onChange={(e) => {
                        const actual = formData.situaciones_familiares || [];
                        const nuevo = e.target.checked 
                          ? [...actual, situacion] 
                          : actual.filter(s => s !== situacion);
                        setFormData({...formData, situaciones_familiares: nuevo});
                      }}
                    />
                    <span>{situacion}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

      {/* PASO 4: SALUD Y CONTACTO */}
        {step === 4 && (
          <div className="form-section animate-fade-in">
            <div className="header-container" style={{ marginBottom: '20px' }}>
              <h3 className="section-title">Salud y Bienestar</h3>
              <p className="section-subtitle">Toda la información proporcionada es estrictamente confidencial.</p>
            </div>

            {/* Bloque 1: Cubrimiento de Salud */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🏥 Cubrimiento de Salud</h4>
              <label className="input-label" style={{ fontWeight: 'bold', display: 'block', marginBottom: '12px' }}>
                Todos los miembros de tu hogar tienen cubrimiento en salud (EPS, Sisbén o póliza de salud) *
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {['Sí', 'No'].map((opcion) => (
                  <label key={opcion} className="option-item">
                    <input 
                      type="radio" 
                      name="cubrimiento_salud" 
                      value={opcion} 
                      checked={formData.cubrimiento_salud === opcion} 
                      onChange={handleChange} 
                    />
                    <span>{opcion}</span>
                  </label>
                ))}
              </div>

            {/* Bloque 2: Afecciones de Salud (Checkboxes) */}
              <label className="card-label" style={{ fontWeight: 'bold', display: 'block', marginBottom: '12px', marginTop: '20px' }}>
                ¿Tienes alguna de las siguientes afecciones de salud?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  "Cardiovascular", "Respiratoria", "Digestiva", "Neurológica", "Endocrina", 
                  "Musculoesquelética", "Hematológica", "Dermatológica", "Renal", "Vista", 
                  "Auditiva", "Salud mental", "Ninguna"
                ].map((item) => (
                  <label key={item} className='option-item'>
                    <input 
                      type="checkbox" 
                      checked={formData.afecciones_salud?.includes(item)} 
                      onChange={(e) => {
                        const actual = formData.afecciones_salud || [];
                        const nuevo = e.target.checked 
                          ? [...actual, item] 
                          : actual.filter(i => i !== item);
                        setFormData({...formData, afecciones_salud: nuevo});
                      }}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Bloque 3: Red de Apoyo */}
            <div className="form-card" style={{ background: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '20px' }}>
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🤝 Red de Apoyo
              </h4>
              <label className="input-label" style={{ fontWeight: 'bold', display: 'block', marginBottom: '12px' }}>
                ¿Cuentas con una red de apoyo (personas que te apoyen emocional o económicamente)? *
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {['Sí', 'No'].map((opcion) => (
                  <label key={opcion} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="red_apoyo" 
                      value={opcion} 
                      checked={formData.red_apoyo === opcion} 
                      onChange={handleChange} 
                    />
                    <span>{opcion}</span>
                  </label>
                ))}
              </div>
         

            {/* Bloque 4: Contacto de Emergencia */}
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginTop: '20px' }}>
                Contacto de Emergencia
              </h4>
              
              <div className="form-grid-card">
                <div className="form-group">
                  <label className="card-label">Nombre completo *</label>
                  <input 
                    type="text" 
                    name="emergencia_nombre" 
                    className="input-field" 
                    value={formData.emergencia_nombre} 
                    onChange={handleChange} 
                    placeholder="Tu respuesta"
                  />
                </div>

                <div className="form-group">
                  <label className="card-label">Teléfono de contacto *</label>
                  <input 
                    type="tel" 
                    name="emergencia_tel" 
                    className="input-field" 
                    value={formData.emergencia_tel} 
                    onChange={handleChange} 
                    placeholder="Tu respuesta"
                  />
                </div>

                <div className="form-group full-width">
                  <label className="card-label">Parentesco *</label>
                  <input 
                    type="text" 
                    name="emergencia_parentesco" 
                    className="input-field" 
                    value={formData.emergencia_parentesco} 
                    onChange={handleChange} 
                    placeholder="Ej: Esposa, Madre, Hermano..."
                  />
                </div>
              </div>
            </div>

          </div>
        )}

      {/* PASO 5: EDUCACIÓN */}
        {step === 5 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Formación Académica</h3>
            </div>

            {/* Último nivel aprobado */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
            🎓 Tu Trayectoria Educativa
              </h4>
              <label className="card-label">Selecciona el último nivel académico que hayas aprobado *</label>
              <select 
                name="ultimo_nivel" 
                className="input-field" 
                value={formData.ultimo_nivel} 
                onChange={handleChange}
              >
                <option value="">Seleccione...</option>
                <option value="Bachillerato">Bachillerato</option>
                <option value="Técnico">Técnico</option>
                <option value="Tecnología">Tecnología</option>
                <option value="Pregrado">Pregrado</option>
                <option value="Posgrado">Posgrado</option>
              </select>
           

            {/* Títulos obtenidos */}
            
              <label className="card-label" style={{marginTop:'20px'}}>Indica los títulos obtenidos (Técnicos, Pregrados, etc.)</label>
              <textarea 
                name="titulos" 
                className="input-field" 
                value={formData.titulos} 
                onChange={handleChange} 
                placeholder="Tu respuesta"
                rows="1"
              />
           

            {/* Nivel actual */}
            
              <label className="card-label" style={{marginTop:'20px'}}>¿Te encuentras cursando algún nivel de educación formal actualmente? *</label>
              <select 
                name="estudia_actualmente" 
                className="input-field" 
                value={formData.estudia_actualmente} 
                onChange={handleChange}
              >
                <option value="No">No</option>
                <option value="Bachillerato">Bachillerato</option>
                <option value="Técnico">Técnico</option>
                <option value="Tecnología">Tecnología</option>
                <option value="Pregrado">Pregrado</option>
                <option value="Posgrado">Posgrado</option>
              </select>
            </div>

            {/* Títulos a futuro (Solo si estudia) */}
            {formData.estudia_actualmente !== 'No' && (
              <div className="form-card animate-fade-in">
                <label className="card-label">Indica los títulos que obtendrás próximamente</label>
                <textarea 
                  name="titulos_proximos" 
                  className="input-field" 
                  value={formData.titulos_proximos} 
                  onChange={handleChange} 
                  placeholder="Tu respuesta"
                  rows="1"
                />
              </div>
            )}
          </div>
        )}

      {/* PASO 6: FINANZAS */}
        {step === 6 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Información Financiera</h3>
            </div>

            {/* Bloque 1: Rango de Ingresos */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                💰 Ingresos
              </h4>
              <label className="card-label">¿Cuánto suman en promedio el total de tus ingresos en el mes? *</label>
              <select name="ingresos" className="input-field" value={formData.ingresos} onChange={handleChange}>
                <option value="">Seleccione...</option>
                <option value="Entre 1 y 2 SMMLV">Entre 1 y 2 SMMLV</option>
                <option value="Entre 2 y 4 SMMLV">Entre 2 y 4 SMMLV</option>
                <option value="Entre 4 y 6 SMMLV">Entre 4 y 6 SMMLV</option>
                <option value="Entre 6 y 10 SMMLV">Entre 6 y 10 SMMLV</option>
                <option value="Más de 15 SMMLV">Más de 15 SMMLV</option>
              </select>


            {/* Bloque 2: Responsable Economía */}
       
              <label className="card-label" style={{marginTop: '20px'}} >¿Eres responsable del 100% de la economía familiar? *</label>
              <div className="options-list">
                {['Sí', 'No'].map(opcion => (
                  <label key={opcion} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <input type="radio" name="responsable_economia" value={opcion} checked={formData.responsable_economia === opcion} onChange={handleChange} />
                    {opcion}
                  </label>
                ))}
              </div>
            </div>

            {/* Bloque 3: Destino de Ingresos (Checkboxes reutilizados de Salud/Familia) */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                💸 Gastos
              </h4>
              <label className="card-label">Selecciona los principales aspectos a los que destinas tus ingresos</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px',   }}>
                {[
                  "Arriendo", "Crédito de vivienda", "Alimentación", "Transporte", 
                  "Educación propia/hijos/familiares", "Pago de créditos/tarjetas", 
                  "Recreación/tiempo libre", "Salud", "Ahorro y/o inversión", "Servicios públicos"
                ].map(item => (
                  <label key={item} 
                   className="option-item">
                    <input 
                      type="checkbox" 
                      checked={formData.destino_ingresos?.includes(item)} 
                      onChange={(e) => {
                        const actual = formData.destino_ingresos || [];
                        const nuevo = e.target.checked ? [...actual, item] : actual.filter(i => i !== item);
                        setFormData({...formData, destino_ingresos: nuevo});
                      }}
                    />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            {/* Bloque 4: Egresos vs Ingresos */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                💵 Ahorros
              </h4>
              <label className="card-label">¿Tus egresos superan tus ingresos? *</label>
              <div className="options-list">
                {['Sí', 'No'].map(opcion => (
                  <label key={opcion} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <input type="radio" name="egresos_superan" value={opcion} checked={formData.egresos_superan === opcion} onChange={handleChange} />
                    {opcion}
                  </label>
                ))}
              </div>
    

            {/* Bloque 5: Propósito de Ahorro */}
           
              <label className="card-label" style={{ marginTop: '20px', display: 'block' }}>
                ¿Con qué propósito ahorras o te gustaría empezar a ahorrar? (Selección múltiple)
              </label>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                gap: '12px' 
              }}>
                {[
                  "Vivienda", "Educación", "Viaje", "Salud", 
                  "Emprendimiento", "Pensión", "Contingencia"
                ].map((opcion) => (
                  <label key={opcion} 
                   className="option-item">
                    <input 
                      type="checkbox" 
                      checked={formData.propósito_ahorro?.includes(opcion)} 
                      onChange={(e) => {
                        const { checked } = e.target;
                        setFormData(prev => {
                          const actual = prev.propósito_ahorro || [];
                          const nuevo = checked 
                            ? [...actual, opcion] 
                            : actual.filter(item => item !== opcion);
                          return { ...prev, propósito_ahorro: nuevo };
                        });
                      }}
                    />
                    <span>{opcion}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

      {/* PASO 7: VIVIENDA */}
        {step === 7 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Vivienda</h3>
              <p className="section-subtitle">Conocer tu entorno nos ayuda a entender mejor tus necesidades y bienestar.</p>
            </div>

            {/* Tarjeta 1: Información Básica de Vivienda */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🏠 Datos de la Vivienda
              </h4>
              <div className="form-grid-card">
                <div className="form-group">
                  <label className="card-label">Tipo de vivienda *</label>
                  <select name="tipo_vivienda" className="input-field" value={formData.tipo_vivienda} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    <option value="Propia">Propia</option>
                    <option value="Arrendada">Arrendada</option>
                    <option value="Familiar">Familiar</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="card-label">Estrato socioeconómico *</label>
                  <select name="estrato" className="input-field" value={formData.estrato} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                    <option value="Catastro rural / Otro">Catastro rural / Otro</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label className="card-label">Dirección de residencia (Formato nomenclatuta DIAN) *</label>
                  <input 
                    type="text" 
                    name="direccion" 
                    className="input-field"
                    value={formData.direccion} 
                    onChange={handleChange} 
                    placeholder="Ej: CR 48 #20-34 Ed. Quinterillas, AP 5012, piso 5, Barrio Buenos Aires"
                  />
                </div>
              </div>
            </div>

            {/* Tarjeta 2: Condiciones de la Vivienda (Basado en imagen_58be7d) */}
            <div className="form-card" style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '8px' }}>
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                  🛠️ Estado y Servicios
                </h4>
                
                {/* Pregunta 1 */}
                <div className="form-section" style={{ marginBottom: '32px' }}>
                  <label className="main-label" style={{ display: 'block', fontWeight: '500', fontSize: '15px', color: '#202124', marginBottom: '12px' }}>
                    ¿Con cuáles de los siguientes servicios NO cuenta tu vivienda? *
                  </label>
                  <div className="options-vertical-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['Acceso a agua potable', 'Alcantarillado', 'Piso de material', 'Sistema de energía adecuado', 'Gas por red', 'Internet', 'Cuenta con todos los servicios'].map(servicio => (
                      <label key={servicio} className="option-row" style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderRadius: '6px', border: '1px solid #f1f3f4', cursor: 'pointer', transition: 'background 0.2s' }}>
                        <input type="checkbox" 
                        name="servicios_faltantes" 
                        value={servicio} 
                        checked={formData.servicios_faltantes.includes(servicio)}
                        onChange={handleCheckboxChange} 
                        style={{ marginRight: '12px', width: '18px', height: '18px' }} 
                        
                        />
                        <span style={{ fontSize: '14px', color: '#3c4043' }}>{servicio}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Pregunta 2 */}
                <div className="form-section" style={{ marginBottom: '32px' }}>
                  <label className="main-label" style={{ display: 'block', fontWeight: '500', fontSize: '15px', color: '#202124', marginBottom: '12px' }}>
                    ¿Tu vivienda presenta alguno de los siguientes factores de riesgo? *
                  </label>
                  <div className="options-vertical-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {['Riesgos ambientales (Inundaciones, contaminación)', 'Riesgos estructurales', 'Riesgos sanitarios', 'Riesgo público', 'No tiene factores de riesgo'].map(riesgo => (
                      <label key={riesgo} className="option-row" style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderRadius: '6px', border: '1px solid #f1f3f4', cursor: 'pointer' }}>
                        <input type="checkbox" name="riesgos_vivienda" value={riesgo} checked={formData.riesgos_vivienda.includes(riesgo)} onChange={handleCheckboxChange} style={{ marginRight: '12px', width: '18px', height: '18px' }} />
                        <span style={{ fontSize: '14px', color: '#3c4043' }}>{riesgo}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Pregunta 3 - La más larga */}
                <div className="form-section">
                  <label className="main-label" style={{ display: 'block', fontWeight: '500', fontSize: '15px', color: '#202124', marginBottom: '12px' }}>
                    ¿Cuáles son las necesidades de mejoramiento que identificas en tu vivienda? *
                  </label>
                  <div className="options-vertical-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      { val: 'Estructurales', desc: 'Humedades, techo, piso, paredes, columnas, entre otras' },
                      { val: 'Sanitarias', desc: 'Baños, cocina, entre otras' },
                      { val: 'Estéticas', desc: 'Fachada, obra blanca, embellecimiento, entre otros' },
                      { val: 'Ampliación', desc: 'Necesidad de aumentar espacio' },
                      { val: 'Electrodomésticos', desc: 'Básicos (compra o reparación)' },
                      { val: 'Ninguna', desc: 'No tiene necesidades' }
                    ].map(item => (
                      <label key={item.val} className="option-row" style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 14px', borderRadius: '6px', border: '1px solid #f1f3f4', cursor: 'pointer' }}>
                        <input type="checkbox" name="mejoramiento_vivienda" value={item.val} 
                        checked={formData.mejoramiento_vivienda.includes(item.val)} 
                        onChange={handleCheckboxChange} style={{ marginTop: '3px', marginRight: '12px', width: '18px', height: '18px' }} />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '14px', fontWeight: '500', color: '#3c4043' }}>{item.val}</span>
                          <span style={{ fontSize: '12px', color: '#70757a' }}>{item.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

          </div>
        )}

      {/* PASO 8: MOVILIDAD Y TIEMPO LIBRE */}
        {step === 8 && (
          <div className="form-section animate-fade-in">
            <div className="header-container">
              <h3 className="section-title">Movilidad y Tiempo Libre</h3>
              <p className="section-subtitle">Última sección para completar tu perfil.</p>
            </div>

       {/* Tarjeta 3: Movilidad y Transporte */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🚲 Seguridad Vial
              </h4>
              
              <div className="form-grid-card">
                {/* Pregunta 1: Transporte Propio */}
                <div className="form-group">
                  <label className="card-label">¿Cuentas con medio de transporte propio? *</label>
                  <select name="transporte_propio" className="input-field" value={formData.transporte_propio} onChange={handleChange}>
                    <option value="No">No</option>
                    <option value="Sí">Sí</option>
                  </select>
                </div>

                {/* Pregunta 2: Tipo de Vehículo (Condicional) */}
                {formData.transporte_propio === 'Sí' && (
                  <div className="form-group animate-fade-in">
                    <label className="card-label">Especifique el tipo de vehículo *</label>
                    <select name="tipo_vehiculo" className="input-field" value={formData.tipo_vehiculo} onChange={handleChange}>
                      <option value="">Seleccione...</option>
                      <option value="Moto">Moto</option>
                      <option value="Carro">Carro</option>
                      <option value="Bicicleta">Bicicleta</option>
                      <option value="Otro">Otro</option>
                      <option value="No aplica">No aplica</option>
                    </select>
                  </div>
                )}

                {/* Pregunta 3: Medio al Trabajo (Full Width para que se vea limpio) */}
                <div className="form-group full-width">
                  <label className="card-label">¿Cuál es el medio de transporte principal que usas para el desplazamiento a tu lugar de trabajo? *</label>
                  <select name="transporte_trabajo" className="input-field" value={formData.transporte_trabajo} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    <option value="Bicicleta eléctrica">Bicicleta eléctrica</option>
                    <option value="Bicicleta tradicional">Bicicleta tradicional</option>
                    <option value="Caminando">Caminando</option>
                    <option value="Carro compartido">Carro compartido</option>
                    <option value="Carro particular">Carro particular</option>
                    <option value="Motocicleta">Motocicleta</option>
                    <option value="Moto taxi">Moto taxi</option>
                    <option value="Patineta eléctrica">Patineta eléctrica</option>
                    <option value="Patineta tradicional">Patineta tradicional</option>
                    <option value="Plataformas de movilidad (Uber, Didi, etc)">Plataformas de movilidad</option>
                    <option value="Transporte público (Bus, taxi)">Transporte público</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                {/* Pregunta 4: Conducción por Cargo */}
                <div className="form-group full-width">
                  <label className="card-label">¿Conduces para cumplir específicamente las funciones de tu cargo? *</label>
                  <select name="conduce_por_cargo" className="input-field" value={formData.conduce_por_cargo} onChange={handleChange}>
                    <option value="">Seleccione...</option>
                    <option value="Todos los días">Todos los días</option>
                    <option value="Frecuentemente: 1 o 2 veces a la semana">Frecuentemente: 1 o 2 veces a la semana</option>
                    <option value="A veces: 1 o 5 veces al mes">A veces: 1 o 5 veces al mes</option>
                    <option value="No aplica">No aplica</option>
                  </select>
                </div>

                
              </div>
            </div>

            {/* Bloque de Tiempo Libre (Basado en image_5774c0.png) */}
            <div className="form-card">
              <h4 className="card-label" style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px', color: '#5f6368' }}>
                🎨 ¿En qué inviertes tu tiempo libre?</h4>
              <div className="options-column"  style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }} >
                {[
                  'Actividades artísticas', 'Ir a cine', 'Descansar o dormir', 
                  'Visitar sitios de interés', 'Viajar', 'Ver televisión', 
                  'Actividades religiosas', 'Salir a comer', 'Actividades deportivas',
                  'Leer', 'Compartir en familia', 'Aprender nuevas habilidades'
                ].map(actividad => (
                  <label key={actividad} className="option-item" style={{padding: '8px 0'}}>
                    <input 
                      type="checkbox" 
                      name="tiempo_libre" 
                      value={actividad} 
                      checked={formData.tiempo_libre?.includes(actividad)}
                      onChange={handleCheckboxChange} 
                    />
                    <span>{actividad}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

      {/* NAVEGACIÓN */}
        <div className="form-navigation">
          {step > 1 && (
            <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary">
              <ChevronLeft size={18} /> Anterior
            </button>
          )}
          
          <div style={{ marginLeft: 'auto' }}>
            {step < 8 ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                Siguiente <ChevronRight size={18} />
              </button>
            ) : (
              <button type="button" onClick={() => onSave(formData)} className="btn-primary" disabled={isLoading}>
                <Save size={18} /> {isLoading ? 'Guardando...' : 'Finalizar y Guardar'}
              </button>
            )}
          </div>
        </div>


      </form>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-scale-up">
            <h3 className="text-xl font-bold mb-4 border-b pb-2">
              {editIndex !== null ? 'Editar Integrante' : 'Nuevo Integrante'}
            </h3>
            
            <div className="space-y-4">

            <div className="form-group">
                <label className="block text-sm font-medium mb-1">Parentesco *</label>
                <select 
                  className="w-full border p-2 rounded"
                  value={currentFamiliar.parentesco}
                  onChange={(e) => setCurrentFamiliar({...currentFamiliar, parentesco: e.target.value})}
                >
                  <option value="">Seleccione...</option>
                  <option value="Hijo/a">Hijo/a</option>
                  <option value="Cónyuge">Cónyuge/Pareja</option>
                  <option value="Padre/Madre">Padre/Madre</option>
                  <option value="Abuelo/a">Abuelo/a</option>
                  <option value="Hermano/a">Hermano/a</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>




              <div className="form-group">
                <label className="block text-sm font-medium mb-1">Fecha de Nacimiento *</label>
                <div className="flex gap-3 items-center">
                  <input 
                    type="date"
                    className="flex-1 border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={currentFamiliar.fecha_nacimiento || ''}
                    onChange={(e) => {
                      const fecha = e.target.value;
                      const edadActual = calcularEdadExacta(fecha);
                      
                      setCurrentFamiliar({
                        ...currentFamiliar, 
                        fecha_nacimiento: fecha,
                        edad: edadActual // Ahora guardamos el número exacto
                      });
                    }}
                  />
                  
                  {/* Visualizador de edad (opcional pero muy útil)
                  <div className="bg-gray-100 px-4 py-2 rounded border text-sm font-bold text-gray-700">
                    {currentFamiliar.edad !== "" ? `${currentFamiliar.edad} años` : "--"}
                  </div> */}
                </div>
              </div>
      
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="block text-sm font-medium mb-1">¿Estudia?</label>
                  <select 
                    className="w-full border p-2 rounded"
                    value={currentFamiliar.estudia}
                    onChange={(e) => setCurrentFamiliar({...currentFamiliar, estudia: e.target.value})}
                  >
                    <option value="No">No</option>
                    <option value="Sí">Sí</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="block text-sm font-medium mb-1">Nivel Educativo</label>
                  <select 
                    className="w-full border p-2 rounded"
                    value={currentFamiliar.nivel}
                    onChange={(e) => setCurrentFamiliar({...currentFamiliar, nivel: e.target.value})}
                  >
                    <option value="Ninguno">Ninguno</option>
                    <option value="Primaria">Primaria</option>
                    <option value="Bachillerato">Bachillerato</option>
                    <option value="Técnico">Técnico</option>
                    <option value="Tecnología">Tecnologíco</option>
                    <option value="Pregrado">Pregrado</option>
                    <option value="Posgrado">Posgrado</option>
                  </select>
                </div>
              </div>
            </div>
      
            <div className="modal-actions">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="btn-cancelar"
              >
                Cancelar
              </button>
              <button 
                type="button" 
                onClick={guardarFamiliar}
                className="btn-guardar"
              >
                {editIndex !== null ? 'Actualizar' : 'Añadir a la lista'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isMascotaModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-scale-up">
            <div className="modal-header">
              <h3>🐶 Datos de la Mascota</h3>
              <button type="button" onClick={() => setIsMascotaModalOpen(false)} className="close-btn">&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="card-label">Nombre *</label>
                <input type="text" className="input-field" value={currentMascota.nombre} onChange={(e) => setCurrentMascota({...currentMascota, nombre: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="card-label">Especie *</label>
                <select className="input-field" value={currentMascota.especie} onChange={(e) => setCurrentMascota({...currentMascota, especie: e.target.value})}>
                  <option value="">Seleccione...</option>
                  <option value="Perro">Perro</option>
                  <option value="Gato">Gato</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              {currentMascota.especie === 'Otro' && (
                <div className="form-group">
                  <label className="card-label">¿Cuál?</label>
                  <input type="text" className="input-field" value={currentMascota.otra_especie} onChange={(e) => setCurrentMascota({...currentMascota, otra_especie: e.target.value})} />
                </div>
              )}
              <div className="form-grid-card">
                <div className="form-group">
                  <label className="card-label">Edad</label>
                  <select className="input-field" value={currentMascota.edad} onChange={(e) => setCurrentMascota({...currentMascota, edad: e.target.value})}>
                    <option value="Cachorro">Cachorro</option>
                    <option value="Joven">Joven</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="card-label">¿Esterilizado?</label>
                  <select className="input-field" value={currentMascota.esterilizado} onChange={(e) => setCurrentMascota({...currentMascota, esterilizado: e.target.value})}>
                    <option value="No">No</option>
                    <option value="Sí">Sí</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setIsMascotaModalOpen(false)}>Cancelar</button>
              <button type="button" className="btn-primary" onClick={guardarMascota}>Guardar</button>
            </div>
          </div>
        </div>
      )}

      {isHijoModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-scale-up">
            <div className="modal-header">
              <h3>👶 Datos del Hijo/a</h3>
              <button type="button" onClick={() => setIsHijoModalOpen(false)} className="close-btn">&times;</button>
            </div>
            
            <div className="modal-body">
              {/* Campo: Nombre */}
              <div className="form-group">
                <label className="card-label">Nombre Completo *</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={currentHijo.nombre} 
                  onChange={(e) => setCurrentHijo({...currentHijo, nombre: e.target.value})} 
                  placeholder="Ej: Juan José Sánchez"
                />
              </div>

              {/* Campo Nuevo: Género */}
                <div className="form-group">
                  <label className="card-label">Género *</label>
                  <select 
                    className="input-field" 
                    value={currentHijo.genero || ''} 
                    onChange={(e) => setCurrentHijo({...currentHijo, genero: e.target.value})}
                  >
                    <option value="">Seleccione...</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                  </select>
                </div>

              {/* Campo: Fecha de Nacimiento y cálculo automático */}
              <div className="form-group">
                <label className="card-label">Fecha de Nacimiento *</label>
                <input 
                  type="date" 
                  className="input-field" 
                  value={currentHijo.fecha_nacimiento} 
                  onChange={(e) => {
                    const fecha = e.target.value;
                    const edadCalculada = calcularEdadExacta(fecha);
                    setCurrentHijo({
                      ...currentHijo,
                      fecha_nacimiento: fecha,
                      edad: edadCalculada
                    });
                  }} 
                />
              </div>

              {/* Distribución en rejilla igual a la de mascotas */}
              <div className="form-grid-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '10px' }}>
                {/* Campo: ¿Estudia? */}
                <div className="form-group">
                  <label className="card-label">¿Estudia actualmente?</label>
                  <select 
                    className="input-field" 
                    value={currentHijo.estudia} 
                    onChange={(e) => setCurrentHijo({...currentHijo, estudia: e.target.value})}
                  >
                    <option value="No">No</option>
                    <option value="Sí">Sí</option>
                  </select>
                </div>

                {/* Campo: Nivel Educativo */}
                <div className="form-group">
                  <label className="card-label">Nivel Educativo</label>
                  <select 
                    className="input-field" 
                    value={currentHijo.nivel} 
                    onChange={(e) => setCurrentHijo({...currentHijo, nivel: e.target.value})}
                  >
                    <option value="Ninguno">Ninguno</option>
                    <option value="Primaria">Primaria</option>
                    <option value="Bachillerato">Bachillerato</option>
                    <option value="Técnico">Técnico</option>
                    <option value="Tecnología">Tecnológico</option>
                    <option value="Pregrado">Pregrado</option>
                    <option value="Posgrado">Posgrado</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ marginTop: '20px' }}>
              <button type="button" className="btn-secondary" onClick={() => setIsHijoModalOpen(false)}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" onClick={guardarHijo}>
                {editHijoIndex !== null ? 'Actualizar' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}


    </div>


  );
};

export default SurveyForm;


