import axios from 'axios';

const SHEET_ID = import.meta.env.VITE_GOOGLE_SHEET_ID;
const BASE_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}`;

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si Google nos dice que el token no sirve (401 o 403)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn("Token expirado. Cerrando sesión...");
      
      // Limpiamos el token del almacenamiento
      localStorage.removeItem('google_token');
      
      // Redirigimos al inicio para que el AuthContext pida login de nuevo
      window.location.href = '/'; 
    }
    return Promise.reject(error);
  }
);


// CONFIGURACIÓN DE NOMBRES DE HOJA - REVISA QUE SEAN IDÉNTICOS EN TU EXCEL
const PRINCIPAL_SHEET = 'Formulario'; 
const FAMILY_SHEET = 'Detalle_Familia';
const CHILDREN_SHEET = 'Detalle_hijos'; 
const DEFAULT_RANGE = `${PRINCIPAL_SHEET}!A:ZZ`;

const getColumnLetter = (index) => {
  let letter = '';
  while (index >= 0) {
    letter = String.fromCharCode((index % 26) + 65) + letter;
    index = Math.floor(index / 26) - 1;
  }
  return letter;
};

/**
 * Guarda los integrantes en la hoja Detalle_Familia
 */
export const saveFamilyDetails = async (idEmpleado, familiares, token) => {
  try {
    if (!familiares) return;

    // 1. PRIMERO: Traer todos los datos para filtrar los de otros empleados
    const response = await axios.get(`${BASE_URL}/values/${FAMILY_SHEET}!A:E`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    let allRows = response.data.values || [["ID_Empleado", "Parentesco", "Rango_Edad", "Estudia", "Nivel_Educativo"]];
    const headers = allRows[0];

    // 2. FILTRAR: Mantener solo los familiares que NO pertenecen a este empleado
    const otherPeopleFamily = allRows.filter((row, index) => index === 0 || String(row[0]) !== String(idEmpleado));

    // 3. AGREGAR: Los familiares actuales (viejos y nuevos) que vienen de la App
    const updatedFamily = familiares.map(f => [
      idEmpleado,
      f.parentesco || '',
      f.fecha_nacimiento || '',
      f.estudia || 'No',
      f.nivel || ''
    ]);

    const newSheetData = [...otherPeopleFamily, ...updatedFamily];

    // 4. SOBREESCRIBIR: Limpiar la hoja y poner los datos filtrados + los nuevos
    // Primero limpiamos el rango actual
    await axios.post(`${BASE_URL}/values/${FAMILY_SHEET}!A1:E${allRows.length + 10}:clear`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    // Escribimos la nueva lista completa
    await axios.put(`${BASE_URL}/values/${FAMILY_SHEET}!A1?valueInputOption=USER_ENTERED`, 
      { values: newSheetData }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );

  } catch (error) {
    console.error('Error al sincronizar detalle de familia:', error);
  }
};

export const savePetDetails = async (identificacion, mascotas, token) => {
  try {
    if (!mascotas) return;

    // 1. OBTENER: Todos los datos actuales de la hoja de mascotas
    const response = await axios.get(`${BASE_URL}/values/Detalle_Mascotas!A:E`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    let allRows = response.data.values || [["ID_Empleado", "Nombre", "Especie", "Edad", "Esterilizado"]];
    
    // 2. FILTRAR: Mantener solo las mascotas de OTROS empleados
    const otherPets = allRows.filter((row, index) => index === 0 || String(row[0]) !== String(identificacion));

    // 3. MAPEAR: Las mascotas que tenemos actualmente en el formulario
    const updatedPets = mascotas.map(m => [
      identificacion,
      m.nombre || '',
      m.especie === 'Otro' ? m.otra_especie : m.especie,
      m.edad || '',
      m.esterilizado || 'No'
    ]);

    // Combinamos: Mascotas ajenas + Mis mascotas actualizadas
    const newSheetData = [...otherPets, ...updatedPets];

    // 4. LIMPIAR: Borramos el rango viejo para evitar que queden datos sobrando al final
    await axios.post(`${BASE_URL}/values/Detalle_Mascotas!A1:E${allRows.length + 10}:clear`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    // 5. ESCRIBIR: Subimos la lista completa y limpia
    await axios.put(`${BASE_URL}/values/Detalle_Mascotas!A1?valueInputOption=USER_ENTERED`, 
      { values: newSheetData }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );

  } catch (error) {
    console.error('Error al sincronizar detalle de mascotas:', error);
  }
};


/**
 * Obtiene los integrantes de la familia de un empleado específico
 */
export const getFamilyData = async (idEmpleado, token) => {
  try {
    const range = `${FAMILY_SHEET}!A:E`; // Ajusta el rango según tus columnas en Detalle_Familia
    const response = await axios.get(`${BASE_URL}/values/${encodeURIComponent(range)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) return [];

    // Filtrar las filas donde la primera columna (ID Empleado) coincida
    return rows.slice(1)
      .filter(row => String(row[0]) === String(idEmpleado))
      .map(row => ({
        parentesco: row[1] || '',
        fecha_nacimiento: row[2] || '',
        estudia: row[3] || 'No',
        nivel: row[4] || ''
      }));
  } catch (error) {
    console.error('Error al obtener detalle de familia:', error);
    return [];
  }
};

export const getPetsData = async (idEmpleado, token) => {
  try {
    const response = await axios.get(`${BASE_URL}/values/Detalle_Mascotas!A:E`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) return [];

    const headers = rows[0];
    // Filtramos las filas que pertenecen a este empleado
    const petRows = rows.slice(1).filter(row => row[0] === idEmpleado);

    return petRows.map(row => ({
      nombre: row[1],
      especie: row[2],
      otra_especie: row[2] !== 'Perro' && row[2] !== 'Gato' ? row[2] : '',
      edad: row[3],
      esterilizado: row[4]
    }));
  } catch (error) {
    console.error("Error al obtener mascotas:", error);
    return [];
  }
};

/**
 * Guarda los hijos en la hoja Detalle_hijos (7 columnas: A hasta G)
 */
export const saveChildrenDetails = async (idEmpleado, hijos, token) => {
  try {
    if (!hijos) return;

    // 1. PRIMERO: Traer todos los datos actuales para no borrar a otros empleados
    const response = await axios.get(`${BASE_URL}/values/${CHILDREN_SHEET}!A:G`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    let allRows = response.data.values || [["ID_Empleado", "Nombre", "Fecha_Nacimiento", "Edad", "Genero", "Estudia", "Nivel_Educativo"]];

    // 2. FILTRAR: Mantener solo los hijos que NO pertenecen a este empleado
    const otherPeopleChildren = allRows.filter((row, index) => index === 0 || String(row[0]) !== String(idEmpleado));

    // 3. AGREGAR: Los hijos actuales que vienen del formulario mapeados a las 7 columnas
    const updatedChildren = hijos.map(h => [
      idEmpleado,                 // Columna A: ID_Empleado (Amarre)
      h.nombre || '',             // Columna B: Nombre
      h.fecha_nacimiento || '',   // Columna C: Fecha de Nacimiento
      h.edad || '',               // Columna D: Edad
      h.genero || '',             // Columna E: Género
      h.estudia || 'No',          // Columna F: Estudia
      h.nivel || 'Ninguno'        // Columna G: Nivel Educativo
    ]);

    const newSheetData = [...otherPeopleChildren, ...updatedChildren];

    // 4. SOBREESCRIBIR: Limpiar rango viejo y poner los datos combinados (A:G)
    await axios.post(`${BASE_URL}/values/${CHILDREN_SHEET}!A1:G${allRows.length + 10}:clear`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    // Escribimos la nueva lista completa
    await axios.put(`${BASE_URL}/values/${CHILDREN_SHEET}!A1?valueInputOption=USER_ENTERED`, 
      { values: newSheetData }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );

  } catch (error) {
    console.error('Error al sincronizar detalle de hijos:', error);
  }
};

/**
 * Obtiene los hijos de un empleado específico desde la hoja Detalle_hijos
 */
export const getChildrenData = async (idEmpleado, token) => {
  try {
    const range = `${CHILDREN_SHEET}!A:G`;
    const response = await axios.get(`${BASE_URL}/values/${encodeURIComponent(range)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) return [];

    // Filtrar las filas por ID_Empleado y mapearlas de vuelta al objeto de React
    return rows.slice(1)
      .filter(row => String(row[0]) === String(idEmpleado))
      .map(row => ({
        nombre: row[1] || '',
        fecha_nacimiento: row[2] || '',
        edad: row[3] || '',
        genero: row[4] || '',
        estudia: row[5] || 'No',
        nivel: row[6] || 'Ninguno'
      }));
  } catch (error) {
    console.error('Error al obtener detalle de hijos:', error);
    return [];
  }
};


/**
 * Obtiene los datos del colaborador
 */
  export const getCollaboratorData = async (email, token) => {
  try {
    const response = await axios.get(`${BASE_URL}/values/${encodeURIComponent(DEFAULT_RANGE)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) return null;

    const headers = rows[0];
    const EMAIL_INDEX = 1; 
    const userRow = rows.find((row) => row[EMAIL_INDEX]?.toLowerCase() === email.toLowerCase());

    if (!userRow) return null;

    const userData = {};
    headers.forEach((header, index) => {
      userData[header] = userRow[index] || '';
    });

    // --- RECUPERACIÓN DE DATOS DE HOJAS SECUNDARIAS ---
    const idEmpleado = userData['Identificación'];
    
    // Traemos los familiares de la hoja "Detalle_Familia"
    const familiaresGuardados = await getFamilyData(idEmpleado, token);
    
    // Traemos las mascotas de la hoja "Detalle_Mascotas"
    // (Si tienes la función implementada, si no, inicializa como [])
    const mascotasGuardadas = typeof getPetsData === 'function' 
      ? await getPetsData(idEmpleado, token) 
      : [];

    return {
      // 1. Datos de Control
      autorizacion: userData['AUTORIZACIÓN PARA EL TRATAMIENTO DE DATOS PERSONALES...'] || 'Acepto',
      identificacion: idEmpleado,
      tipo_doc: userData['Tipo de documento de identidad'] || '',
      nombre: userData['Nombres y apellidos completos'] || '',
      
      // 2. Ubicación
      residencia: userData['Departamento y ciudad de residencia'] || '',
      laboral_ciudad: userData['Departamento y ciudad laboral'] || '',
      
      // 3. Identidad y Diversidad
      genero: userData['Identidad de género'] || '', 
      orientacion: userData['Orientación sexual'] || '',
      etnia: userData['Etnia'] || '',
      religion: userData['¿A qué familia religiosa perteneces o cuál es con la que más te identificas?'] || '',
      
      // 4. Salúd y Estructura (Datos de la hoja Principal)
      discapacidad_propia: userData['Tienes alguna discapacidad médica o adquirida'] || 'Ninguna',
      cargo_discapacidad: userData['¿Tiene a cargo personas con algún tipo de discapacidad médica o adquirida?'] || 'No',
      estado_civil: userData['Estado civil'] || '',
      personas_vive: userData['¿Con cuántas personas vive?'] || '0',
      
      // --- AQUÍ ESTÁ LO QUE TE HABÍA DAÑADO: INTEGRACIÓN DE DETALLES ---
      // Mantenemos el array que viene de getFamilyData para que la tabla funcione
      familiares: familiaresGuardados || [], 
      detalle_mascotas: mascotasGuardadas || [],
      tiene_mascotas: userData['Tiene mascotas'] || ((mascotasGuardadas?.length > 0) ? 'Sí' : 'No'),
      // -------------------------------------------------------------

      // 5. Situaciones y Salud (Múltiples)
      situaciones_familiares: userData['¿Cuáles de las siguientes situaciones están presentes en tu vida familiar?'] 
        ? userData['¿Cuáles de las siguientes situaciones están presentes en tu vida familiar?'].split(', ') 
        : [],
      cubrimiento_salud: userData['Todos los miembros de tu hogar tienen cubrimiento en salud (EPS, Sisbén o póliza de salud)'] || '',
      afecciones_salud: userData['Tiene alguna de las siguientes afecciones de salud']
        ? userData['Tiene alguna de las siguientes afecciones de salud'].split(', ')
        : [],
      red_apoyo: userData['¿Cuentas con una red de apoyo, es decir, una o más personas que te pueden apoyar emocional, psicológica o económicamente en momentos de dificultad?'] || '',

      // 6. Emergencia
      emergencia_nombre: userData['Nombre y apellidos contacto de emergencia'] || '',
      emergencia_tel: userData['Número de celular contacto de emergencia'] || '',
      emergencia_parentesco: userData['Parentesco contacto de emergencia'] || '',

      // 7. Educación
      ultimo_nivel: userData['Selecciona el último nivel académico que hayas aprobado'] || '',
      titulos: userData['Indica los títulos técnicos, tecnológicos, pregrados y posgrados obtenidos'] || '',
      estudia_actualmente: userData['¿Te encuentras cursando en estos momentos algún nivel de educación formal, cuál?'] || 'No',

      // 8. Finanzas
      ingresos: userData['¿Cuánto suman en promedio el total de tus  ingresos  en el mes?'] || '',
      responsable_economia: userData['Eres responsable del 100% de la economía familiar...'] || 'No',
      destino_ingresos: userData['Selecciona los principales aspectos a los que destinas tus ingresos']
        ? userData['Selecciona los principales aspectos a los que destinas tus ingresos'].split(', ')
        : [],
      egresos_superan: userData['Tus egresos superan tus ingresos'] || 'No',
      propósito_ahorro: userData['¿Con qué propósito ahorras o te gustaría empezar ahorrar?']
        ? userData['¿Con qué propósito ahorras o te gustaría empezar ahorrar?'].split(', ')
        : [],

      // 9. Vivienda y Ocio
      tipo_vivienda: userData['Tipo de vivienda'] || '',
      direccion: userData['Dirección de residencia ( Formato nomenclatura DIAN)'] || '',
      estrato: userData['Selecciona el estrato de tu casa de acuerdo a lo registrado en la cuenta de servicios públicos'] || '',
      // En tu función de GET (donde mapeas userData):


      servicios_faltantes: userData['¿Con cuáles de los siguientes servicios NO cuenta tu vivienda?']
          ? userData['¿Con cuáles de los siguientes servicios NO cuenta tu vivienda?'].split(', ').filter(Boolean)
          : [],

      riesgos_vivienda: userData['¿Tu vivienda presenta alguno de los siguientes factores de riesgo?']
          ? userData['¿Tu vivienda presenta alguno de los siguientes factores de riesgo?'].split(', ').filter(Boolean)
          : [],

      mejoramiento_vivienda: userData['¿Cuáles son las necesidades de mejoramiento que identificas en tu vivienda?']
          ? userData['¿Cuáles son las necesidades de mejoramiento que identificas en tu vivienda?'].split(', ').filter(Boolean)
          : [],

      transporte_propio: userData['¿Cuentas con medio de transporte propio?'] || 'No',
      tipo_vehiculo: userData['Si la respuesta anterior fue sí, especifique que tipo de vehículo'] || '',
      transporte_trabajo: userData['¿Cuál es el medio de transporte principal que usas para el desplazamiento a tu lugar de trabajo?'] || '',
      conduce_por_cargo: userData['¿Conduces para cumplir específicamente las funciones de tu cargo? (desplazamiento entre sedes de trabajo, desplazamiento a Entidades gubernamentales o Instalaciones de Aliados, durante la jornada laboral).'] || '',



      tiempo_libre: userData['¿En qué inviertes tu tiempo libre?'] 
        ? userData['¿En qué inviertes tu tiempo libre?'].split(', ') 
        : [],
      
      _original: userData,
      Fecha_Ultima_Actualizacion: userData['Marca temporal']
    };

  } catch (error) {
    console.error('Error al obtener datos de Sheets:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Actualiza o inserta los datos del colaborador
 */
  export const updateCollaboratorData = async (email, data, token) => {
  try {
    // 1. Obtener los encabezados actuales para saber en qué columna va cada cosa
    const response = await axios.get(`${BASE_URL}/values/${encodeURIComponent(DEFAULT_RANGE)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values || [];
    const headers = rows[0];
    const EMAIL_INDEX = 1;
    const rowIndex = rows.findLastIndex((row) => row[EMAIL_INDEX]?.toLowerCase() === email.toLowerCase());

    const newRow = rowIndex === -1 
      ? new Array(headers.length).fill('') 
      : [...rows[rowIndex]];

    // 2. MAPEO INTEGRAL (Aquí incluimos TODO lo que faltaba)


    const updateMap = {
      'Marca temporal': new Date().toLocaleString(),
      'Dirección de correo electrónico': email,
      'Identificación': data.identificacion,
      'Tipo de documento de identidad': data.tipo_doc,
      'Nombres y apellidos completos': data.nombre,
      'Departamento y ciudad de residencia': data.residencia,
      'Departamento y ciudad laboral': data.laboral_ciudad,
      'Identidad de género': data.genero,
      'Orientación sexual': data.orientacion,
      'Etnia': data.etnia,
      '¿A qué familia religiosa perteneces o cuál es con la que más te identificas?': data.religion,
      'Tienes alguna discapacidad médica o adquirida': data.discapacidad_propia,
      '¿Tiene a cargo personas con algún tipo de discapacidad médica o adquirida?': data.cargo_discapacidad,
      'Estado civil': data.estado_civil,
      '¿Con cuántas personas vive?': data.familiares.length + 1, 
      'Tiene hijos': data.tiene_hijos,
      'Tiene mascotas': data.tiene_mascotas,

      // --- BLOQUE SALUD (Sincronizado con tus logs) ---
      'Todos los miembros de tu hogar tienen cubrimiento en salud (EPS, Sisbén o póliza de salud)': data.cubrimiento_salud,
      'Tiene alguna de las siguientes afecciones de salud': Array.isArray(data.afecciones_salud) ? data.afecciones_salud.join(', ') : (data.afecciones_salud || ""),
      '¿Cuáles de las siguientes situaciones están presentes en tu vida familiar?': Array.isArray(data.situaciones_familiares) ? data.situaciones_familiares.join(', ') : (data.situaciones_familiares || ""),
      '¿Cuentas con una red de apoyo, es decir, una o más personas que te pueden apoyar emocional, psicológica o económicamente en momentos de dificultad?': data.red_apoyo || "",
      
      // --- BLOQUE EMERGENCIA ---
      'Nombre y apellidos contacto de emergencia': data.emergencia_nombre || "",
      'Número de celular contacto de emergencia': data.emergencia_tel || "",
      'Parentesco contacto de emergencia': data.emergencia_parentesco || "",

      // --- BLOQUE EDUCACIÓN ---
      'Selecciona el último nivel académico que hayas aprobado': data.ultimo_nivel || "",
      'Indica los títulos técnicos, tecnológicos, pregrados y posgrados obtenidos': data.titulos || "",
      '¿Te encuentras cursando en estos momentos algún nivel de educación formal, cuál?': data.estudia_actualmente || "",

      // --- BLOQUE FINANZAS (Cuidado con los espacios aquí) ---
      '¿Cuánto suman en promedio el total de tus  ingresos  en el mes?': data.ingresos || "", 
      'Eres responsable del 100% de la economía familiar (vivienda, educación, salud, alimentación, entre otros)': data.responsable_economia || "",
      'Selecciona los principales aspectos a los que destinas tus ingresos': Array.isArray(data.destino_ingresos) ? data.destino_ingresos.join(', ') : (data.destino_ingresos || ""),
      'Tus egresos superan tus ingresos': data.egresos_superan || "",
      'Ahorras y/o inviertes': data.ahorra || "", // Antes era ahorras_inviertes
      '¿Con qué propósito ahorras o te gustaría empezar ahorrar?': Array.isArray(data.propósito_ahorro) ? data.propósito_ahorro.join(', ') : (data.propósito_ahorro || ""),

      // --- BLOQUE VIVIENDA ---
      'Tipo de vivienda': data.tipo_vivienda || "",
      'Dirección de residencia ( Formato nomenclatura DIAN)': data.direccion || "",
      'Selecciona el estrato de tu casa de acuerdo a lo registrado en la cuenta de servicios públicos': data.estrato || "",
      '¿Con cuáles de los siguientes servicios NO cuenta tu vivienda?': Array.isArray(data.servicios_faltantes) ? data.servicios_faltantes.join(', ') : (data.servicios_faltantes || ""),
      '¿Tu vivienda presenta alguno de los siguientes factores de riesgo?': Array.isArray(data.riesgos_vivienda) ? data.riesgos_vivienda.join(', ') : (data.riesgos_vivienda || ""),
      ' ¿Cuáles son las necesidades de mejoramiento que identificas en tu vivienda?': Array.isArray(data.mejoramiento_vivienda) ? data.mejoramiento_vivienda.join(', ') : (data.mejoramiento_vivienda || ""),

      '¿Cuentas con medio de transporte propio?': data.transporte_propio || "",
      'Si la respuesta anterior fue sí, especifique que tipo de vehículo': data.tipo_vehiculo || "",

      '¿Cuál es el medio de transporte principal que usas para el desplazamiento a tu lugar de trabajo?': data.transporte_trabajo || "",
      '¿Conduces para cumplir específicamente las funciones de tu cargo? (desplazamiento entre sedes de trabajo, desplazamiento a Entidades gubernamentales o Instalaciones de Aliados, durante la jornada laboral).': data.conduce_por_cargo || "",


      '¿En qué inviertes tu tiempo libre?': Array.isArray(data.tiempo_libre) ? data.tiempo_libre.join(', ') : (data.tiempo_libre || ""),
      'Estado': 'Completado'
    };


        // 3. Ver el array final que se enviará (la fila completa)
        console.log("FILA FINAL (newRow):", newRow);


    // 3. Aplicar el mapeo al array que se enviará a Google
    headers.forEach((header, index) => {
      if (updateMap[header] !== undefined) {
        newRow[index] = updateMap[header];
      }
    });

    const lastCol = getColumnLetter(newRow.length - 1);

    // 4. Ejecutar la actualización en Google Sheets
    if (rowIndex === -1) {
      await axios.post(`${BASE_URL}/values/${encodeURIComponent(PRINCIPAL_SHEET + '!A1')}:append?valueInputOption=USER_ENTERED`, 
        { values: [newRow] }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } else {
      const range = `${PRINCIPAL_SHEET}!A${rowIndex + 1}:${lastCol}${rowIndex + 1}`;
      await axios.put(`${BASE_URL}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`, 
        { values: [newRow] }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
    }

    // 5. Guardar detalles en hojas secundarias
    if (data.familiares) await saveFamilyDetails(data.identificacion, data.familiares, token);
    if (data.detalle_mascotas) await savePetDetails(data.identificacion, data.detalle_mascotas, token);
    if (data.detalle_hijos) await saveChildrenDetails(data.identificacion, data.detalle_hijos, token);
    return true;
  } catch (error) {
    console.error('Error al actualizar Sheets:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Obtiene todos los colaboradores registrados para el panel de administración
 */
export const getAllCollaborators = async (token) => {
  try {
    const url = `${BASE_URL}/values/${PRINCIPAL_SHEET}!A:AZ`;
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) return [];

    const headers = rows[0];
    
    // Transformamos las filas en objetos usando los encabezados
    return rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      
      // Atajos comunes para que la tabla de administración no se rompa
      obj.email = row[1]; // Columna B
      obj.nombre = row[5]; // Columna F (ajusta según tu orden)
      obj.Fecha_Ultima_Actualizacion = row[0]; // Columna A
      return obj;
    });
  } catch (error) {
    console.error('Error al obtener todos los colaboradores:', error.response?.data || error.message);
    throw error;
  }
};