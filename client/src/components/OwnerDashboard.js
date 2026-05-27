import React from 'react';

const OwnerDashboard = ({
  abrirModalAgregar,
  ownerTab,
  setOwnerTab,
  cargandoPropiedades,
  renderPropertyCards,
  propiedadesDelPropietario,
  formatearPrecio,
  historialPropiedades,
  predictionData,
  setPredictionData,
  predictedPrice,
  predictionGraph,
  predictionGraphs,
  predecirPrecio,
  limpiarPrediccion,
  ownerContactData,
  setOwnerContactData,
  handleSaveContactData,
  usuarioId
}) => {
  const historialVisible = historialPropiedades.filter(entry => {
    if (!usuarioId) return true;
    return !entry.propiedad.propietario_id || String(entry.propiedad.propietario_id) === String(usuarioId);
  });
  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Panel de Propietario</h2>
          <p className="text-muted">Administra tus inmuebles con facilidad.</p>
        </div>
        <button className="btn btn-primary" onClick={abrirModalAgregar}>
          <i className="bi bi-plus-circle me-1"></i>
          Agregar propiedad
        </button>
      </div>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${ownerTab === 'propiedades' ? 'active' : ''}`} onClick={() => setOwnerTab('propiedades')}>
            <i className="bi bi-house me-1"></i>
            Mis Propiedades
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${ownerTab === 'historial' ? 'active' : ''}`} onClick={() => setOwnerTab('historial')}>
            <i className="bi bi-clock-history me-1"></i>
            Historial
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${ownerTab === 'prediccion' ? 'active' : ''}`} onClick={() => setOwnerTab('prediccion')}>
            <i className="bi bi-graph-up me-1"></i>
            Predicción de Precio
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${ownerTab === 'contacto' ? 'active' : ''}`} onClick={() => setOwnerTab('contacto')}>
            <i className="bi bi-person-lines-fill me-1"></i>
            Datos de Contacto
          </button>
        </li>
      </ul>

      {ownerTab === 'propiedades' && (
        <>
          {cargandoPropiedades ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          ) : renderPropertyCards(true, false, true)}

          <div className="row mt-5 g-3">
            <div className="col-md-3">
              <div className="card bg-primary text-white shadow-sm">
                <div className="card-body text-center">
                  <i className="bi bi-buildings fs-1"></i>
                  <h3 className="mt-2 mb-0">{propiedadesDelPropietario.length}</h3>
                  <p className="mb-0">Propiedades</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-success text-white shadow-sm">
                <div className="card-body text-center">
                  <i className="bi bi-cash-stack fs-1"></i>
                  <h3 className="mt-2 mb-0">{formatearPrecio(propiedadesDelPropietario.reduce((sum, p) => sum + (parseFloat(p.precio) || 0), 0))}</h3>
                  <p className="mb-0">Valor Total</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-info text-white shadow-sm">
                <div className="card-body text-center">
                  <i className="bi bi-aspect-ratio fs-1"></i>
                  <h3 className="mt-2 mb-0">{propiedadesDelPropietario.reduce((sum, p) => sum + (parseFloat(p.area) || 0), 0)} m²</h3>
                  <p className="mb-0">Área Total</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-warning text-white shadow-sm">
                <div className="card-body text-center">
                  <i className="bi bi-star fs-1"></i>
                  <h3 className="mt-2 mb-0">4.8</h3>
                  <p className="mb-0">Calificación</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {ownerTab === 'historial' && (
        <div className="card p-4">
          <h4>Historial de acciones</h4>
          {historialVisible.length ? (
            <div className="list-group mt-3">
              {historialVisible.map((entry) => (
                <div key={entry.id} className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1 text-capitalize">{entry.accion.replace(/_/g, ' ')}</h6>
                      <p className="mb-1"><strong>Propiedad:</strong> {entry.propiedad.tipo || 'Sin tipo'}</p>
                      <p className="mb-1 text-muted small">{entry.propiedad.direccion || entry.propiedad.ciudad || 'Ubicación desconocida'}</p>
                      {entry.precioPredicho != null && (
                        <>
                          <p className="mb-1"><strong>Precio predicho:</strong> {formatearPrecio(entry.precioPredicho)}</p>
                          <p className="mb-1"><strong>Rango:</strong> {formatearPrecio(entry.rangoInferior)} - {formatearPrecio(entry.rangoSuperior)}</p>
                          <p className="mb-1"><strong>Antigüedad:</strong> {entry.propiedad.antiguedad != null ? `${entry.propiedad.antiguedad} años` : 'N/A'}</p>
                          <p className="mb-1"><strong>Estado:</strong> {entry.propiedad.estado || 'BUENO'}</p>
                          <p className="mb-0"><strong>Precisión:</strong> {entry.propiedad.precision || entry.precision || 'n/a'}%</p>
                        </>
                      )}
                    </div>
                    <small className="text-muted">{entry.fecha}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted mt-3">No hay registros en el historial aún.</p>
          )}
        </div>
      )}

      {ownerTab === 'prediccion' && (
        <div className="card p-4">
          <h4>Predicción de Precio</h4>
          <div className="row g-3 mt-3">
            <div className="col-md-6">
              <label className="form-label">Tipo de propiedad</label>
              <select className="form-select" value={predictionData.tipo} onChange={(e) => setPredictionData({ ...predictionData, tipo: e.target.value })}>
                <option value="">Selecciona un tipo</option>
                <option value="DEPARTAMENTO">Departamento</option>
                <option value="CASA DE PLAYA">Casa de playa</option>
                <option value="OFICINA">Oficina</option>
                <option value="TERRENO">Terreno</option>
                <option value="LOCAL COMERCIAL">Local comercial</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Ciudad</label>
              <input type="text" className="form-control" value={predictionData.ciudad} onChange={(e) => setPredictionData({ ...predictionData, ciudad: e.target.value })} placeholder="Lima, Arequipa, Trujillo..." />
            </div>
            <div className="col-md-4">
              <label className="form-label">Área (m²)</label>
              <input type="number" className="form-control" value={predictionData.area} onChange={(e) => setPredictionData({ ...predictionData, area: e.target.value })} placeholder="Área" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Antigüedad (años)</label>
              <input type="number" min="0" className="form-control" value={predictionData.antiguedad} onChange={(e) => setPredictionData({ ...predictionData, antiguedad: e.target.value })} placeholder="Antigüedad" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Habitaciones</label>
              <input type="number" className="form-control" value={predictionData.habitaciones} onChange={(e) => setPredictionData({ ...predictionData, habitaciones: e.target.value })} placeholder="Habitaciones" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Baños</label>
              <input type="number" className="form-control" value={predictionData.banos} onChange={(e) => setPredictionData({ ...predictionData, banos: e.target.value })} placeholder="Baños" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Estado</label>
              <select className="form-select" value={predictionData.estado} onChange={(e) => setPredictionData({ ...predictionData, estado: e.target.value })}>
                <option value="BUENO">Bueno</option>
                <option value="EXCELENTE">Excelente</option>
                <option value="REGULAR">Regular</option>
              </select>
            </div>
          </div>
          <div className="d-flex gap-2 mt-4">
            <button className="btn btn-primary" onClick={predecirPrecio}>Predecir</button>
            <button className="btn btn-outline-secondary" onClick={limpiarPrediccion}>Limpiar</button>
          </div>
          {predictedPrice && (
            <>
              <div className="alert alert-success mt-4">
                <h5 className="mb-1">Precio estimado: {formatearPrecio(predictedPrice.amount)}</h5>
                <p className="mb-1">Rango estimado: {formatearPrecio(predictedPrice.min)} - {formatearPrecio(predictedPrice.max)}</p>
                <p className="mb-0">Precisión aproximada: {predictedPrice.precision}%</p>
              </div>
              <div className="row g-3 mt-4">
                {(predictionGraphs && predictionGraphs.length > 0 ? predictionGraphs : (predictionGraph ? [{ title: 'Visualización de la regresión', description: 'Gráfico de comparación entre la predicción y los datos del modelo.', image_base64: predictionGraph }] : [])).map((grafico, index) => (
                  <div key={index} className="col-12 col-md-6">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">{grafico.title}</h5>
                        <p className="text-muted small">{grafico.description}</p>
                        <img
                          src={`data:image/png;base64,${grafico.image_base64}`}
                          alt={grafico.title}
                          className="img-fluid"
                          style={{ maxHeight: '320px', width: '100%', objectFit: 'contain' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {ownerTab === 'contacto' && (
        <div className="card p-4">
          <h4>Datos de Contacto</h4>
          <div className="row g-3 mt-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
              <input type="text" className="form-control" value={ownerContactData.nombre} onChange={(e) => setOwnerContactData({ ...ownerContactData, nombre: e.target.value })} placeholder="Nombre" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={ownerContactData.email} onChange={(e) => setOwnerContactData({ ...ownerContactData, email: e.target.value })} placeholder="Email" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Teléfono</label>
              <input type="text" className="form-control" value={ownerContactData.telefono} onChange={(e) => setOwnerContactData({ ...ownerContactData, telefono: e.target.value })} placeholder="Teléfono" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Empresa</label>
              <input type="text" className="form-control" value={ownerContactData.empresa} onChange={(e) => setOwnerContactData({ ...ownerContactData, empresa: e.target.value })} placeholder="Empresa" />
            </div>
          </div>
          <div className="d-flex gap-2 mt-4">
            <button className="btn btn-primary" onClick={handleSaveContactData}>Guardar datos</button>
            <button className="btn btn-outline-secondary" onClick={() => setOwnerContactData({ nombre: '', email: '', telefono: '', empresa: '' })}>Limpiar</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerDashboard;
