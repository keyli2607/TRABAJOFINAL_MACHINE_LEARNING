import React, { useState, useEffect } from 'react';
import { API_URL } from '../config';

const ModalPropiedad = ({ show, onClose, onSave, propiedad, editandoId }) => {
  const [formData, setFormData] = useState({
    tipo: "",
    precio: "",
    area: "",
    ciudad: "",
    direccion: "",
    habitaciones: "",
    banos: "",
    img: ""
  });

  const [archivoFoto, setArchivoFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [errorFoto, setErrorFoto] = useState("");

  const obtenerURLImagen = (imgPath) => {
    if (!imgPath) return null;
    const ruta = String(imgPath).trim();
    if (ruta.startsWith('/uploads/')) return `${API_URL}${ruta}`;
    if (ruta.startsWith('http://') || ruta.startsWith('https://')) return ruta;
    if (ruta.startsWith('data:') || ruta.startsWith('blob:')) return ruta;
    if (!ruta.includes('/') && /\.(jpe?g|png|gif|webp)$/i.test(ruta)) return `${API_URL}/uploads/${ruta}`;
    return null;
  };

  useEffect(() => {
    if (propiedad) {
      setFormData(propiedad);
      setPreviewFoto(propiedad.img ? obtenerURLImagen(propiedad.img) : null);
    } else {
      setFormData({
        tipo: "",
        precio: "",
        area: "",
        ciudad: "",
        direccion: "",
        habitaciones: "",
        banos: "",
        img: ""
      });
      setPreviewFoto(null);
    }
    setArchivoFoto(null);
    setErrorFoto("");
  }, [propiedad, show]);

  const handleChange = (campo, valor) => setFormData({ ...formData, [campo]: valor });

  const handleFotoSeleccionada = (event) => {
    const archivo = event.target.files[0];
    if (archivo) {
      if (!archivo.type.startsWith('image/')) {
        setErrorFoto("Por favor, selecciona un archivo de imagen");
        return;
      }
      if (archivo.size > 5 * 1024 * 1024) {
        setErrorFoto("La imagen debe ser menor a 5MB");
        return;
      }
      setArchivoFoto(archivo);
      setErrorFoto("");
      const reader = new FileReader();
      reader.onloadend = () => setPreviewFoto(reader.result);
      reader.readAsDataURL(archivo);
    }
  };

  const handleGuardar = () => {
    if (!formData.tipo || !formData.precio || !formData.area || !formData.ciudad) {
      alert("Completa los campos obligatorios");
      return;
    }
    onSave(formData, archivoFoto);
  };

  if (!show) return null;

  return (
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <i className="bi bi-building me-2"></i>
              {editandoId ? "Editar Propiedad" : "Agregar Nueva Propiedad"}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Tipo de propiedad *</label>
                <select className="form-select" value={formData.tipo} onChange={e => handleChange('tipo', e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="DEPARTAMENTO">Departamento</option>
                  <option value="CASA URBANA">Casa Urbana</option>
                  <option value="OFICINA">Oficina</option>
                  <option value="TERRENO">Terreno</option>
                  <option value="LOCAL COMERCIAL">Local Comercial</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Precio *</label>
                <input type="text" className="form-control" placeholder="Ej: 858480" value={formData.precio} onChange={e => handleChange('precio', e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Área (m²) *</label>
                <input type="text" className="form-control" placeholder="Ej: 103.70" value={formData.area} onChange={e => handleChange('area', e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Ciudad *</label>
                <input type="text" className="form-control" placeholder="Ej: Lima, Miraflores" value={formData.ciudad} onChange={e => handleChange('ciudad', e.target.value)} />
              </div>
              <div className="col-md-12">
                <label className="form-label">Dirección</label>
                <input type="text" className="form-control" placeholder="Dirección completa" value={formData.direccion} onChange={e => handleChange('direccion', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Habitaciones</label>
                <input type="text" className="form-control" placeholder="Ej: 3" value={formData.habitaciones} onChange={e => handleChange('habitaciones', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Baños</label>
                <input type="text" className="form-control" placeholder="Ej: 2" value={formData.banos} onChange={e => handleChange('banos', e.target.value)} />
              </div>
              <div className="col-md-12">
                <label className="form-label">📸 Foto de la Propiedad</label>
                {errorFoto && (
                  <div className="alert alert-warning alert-sm mb-2 py-1">
                    <i className="bi bi-exclamation-triangle-fill me-1"></i>{errorFoto}
                  </div>
                )}
                <input type="file" className="form-control" accept="image/*" onChange={handleFotoSeleccionada} />
                {previewFoto && (
                  <div className="mt-2">
                    <img src={previewFoto} alt="Preview" style={{ maxWidth: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "8px", border: "2px solid #28a745" }} />
                    <p className="text-success small mt-2">✓ Imagen seleccionada</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleGuardar}>
              <i className="bi bi-check-circle me-1"></i>
              {editandoId ? "Actualizar" : "Agregar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalPropiedad;
