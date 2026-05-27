import React from 'react';
import { PLACEHOLDER_PROPIEDAD } from '../config';

export default function PropertyCard({
  prop,
  viewMode,
  showActions,
  showRequest,
  abrirDetallePropiedad,
  abrirModalEditar,
  eliminarPropiedad,
  abrirModalContacto,
  obtenerURLImagen,
  obtenerImagenPropiedad,
  formatearPrecio,
  formatearPrecioUSD,
  isLogged,
  rol
}) {
  const imgSrc = obtenerURLImagen(obtenerImagenPropiedad(prop));

  return (
    <div className={viewMode === 'list' ? 'col-12' : 'col-md-6 col-lg-4'}>
      <div className={`card property-card h-100 hover-shadow ${viewMode === 'list' ? 'property-card-list' : ''}`}>
        <div className="property-card-img-wrapper">
          <button
            type="button"
            className="property-image-button"
            onClick={() => abrirDetallePropiedad(prop)}
            aria-label={`Ver detalle de ${prop.tipo}`}
          >
            <img
              src={imgSrc || PLACEHOLDER_PROPIEDAD}
              className="property-card-img"
              alt={prop.tipo}
              onError={(e) => (e.target.src = PLACEHOLDER_PROPIEDAD)}
            />
          </button>
          <span className="property-id-badge">ID: {prop.id}</span>
          <span className="property-type-badge">{prop.tipo}</span>
        </div>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="property-price mb-1">{formatearPrecio(prop.precio)}</h5>
              <p className="text-secondary mb-1">{formatearPrecioUSD(prop.precio)}</p>
            </div>
            <span className="badge bg-info text-white text-uppercase">{prop.empresa || 'AGENCIA'}</span>
          </div>

          <p className="text-muted small mb-2">
            <i className="bi bi-geo-alt-fill me-1"></i>
            {prop.ciudad}
          </p>
          <p className="property-card-address mb-3">{prop.direccion || 'Sin dirección registrada'}</p>

          <div className="row g-2 property-stats">
            <div className="col-6">
              <div className="stat-item">
                <i className="bi bi-aspect-ratio"></i>
                <span>{prop.area} m²</span>
              </div>
            </div>
            <div className="col-6">
              <div className="stat-item">
                <i className="bi bi-door-closed"></i>
                <span>{prop.habitaciones || 0} hab.</span>
              </div>
            </div>
            <div className="col-6">
              <div className="stat-item">
                <i className="bi bi-droplet"></i>
                <span>{prop.banos || 0} baños</span>
              </div>
            </div>
            <div className="col-6">
              <div className="stat-item">
                <i className="bi bi-calendar-check"></i>
                <span>{prop.area} m² Útil</span>
              </div>
            </div>
          </div>

          {(showActions || showRequest) && (
            <div className="d-flex gap-2 mt-4">
              {showActions && (
                <>
                  <button className="btn btn-outline-primary btn-sm flex-grow-1" onClick={() => abrirModalEditar(prop)}>
                    <i className="bi bi-pencil me-1"></i>
                    Editar
                  </button>
                  <button className="btn btn-outline-danger btn-sm flex-grow-1" onClick={() => eliminarPropiedad(prop.id)}>
                    <i className="bi bi-trash me-1"></i>
                    Eliminar
                  </button>
                </>
              )}
              {showRequest && !(isLogged && rol === 'PROPIETARIO') && (
                <button className="btn btn-success btn-sm w-100" onClick={() => abrirModalContacto(prop)}>
                  <i className="bi bi-telephone me-1"></i>
                  Contactar Propietario
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
