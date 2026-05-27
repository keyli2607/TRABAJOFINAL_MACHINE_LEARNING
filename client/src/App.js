import { useState, useEffect, useCallback } from 'react';
import Axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';
import ModalPropiedad from './components/ModalPropiedad';
import { API_URL, PLACEHOLDER_PROPIEDAD } from './config';
import { createHandleCatalogNav, createHandleAdminValorTotal } from './buttonHandlers';
import PublicNav from './components/PublicNav';
import AdminDashboard from './components/AdminDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import PropertyCard from './components/PropertyCard';
import PropertyDetail from './components/PropertyDetail';

function App() {
  const [vista, setVista] = useState('catalogo');
  const [isLogged, setIsLogged] = useState(false);
  const [usuarioId, setUsuarioId] = useState(null);
  const [usuarioNombre, setUsuarioNombre] = useState("");
  const [rol, setRol] = useState('PROPIETARIO');
  const [filterTipo, setFilterTipo] = useState('TODAS');
  const [searchTerm, setSearchTerm] = useState('');
  const [precioMin] = useState('');
  const [precioMax] = useState('');
  const [selectedOperation] = useState('VENTA');
  const [viewMode] = useState('grid');
  const [sortOption] = useState('relevance');
  const [publicSection, setPublicSection] = useState('buscar');
  const [historialPropiedades, setHistorialPropiedades] = useState([]);
  const [ownerTab, setOwnerTab] = useState('propiedades');
  const [predictionData, setPredictionData] = useState({
    tipo: '',
    area: '',
    habitaciones: '',
    banos: '',
    ciudad: '',
    antiguedad: '',
    estado: 'BUENO'
  });
  const [predictionGraph, setPredictionGraph] = useState(null);
  const [predictionGraphs, setPredictionGraphs] = useState([]);
  const [predictedPrice, setPredictedPrice] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactProperty, setContactProperty] = useState(null);
  const [propiedadDetalle, setPropiedadDetalle] = useState(null);
  const [propietarios, setPropietarios] = useState([]);
  const [cargandoPropietarios, setCargandoPropietarios] = useState(false);
  const [adminTab, setAdminTab] = useState('propiedades');
  const [adminView, setAdminView] = useState('dashboard');
  const [ownerContactData, setOwnerContactData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    empresa: ''
  });

  const ADMIN_USER = {
    dni: '74279019',
    password: 'keyli2607',
    nombre: 'Administrador'
  };
  
  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [propiedadSeleccionada, setPropiedadSeleccionada] = useState(null);

  // Estados de Registro

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);

  // Estados de Login
  const [dniLogin, setDniLogin] = useState("");
  const [passLogin, setPassLogin] = useState("");

  // Estados de carga
  const [cargando, setCargando] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState("");
  const [errorLogin, setErrorLogin] = useState("");

  // Propiedades
  const [propiedades, setPropiedades] = useState([]);
  const [cargandoPropiedades, setCargandoPropiedades] = useState(false);

  const obtenerImagenPropiedad = useCallback((propiedad) => {
    return (
      propiedad?.img ||
      propiedad?.imagen ||
      propiedad?.foto ||
      propiedad?.foto_propiedad ||
      propiedad?.fotoPropiedad ||
      propiedad?.image ||
      propiedad?.url_imagen ||
      propiedad?.foto_url ||
      ""
    );
  }, []);

  const normalizarPropiedad = useCallback((propiedad) => ({
    ...propiedad,
    img: obtenerImagenPropiedad(propiedad)
  }), [obtenerImagenPropiedad]);

  // Cargar propiedades
  const cargarPropiedades = useCallback(async () => {
    setCargandoPropiedades(true);
    try {
      const response = await Axios.get(`${API_URL}/propiedades`);
      setPropiedades(response.data.map(normalizarPropiedad));
    } catch (error) {
      console.error("Error:", error);
      setPropiedades([
        { id: 1, tipo: "DEPARTAMENTO", precio: "829247", area: "147.13", ciudad: "Arequipa, Arequipa", direccion: "Calle Colón 123", habitaciones: "3", banos: "2", img: "https://placehold.co/600x400/e9ecef/6c757d?text=Departamento", propietario: "María Gonzales", email: "maria.gonzales@remax.com", telefono: "+51 987 654 321", empresa: "REMAX SELECT" },
        { id: 2, tipo: "CASA DE PLAYA", precio: "1675800", area: "332.00", ciudad: "Lima, Cañete, Cerro Azul", direccion: "Av. Costa Verde 456", habitaciones: "4", banos: "3", img: "https://placehold.co/600x400/e9ecef/6c757d?text=Casa+de+Playa", propietario: "Carlos Ramírez", email: "carlos.ramirez@easyhouse.pe", telefono: "+51 999 123 456", empresa: "REMAX EASY HOUSE" },
        { id: 3, tipo: "DEPARTAMENTO", precio: "889200", area: "182.00", ciudad: "Lima, Lima, Lince", direccion: "Jr. Los Olivos 789", habitaciones: "2", banos: "2", img: "https://placehold.co/600x400/e9ecef/6c757d?text=Departamento", propietario: "Ana Villanueva", email: "ana.villanueva@remaxagil.com", telefono: "+51 912 345 678", empresa: "REMAX AGIL" },
      ]);
    } finally {
      setCargandoPropiedades(false);
    }
  }, [normalizarPropiedad]);

  const cargarPropietarios = useCallback(async () => {
    setCargandoPropietarios(true);
    try {
      const response = await Axios.get(`${API_URL}/propietarios`);
      setPropietarios(response.data);
    } catch (error) {
      console.error("Error al cargar propietarios:", error);
      setPropietarios([]);
    } finally {
      setCargandoPropietarios(false);
    }
  }, []);

  useEffect(() => {
    cargarPropiedades();
    cargarPropietarios();
  }, [cargarPropiedades, cargarPropietarios]);

  const agregarPropiedad = async (formData, archivoFoto) => {
    const propiedadConContacto = {
      ...formData,
      propietario_id: usuarioId,
      propietario: ownerContactData.nombre || formData.propietario || 'Propietario',
      email: ownerContactData.email || formData.email || 'contacto@inmobiliaria.com',
      telefono: ownerContactData.telefono || formData.telefono || '+51999999999',
      empresa: ownerContactData.empresa || formData.empresa || 'Agencia Inmobiliaria'
    };

    try {
      if (archivoFoto) {
        // Enviar con archivo
        const formDataMultipart = new FormData();
        Object.keys(propiedadConContacto).forEach(key => {
          formDataMultipart.append(key, propiedadConContacto[key]);
        });
        formDataMultipart.append("fotoPropiedad", archivoFoto);

        if (editandoId) {
          await Axios.put(`${API_URL}/propiedades/${editandoId}`, formDataMultipart, {
            headers: { "Content-Type": "multipart/form-data" }
          });
          alert("Propiedad actualizada");
          agregarAlHistorial(propiedadConContacto, 'actualizada');
        } else {
          await Axios.post(`${API_URL}/propiedades`, formDataMultipart, {
            headers: { "Content-Type": "multipart/form-data" }
          });
          alert("Propiedad agregada");
          agregarAlHistorial(propiedadConContacto, 'agregada');
        }
      } else {
        // Enviar sin archivo (solo JSON)
        if (editandoId) {
          await Axios.put(`${API_URL}/propiedades/${editandoId}`, propiedadConContacto);
          alert("Propiedad actualizada");
          agregarAlHistorial(propiedadConContacto, 'actualizada');
        } else {
          await Axios.post(`${API_URL}/propiedades`, propiedadConContacto);
          alert("Propiedad agregada");
          agregarAlHistorial(propiedadConContacto, 'agregada');
        }
      }
      cerrarModal();
      cargarPropiedades();
    } catch (error) {
      console.error("Error al guardar propiedad:", error);
      const mensaje = error.response?.data?.mensaje || "No se pudo guardar la propiedad en la base de datos";
      alert(mensaje);
      cerrarModal();
    }
  };

  const eliminarPropiedad = async (id) => {
    if (window.confirm("¿Eliminar propiedad?")) {
      const propiedadAEliminar = propiedades.find(p => p.id === id);
      try {
        await Axios.delete(`${API_URL}/propiedades/${id}`);
        alert("Eliminada");
        if (propiedadAEliminar) agregarAlHistorial(propiedadAEliminar, 'eliminada');
      } catch (error) {
        setPropiedades(propiedades.filter(p => p.id !== id));
        alert("Eliminada");
        if (propiedadAEliminar) agregarAlHistorial(propiedadAEliminar, 'eliminada');
      }
      cargarPropiedades();
    }
  };

  const abrirModalEditar = (propiedad) => {
    setEditandoId(propiedad.id);
    setPropiedadSeleccionada(propiedad);
    setShowModal(true);
  };

  const abrirModalAgregar = () => {
    setEditandoId(null);
    setPropiedadSeleccionada(null);
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditandoId(null);
    setPropiedadSeleccionada(null);
  };

  const abrirModalContacto = (propiedad) => {
    if (isLogged && rol === 'PROPIETARIO') {
      return;
    }

    const propiedadConContacto = {
      ...propiedad,
      propietario: propiedad.propietario || ownerContactData.nombre || 'Propietario',
      email: propiedad.email || ownerContactData.email || 'contacto@inmobiliaria.com',
      telefono: propiedad.telefono || ownerContactData.telefono || '+51999999999',
      empresa: propiedad.empresa || ownerContactData.empresa || 'Agencia Inmobiliaria'
    };
    setContactProperty(propiedadConContacto);
    setShowContactModal(true);
  };

  const cerrarModalContacto = () => {
    setShowContactModal(false);
    setContactProperty(null);
  };

  const abrirDetallePropiedad = (propiedad) => {
    setPropiedadDetalle(propiedad);
    setVista('detalle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const volverDesdeDetalle = () => {
    setPropiedadDetalle(null);
    setVista('catalogo');
  };

  // Manejadores de botones importados desde buttonHandlers
  // Se crean con useCallback para mantener referencias estables

  const handleCatalogNav = createHandleCatalogNav(setVista, setPublicSection);

  const validarRegistro = () => {
    if (!nombre.trim()) return "Nombre requerido";
    if (!correo.trim()) return "Correo requerido";
    if (!/^\S+@\S+\.\S+$/.test(correo)) return "Correo inválido";
    if (!dni.trim()) return "DNI requerido";
    if (!/^\d{8,}$/.test(dni)) return "DNI mínimo 8 dígitos";
    if (password.length < 6) return "Contraseña mínimo 6 caracteres";
    return "";
  };

  const agregarPropietario = async () => {
    const error = validarRegistro();
    if (error) {
      setErrorRegistro(error);
      return;
    }
    setCargando(true);
    setErrorRegistro("");
    try {
      const formData = new FormData();
      formData.append("nombre", nombre);
      formData.append("correo", correo);
      formData.append("dni", dni);
      formData.append("password", password);
      formData.append("telefono", telefono);
      formData.append("rol", "PROPIETARIO");
      
      if (fotoPerfil) {
        formData.append("fotoPerfil", fotoPerfil);
      }

      await Axios.post(`${API_URL}/create`, formData);
      alert("¡Registro exitoso!");
      limpiarRegistro();
      setVista('login');
    } catch (err) {
      console.error("❌ Error detallado en registro:", err.response?.data || err.message);
      const mensajeError = err.response?.data?.mensaje || "Error de conexión con el servidor";
      setErrorRegistro(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  const iniciarSesion = async () => {
    if (!dniLogin.trim() || !passLogin.trim()) {
      setErrorLogin("DNI y contraseña requeridos");
      return;
    }
    setCargando(true);
    setErrorLogin("");
    try {
      const isAdmin = dniLogin === ADMIN_USER.dni && passLogin === ADMIN_USER.password;
      if (isAdmin) {
        alert("¡Bienvenido/a " + ADMIN_USER.nombre + "!");
        setUsuarioId(null);
        setUsuarioNombre(ADMIN_USER.nombre);
        setRol('ADMIN');
        setIsLogged(true);
        limpiarLogin();
        return;
      }

        const response = await Axios.post(`${API_URL}/login`, {
        dni: dniLogin,
        password: passLogin
      });
      alert("¡Bienvenido/a " + response.data.usuario + "!");
      setUsuarioId(response.data.id);
      setUsuarioNombre(response.data.usuario);
      setRol(response.data.rol || 'PROPIETARIO');
      setIsLogged(true);
      limpiarLogin();
    } catch (error) {
      setErrorLogin(error.response?.data?.mensaje || "Datos incorrectos");
    } finally {
      setCargando(false);
    }
  };

  const cerrarSesion = () => {
    setIsLogged(false);
    setUsuarioId(null);
    setUsuarioNombre("");
    setRol('PROPIETARIO');
    setVista('login');
  };

  const limpiarRegistro = () => {
    setNombre("");
    setCorreo("");
    setDni("");
    setTelefono("");
    setPassword("");
    setFotoPerfil(null);
    setPreviewFoto(null);
    setErrorRegistro("");
  };

  const handleFotoSeleccionada = (event) => {
    const archivo = event.target.files[0];
    if (archivo) {
      // Validar que sea una imagen
      if (!archivo.type.startsWith('image/')) {
        setErrorRegistro("Por favor, selecciona un archivo de imagen");
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (archivo.size > 5 * 1024 * 1024) {
        setErrorRegistro("La imagen debe ser menor a 5MB");
        return;
      }

      setFotoPerfil(archivo);
      setErrorRegistro("");

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result);
      };
      reader.readAsDataURL(archivo);
    }
  };

  const limpiarLogin = () => {
    setDniLogin("");
    setPassLogin("");
    setErrorLogin("");
  };

  const cambiarVista = (nuevaVista) => {
    setVista(nuevaVista);
    setErrorRegistro("");
    setErrorLogin("");
    setCargando(false);
  };

  const formatearPrecio = (precio) => {
    const numero = parseFloat(String(precio).replace(/[^0-9.-]/g, ''));
    if (isNaN(numero)) return "S/. 0";
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(numero);
  };

  const formatearPrecioUSD = (precio) => {
    const numero = parseFloat(String(precio).replace(/[^0-9.-]/g, ''));
    if (isNaN(numero)) return "USD 0";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(numero / 3.7);
  };

  // Función para resolver URLs de imagen correctamente
  const obtenerURLImagen = (imgPath) => {
    if (!imgPath) {
      return PLACEHOLDER_PROPIEDAD;
    }

    const ruta = String(imgPath).trim();
    
    // Si es URL absoluta o relativa del servidor, agrega la URL base
    if (ruta.startsWith('/uploads/')) {
      return `${API_URL}${ruta}`;
    }
    
    // Si ya es URL completa (http/https), devuelve tal cual
    if (
      ruta.startsWith('http://') ||
      ruta.startsWith('https://') ||
      ruta.startsWith('data:') ||
      ruta.startsWith('blob:')
    ) {
      return ruta;
    }

    if (!ruta.includes('/') && /\.(jpe?g|png|gif|webp)$/i.test(ruta)) {
      return `${API_URL}/uploads/${ruta}`;
    }
    
    // Por defecto, devuelve placeholder
    return PLACEHOLDER_PROPIEDAD;
  };

  const agregarAlHistorial = (propiedad, accion, precioPredicho = null) => {
    const entradaHistorial = {
      id: Date.now(),
      propiedad: { ...propiedad },
      accion,
      precioPredicho,
      fecha: new Date().toLocaleString('es-PE')
    };
    setHistorialPropiedades(prev => [entradaHistorial, ...prev]);
  };

  const predecirPrecio = async () => {
    const { tipo, area, habitaciones, banos, ciudad, antiguedad, estado } = predictionData;
    if (!tipo || !area || !habitaciones || !banos || !ciudad || antiguedad === '' || !estado) {
      alert("Completa todos los campos para la predicción");
      return;
    }

    setCargando(true);
    try {
      // Envía los datos de predicción incluyendo el usuario logueado
      const payload = {
        ...predictionData,
        propietario_id: usuarioId
      };

      const response = await Axios.post(`${API_URL}/predict`, payload);
      const predicted = response.data; 
      // El servidor de Python debe devolver { amount, min, max, precision }
      
      setPredictedPrice(predicted);
      setPredictionGraphs(predicted.graphs || []);

      const entradaPrediccion = {
        ...predictionData,
        precioPredicho: predicted.amount,
        rangoInferior: predicted.min,
        rangoSuperior: predicted.max,
        precision: predicted.precision,
        modeloUsado: 'Motor IA Real (Python + kc_house_data)'
      };

      if (predicted.graph_base64) {
        setPredictionGraph(predicted.graph_base64);
      } else if (predicted.graphs && predicted.graphs.length) {
        setPredictionGraph(predicted.graphs[0].image_base64);
      } else {
        setPredictionGraph(null);
      }
      agregarAlHistorial(entradaPrediccion, 'predicción realizada', predicted.amount);
    } catch (error) {
      console.error("Error en predicción:", error);
      alert("El motor de IA no está respondiendo. Asegúrate de que entrenamiento_api.py esté corriendo.");
    } finally {
      setCargando(false);
    }
  };

  const limpiarPrediccion = () => {
    setPredictionData({
      tipo: '',
      area: '',
      habitaciones: '',
      banos: '',
      ciudad: '',
      antiguedad: '',
      estado: 'BUENO'
    });
    setPredictionGraph(null);
    setPredictionGraphs([]);
    setPredictedPrice(null);
  };

  // Modelo de Machine Learning simulado - Regresión Lineal Múltiple
  const propiedadesFiltradas = propiedades
    .filter((prop) => {
      const texto = `${prop.tipo} ${prop.ciudad} ${prop.direccion} ${prop.empresa}`.toLowerCase();
      const term = searchTerm.toLowerCase();
      const precio = parseFloat(prop.precio) || 0;
      const minValido = !precioMin || precio >= parseFloat(precioMin);
      const maxValido = !precioMax || precio <= parseFloat(precioMax);
      const tipoValido = filterTipo === 'TODAS' || prop.tipo.toUpperCase().includes(filterTipo);
      const operacionValida = selectedOperation === 'VENTA'
        ? true
        : selectedOperation === 'ALQUILER'
          ? !['TERRENO', 'LOCAL COMERCIAL'].includes(prop.tipo)
          : ['TERRENO', 'LOCAL COMERCIAL'].includes(prop.tipo);
      return tipoValido && minValido && maxValido && operacionValida && (!term || texto.includes(term));
    })
    .sort((a, b) => {
      const precioA = parseFloat(a.precio) || 0;
      const precioB = parseFloat(b.precio) || 0;
      const areaA = parseFloat(a.area) || 0;
      const areaB = parseFloat(b.area) || 0;

      switch (sortOption) {
        case 'priceAsc':
          return precioA - precioB;
        case 'priceDesc':
          return precioB - precioA;
        case 'areaDesc':
          return areaB - areaA;
        default:
          return 0;
      }
    });

  const propiedadesDelPropietario = propiedades.filter((prop) => (
    usuarioId && String(prop.propietario_id) === String(usuarioId)
  ));

  const renderPropertyCards = (showActions = false, showRequest = false, soloPropietario = false) => {
    const listaPropiedades = soloPropietario
      ? propiedadesFiltradas.filter((prop) => usuarioId && String(prop.propietario_id) === String(usuarioId))
      : propiedadesFiltradas;

    if (!listaPropiedades.length && !cargandoPropiedades) {
      return (
        <div className="text-center py-5">
          <i className="bi bi-search fs-1 text-muted"></i>
          <p className="text-muted mt-3">No se encontraron propiedades.</p>
          {showActions && (
            <button className="btn btn-primary" onClick={abrirModalAgregar}>
              <i className="bi bi-plus-circle me-1"></i>
              Agregar propiedad
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="row g-4">
        {listaPropiedades.map((prop) => (
          <PropertyCard
            key={prop.id}
            prop={prop}
            viewMode={viewMode}
            showActions={showActions}
            showRequest={showRequest}
            abrirDetallePropiedad={abrirDetallePropiedad}
            abrirModalEditar={abrirModalEditar}
            eliminarPropiedad={eliminarPropiedad}
            abrirModalContacto={abrirModalContacto}
            obtenerURLImagen={obtenerURLImagen}
            obtenerImagenPropiedad={obtenerImagenPropiedad}
            formatearPrecio={formatearPrecio}
            formatearPrecioUSD={formatearPrecioUSD}
            isLogged={isLogged}
            rol={rol}
          />
        ))}
      </div>
    );
  };

  const handleSaveContactData = () => {
    if (!ownerContactData.nombre.trim() || !ownerContactData.email.trim()) {
      alert("Nombre y email son obligatorios");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(ownerContactData.email)) {
      alert("Email inválido");
      return;
    }
    localStorage.setItem('ownerContactData', JSON.stringify(ownerContactData));
    alert("Datos de contacto guardados exitosamente");
  };

  const loadContactData = () => {
    const saved = localStorage.getItem('ownerContactData');
    if (saved) {
      setOwnerContactData(JSON.parse(saved));
    }
  };

  // Cargar datos al iniciar
  useEffect(() => {
    loadContactData();
  }, []);

  const handleAdminValorTotal = createHandleAdminValorTotal(setAdminView, setAdminTab);

  const renderCatalogDashboard = (showLoginButtons = false) => (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2>Catálogo de propiedades</h2>
          <p className="text-muted">Explora las mejores opciones disponibles.</p>
        </div>
        {showLoginButtons && (
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary" onClick={() => cambiarVista('login')}>
              Iniciar sesión
            </button>
            <button className="btn btn-outline-secondary" onClick={() => cambiarVista('registro')}>
              Registrarse
            </button>
          </div>
        )}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por tipo, ciudad o dirección"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-light"><i className="bi bi-list"></i></span>
            <select className="form-select" value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)}>
              <option value="TODAS">Todas las categorías</option>
              <option value="DEPARTAMENTO">Departamento</option>
              <option value="CASA DE PLAYA">Casa de playa</option>
              <option value="OFICINA">Oficina</option>
              <option value="TERRENO">Terreno</option>
              <option value="LOCAL COMERCIAL">Local comercial</option>
            </select>
          </div>
        </div>
      </div>

      {cargandoPropiedades ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : renderPropertyCards(false, true)}
    </div>
  );

  const renderPublicCatalog = () => (
    <div className="min-vh-100 bg-light">
      <PublicNav publicSection={publicSection} handleCatalogNav={handleCatalogNav} cambiarVista={cambiarVista} />
      {renderCatalogDashboard(false)}
    </div>
  );

  if (vista === 'detalle' && propiedadDetalle) {
    return (
      <>
        <PropertyDetail
          prop={propiedadDetalle}
          volverDesdeDetalle={volverDesdeDetalle}
          obtenerURLImagen={obtenerURLImagen}
          obtenerImagenPropiedad={obtenerImagenPropiedad}
          formatearPrecio={formatearPrecio}
          formatearPrecioUSD={formatearPrecioUSD}
          abrirModalContacto={abrirModalContacto}
        />
        {showContactModal && contactProperty && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModalContacto}>
            <div className="modal-dialog modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-content">
                <div className="modal-header bg-success text-white">
                  <h5 className="modal-title">
                    <i className="bi bi-telephone me-2"></i>
                    Contactar Propietario
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={cerrarModalContacto}></button>
                </div>
                <div className="modal-body">
                  <p><strong>Propietario:</strong> {contactProperty.propietario || 'No especificado'}</p>
                  <p><strong>Email:</strong> {contactProperty.email || 'contacto@inmobiliaria.com'}</p>
                  <p><strong>Telefono:</strong> {contactProperty.telefono || '+51 999 999 999'}</p>
                  <div className="d-flex gap-2">
                    <a href={`mailto:${contactProperty.email || 'contacto@inmobiliaria.com'}`} className="btn btn-primary flex-grow-1">Email</a>
                    <a href={`tel:${contactProperty.telefono || '+51999999999'}`} className="btn btn-primary flex-grow-1">Llamar</a>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={cerrarModalContacto}>Cerrar</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (isLogged) {
    return (
      <>
        <div className="min-vh-100 bg-light">
          <nav className="navbar navbar-dark bg-primary shadow-sm">
            <div className="container">
              <span className="navbar-brand">
                <i className="bi bi-building me-2"></i>
                Horizonte Urbano
              </span>
              <div className="d-flex align-items-center gap-3">
                <span className="text-white">
                  <i className="bi bi-person-circle me-1"></i>
                  {usuarioNombre} {rol === 'PROPIETARIO' && <small className="text-white-50">(propietario)</small>}
                  {rol === 'ADMIN' && <small className="text-white-50">(administrador)</small>}
                </span>
                <button className="btn btn-outline-light" onClick={cerrarSesion}>
                  <i className="bi bi-box-arrow-right me-1"></i>
                  Salir
                </button>
              </div>
            </div>
          </nav>

          {rol === 'ADMIN' && (
            <AdminDashboard
              adminView={adminView}
              setAdminView={setAdminView}
              adminTab={adminTab}
              setAdminTab={setAdminTab}
              propietarios={propietarios}
              propiedades={propiedades}
              cargandoPropiedades={cargandoPropiedades}
              cargandoPropietarios={cargandoPropietarios}
              renderPropertyCards={renderPropertyCards}
              handleAdminValorTotal={handleAdminValorTotal}
              formatearPrecio={formatearPrecio}
              obtenerURLImagen={obtenerURLImagen}
            />
          )}

          {rol === 'CLIENTE' && renderCatalogDashboard()}

          {(rol === 'PROPIETARIO' || !rol) && (
              <OwnerDashboard
              abrirModalAgregar={abrirModalAgregar}
              ownerTab={ownerTab}
              setOwnerTab={setOwnerTab}
              cargandoPropiedades={cargandoPropiedades}
              renderPropertyCards={renderPropertyCards}
              propiedadesDelPropietario={propiedadesDelPropietario}
              formatearPrecio={formatearPrecio}
              historialPropiedades={historialPropiedades}
              predictionData={predictionData}
              setPredictionData={setPredictionData}
              predictedPrice={predictedPrice}
              predecirPrecio={predecirPrecio}
              limpiarPrediccion={limpiarPrediccion}
              ownerContactData={ownerContactData}
              predictionGraph={predictionGraph}
              setOwnerContactData={setOwnerContactData}
              handleSaveContactData={handleSaveContactData}
              usuarioId={usuarioId}
            />
          )}
        </div>

        <ModalPropiedad
          show={showModal}
          onClose={cerrarModal}
          onSave={agregarPropiedad}
          propiedad={propiedadSeleccionada}
          editandoId={editandoId}
        />

        {showContactModal && contactProperty && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModalContacto}>
            <div className="modal-dialog modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-content">
                <div className="modal-header bg-success text-white">
                  <h5 className="modal-title">
                    <i className="bi bi-telephone me-2"></i>
                    Contactar Propietario
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={cerrarModalContacto}></button>
                </div>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="card border-0 bg-light">
                        <div className="card-body">
                          <h6 className="card-title">
                            <i className="bi bi-house-door me-2"></i>
                            Propiedad
                          </h6>
                          <p className="mb-1"><strong>{contactProperty.tipo}</strong></p>
                          <p className="mb-1 text-muted small">
                            <i className="bi bi-geo-alt-fill me-1"></i>
                            {contactProperty.ciudad}
                          </p>
                          <p className="mb-1 text-muted small">{contactProperty.direccion || 'Sin dirección registrada'}</p>
                          <p className="mb-0 text-primary fw-bold">{formatearPrecio(contactProperty.precio)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card border-0 bg-light">
                        <div className="card-body">
                          <h6 className="card-title">
                            <i className="bi bi-person-circle me-2"></i>
                            Información de Contacto
                          </h6>
                          <div className="mb-3">
                            <p className="mb-1">
                              <i className="bi bi-person me-2"></i>
                              <strong>Propietario:</strong> {contactProperty.propietario || 'No especificado'}
                            </p>
                            <p className="mb-1">
                              <i className="bi bi-envelope me-2"></i>
                              <strong>Email:</strong> {contactProperty.email || 'contacto@inmobiliaria.com'}
                            </p>
                            <p className="mb-1">
                              <i className="bi bi-telephone me-2"></i>
                              <strong>Teléfono:</strong> {contactProperty.telefono || '+51 999 999 999'}
                            </p>
                            <p className="mb-1">
                              <i className="bi bi-building me-2"></i>
                              <strong>Empresa:</strong> {contactProperty.empresa || 'Agencia Inmobiliaria'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h6>
                      <i className="bi bi-chat-dots me-2"></i>
                      Enviar Mensaje
                    </h6>
                    <div className="alert alert-info">
                      <i className="bi bi-info-circle me-2"></i>
                      Para contactar al propietario, puedes comunicarte directamente usando la información proporcionada arriba.
                    </div>
                    <div className="d-flex gap-2">
                      <a
                        href={`mailto:${contactProperty.email || 'contacto@inmobiliaria.com'}?subject=Interesado en propiedad ${contactProperty.tipo} - ${contactProperty.ciudad}&body=Hola, estoy interesado en la propiedad ${contactProperty.tipo} ubicada en ${contactProperty.ciudad}. Me gustaría obtener más información.`}
                        className="btn btn-primary flex-grow-1"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="bi bi-envelope me-1"></i>
                        Enviar Email
                      </a>
                      <a
                        href={`tel:${contactProperty.telefono || '+51999999999'}`}
                        className="btn btn-success flex-grow-1"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="bi bi-telephone me-1"></i>
                        Llamar
                      </a>
                      <a
                        href={`https://wa.me/${(contactProperty.telefono || '+51999999999').replace(/\s+/g, '')}?text=Hola, estoy interesado en la propiedad ${contactProperty.tipo} en ${contactProperty.ciudad}`}
                        className="btn btn-success flex-grow-1"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="bi bi-whatsapp me-1"></i>
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={cerrarModalContacto}>
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (!isLogged && vista === 'catalogo') {
    return renderPublicCatalog();
  }

  return (
    <div className="min-vh-100 d-flex align-items-center auth-shell">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="d-flex mb-4 p-1 rounded-3 auth-tabs">
              <button
                className={`flex-grow-1 py-2 rounded-3 border-0 fw-semibold ${vista === 'login' ? 'bg-white text-primary shadow-sm' : 'bg-transparent text-white'}`}
                onClick={() => cambiarVista('login')}
              >
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Iniciar Sesión
              </button>
              <button
                className={`flex-grow-1 py-2 rounded-3 border-0 fw-semibold ${vista === 'registro' ? 'bg-white text-primary shadow-sm' : 'bg-transparent text-white'}`}
                onClick={() => cambiarVista('registro')}
              >
                <i className="bi bi-person-plus me-2"></i>
                Registrarse
              </button>
            </div>

            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="card-body p-5">
                {vista === 'login' ? (
                  <div>
                    <div className="text-center mb-4">
                      <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                        <i className="bi bi-person-circle fs-1 text-primary"></i>
                      </div>
                      <h2 className="fw-bold">Bienvenido</h2>
                      <p className="text-muted">Ingresa tus credenciales</p>
                    </div>

                    {errorLogin && (
                      <div className="alert alert-danger">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        {errorLogin}
                      </div>
                    )}

                    <div className="d-flex flex-column gap-3">
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className="bi bi-person-badge"></i>
                        </span>
                        <input
                          className="form-control"
                          onChange={(e) => setDniLogin(e.target.value)}
                          value={dniLogin}
                          type="text"
                          placeholder="DNI"
                        />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className="bi bi-lock"></i>
                        </span>
                        <input
                          className="form-control"
                          onChange={(e) => setPassLogin(e.target.value)}
                          value={passLogin}
                          type="password"
                          placeholder="Contraseña"
                        />
                      </div>
                      <button
                        className="btn btn-primary w-100 py-2 fw-semibold"
                        onClick={iniciarSesion}
                        disabled={cargando}
                      >
                        {cargando ? 'Ingresando...' : 'Entrar'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-center mb-4">
                      <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                        <i className="bi bi-person-plus fs-1 text-success"></i>
                      </div>
                      <h2 className="fw-bold">Crear Cuenta</h2>
                      <p className="text-muted">Completa tus datos</p>
                    </div>

                    {errorRegistro && (
                      <div className="alert alert-danger">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        {errorRegistro}
                      </div>
                    )}

                    <div className="d-flex flex-column gap-2">
                      {previewFoto && (
                        <div className="text-center mb-3">
                          <img
                            src={previewFoto}
                            alt="Preview"
                            className="rounded-circle"
                            style={{ width: '120px', height: '120px', objectFit: 'cover', border: '3px solid #28a745' }}
                          />
                          <p className="text-success small mt-2">Imagen seleccionada ✓</p>
                        </div>
                      )}
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-image"></i></span>
                        <input
                          className="form-control"
                          type="file"
                          accept="image/*"
                          onChange={handleFotoSeleccionada}
                          placeholder="Selecciona una foto de perfil"
                        />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-person"></i></span>
                        <input className="form-control" onChange={(e) => setNombre(e.target.value)} value={nombre} type="text" placeholder="Nombre completo" />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-envelope"></i></span>
                        <input className="form-control" onChange={(e) => setCorreo(e.target.value)} value={correo} type="email" placeholder="Correo electrónico" />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-card-text"></i></span>
                        <input className="form-control" onChange={(e) => setDni(e.target.value)} value={dni} type="text" placeholder="DNI" />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-telephone"></i></span>
                        <input className="form-control" onChange={(e) => setTelefono(e.target.value)} value={telefono} type="tel" placeholder="Teléfono" />
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light"><i className="bi bi-key"></i></span>
                        <input className="form-control" onChange={(e) => setPassword(e.target.value)} value={password} type="password" placeholder="Contraseña (mínimo 6 caracteres)" />
                      </div>
                      <button
                        className="btn btn-success w-100 mt-3 py-2 fw-semibold"
                        onClick={agregarPropietario}
                        disabled={cargando}
                      >
                        {cargando ? 'Registrando...' : 'Registrar'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="text-center mt-4">
              <small className="text-white-50">
                <i className="bi bi-shield-check me-1"></i>
                Datos seguros y encriptados
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
