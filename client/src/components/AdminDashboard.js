import React, { useCallback } from 'react';

const AdminDashboard = ({
  adminView,
  setAdminView,
  adminTab,
  setAdminTab,
  propietarios,
  propiedades,
  cargandoPropiedades,
  cargandoPropietarios,
  renderPropertyCards,
  handleAdminValorTotal,
  formatearPrecio,
  obtenerURLImagen
}) => {
  const calcularEstadisticasPropietarios = useCallback(() => {
    const estadisticas = propietarios.map((propietario) => {
      const propiedadesDelPropietario = propiedades.filter(
        (prop) => String(prop.propietario_id) === String(propietario.id)
      );
      return {
        ...propietario,
        publicaciones: propiedadesDelPropietario.length,
        totalPrecio: propiedadesDelPropietario.reduce(
          (sum, prop) => sum + (parseFloat(prop.precio) || 0),
          0
        )
      };
    });

    return estadisticas.sort((a, b) => {
      if (b.publicaciones !== a.publicaciones) {
        return b.publicaciones - a.publicaciones;
      }
      if (b.totalPrecio !== a.totalPrecio) {
        return b.totalPrecio - a.totalPrecio;
      }
      return String(a.nombre).localeCompare(String(b.nombre));
    });
  }, [propiedades, propietarios]);

  const renderAdminOwnerStats = () => {
    const estadisticas = calcularEstadisticasPropietarios();
    const maxPublicaciones = Math.max(...estadisticas.map((item) => item.publicaciones), 1);
    const maxTotalPrecio = Math.max(...estadisticas.map((item) => item.totalPrecio), 1);

    return (
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2>Estadísticas de propietarios</h2>
            <p className="text-muted">Comparativa de publicaciones y valor total por propietario.</p>
          </div>
          <button className="btn btn-outline-secondary" onClick={() => setAdminView('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>
            Volver al panel
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <i className="bi bi-people fs-1 text-primary"></i>
                <h3 className="mt-3 mb-1">{estadisticas.length}</h3>
                <p className="mb-0 text-muted">Propietarios registrados</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <i className="bi bi-building fs-1 text-success"></i>
                <h3 className="mt-3 mb-1">{propiedades.length}</h3>
                <p className="mb-0 text-muted">Publicaciones totales</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <i className="bi bi-cash-stack fs-1 text-info"></i>
                <h3 className="mt-3 mb-1">{formatearPrecio(estadisticas.reduce((sum, item) => sum + item.totalPrecio, 0))}</h3>
                <p className="mb-0 text-muted">Valor total de publicaciones</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Gráfico de barras por propietario</h5>
            <div className="owner-stats-chart">
              <div className="chart-legend d-flex gap-3 mb-3 flex-wrap">
                <span className="badge bg-primary">Publicaciones</span>
                <span className="badge bg-success">Valor Total</span>
              </div>
              <div className="chart-grid">
                {estadisticas.map((item) => (
                  <div className="chart-column" key={item.id}>
                    <div className="chart-bars mb-2">
                      <div
                        className="chart-bar chart-bar-count mb-2"
                        style={{ height: `${Math.round((item.publicaciones / maxPublicaciones) * 180)}px` }}
                        title={`${item.publicaciones} publicaciones`}
                      >
                        <span>{item.publicaciones}</span>
                      </div>
                      <div
                        className="chart-bar chart-bar-price"
                        style={{ height: `${Math.round((item.totalPrecio / maxTotalPrecio) * 180)}px` }}
                        title={`${formatearPrecio(item.totalPrecio)} total`}
                      >
                        <span>{formatearPrecio(item.totalPrecio)}</span>
                      </div>
                    </div>
                    <div className="chart-label text-center">{item.nombre || 'Sin nombre'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header bg-white">
            <h5 className="mb-0">Propietarios</h5>
          </div>
          <div className="card-body table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Propietario</th>
                  <th>DNI</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Publicaciones</th>
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {estadisticas.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.nombre || 'Sin nombre'}</td>
                    <td>{item.dni}</td>
                    <td>{item.correo}</td>
                    <td>{item.telefono || 'Sin teléfono'}</td>
                    <td>{item.publicaciones}</td>
                    <td>{formatearPrecio(item.totalPrecio)}</td>
                  </tr>
                ))}
                {!estadisticas.length && (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      No hay propietarios registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Main dashboard view
  if (adminView === 'ownerStats') {
    return renderAdminOwnerStats();
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Panel administrador</h2>
          <p className="text-muted">Gestiona el catálogo y revisa las métricas.</p>
        </div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <button className="card bg-primary text-white shadow-sm admin-stat-card w-100" onClick={() => setAdminTab('propietarios')}>
            <div className="card-body text-center">
              <i className="bi bi-people fs-1"></i>
              <h3 className="mt-2 mb-0">{propietarios.length}</h3>
              <p className="mb-0">Usuarios</p>
            </div>
          </button>
        </div>
        <div className="col-md-3">
          <button className="card bg-success text-white shadow-sm admin-stat-card w-100" onClick={() => setAdminTab('propiedades')}>
            <div className="card-body text-center">
              <i className="bi bi-building fs-1"></i>
              <h3 className="mt-2 mb-0">{propiedades.length}</h3>
              <p className="mb-0">Propiedades</p>
            </div>
          </button>
        </div>
        <div className="col-md-3">
          <button className="card bg-info text-white shadow-sm admin-stat-card w-100" onClick={handleAdminValorTotal}>
            <div className="card-body text-center">
              <i className="bi bi-cash-stack fs-1"></i>
              <h3 className="mt-2 mb-0">{formatearPrecio(propiedades.reduce((sum, p) => sum + (parseFloat(p.precio) || 0), 0))}</h3>
              <p className="mb-0">Valor Total</p>
            </div>
          </button>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white shadow-sm">
            <div className="card-body text-center">
              <i className="bi bi-gear fs-1"></i>
              <h3 className="mt-2 mb-0">Admin</h3>
              <p className="mb-0">Acceso completo</p>
            </div>
          </div>
        </div>
      </div>
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${adminTab === 'propiedades' ? 'active' : ''}`} onClick={() => setAdminTab('propiedades')}>
            <i className="bi bi-house me-1"></i>
            Propiedades
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${adminTab === 'propietarios' ? 'active' : ''}`} onClick={() => setAdminTab('propietarios')}>
            <i className="bi bi-people me-1"></i>
            Propietarios
          </button>
        </li>
      </ul>

      {adminTab === 'propietarios' ? (
        <div className="card">
          <div className="card-header bg-white">
            <h5 className="mb-0">Lista de propietarios</h5>
          </div>
          <div className="card-body">
            {cargandoPropietarios ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Propietario</th>
                      <th>DNI</th>
                      <th>Correo</th>
                      <th>Telefono</th>
                      <th>Propiedades</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propietarios.map((propietario) => (
                      <tr key={propietario.id}>
                        <td>{propietario.id}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {propietario.foto_perfil ? (
                              <img
                                src={obtenerURLImagen(propietario.foto_perfil)}
                                alt={propietario.nombre}
                                className="owner-table-photo"
                                onError={(e) => e.currentTarget.style.display = 'none'}
                              />
                            ) : (
                              <span className="owner-table-photo owner-table-initial">
                                {propietario.nombre?.charAt(0)?.toUpperCase() || 'P'}
                              </span>
                            )}
                            <strong>{propietario.nombre}</strong>
                          </div>
                        </td>
                        <td>{propietario.dni}</td>
                        <td>{propietario.correo}</td>
                        <td>{propietario.telefono || 'Sin telefono'}</td>
                        <td>{propiedades.filter((p) => String(p.propietario_id) === String(propietario.id)).length}</td>
                      </tr>
                    ))}
                    {!propietarios.length && (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">No hay propietarios registrados.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : cargandoPropiedades ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : renderPropertyCards(true)}
    </div>
  );
};

export default AdminDashboard;
