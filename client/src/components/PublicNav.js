import React from 'react';

const PublicNav = ({ publicSection, handleCatalogNav, cambiarVista }) => {
  return (
    <nav className="catalog-main-nav">
      <div className="container">
        <span className="catalog-logo">Horizonte Urbano</span>
        <div className="catalog-nav-links">
          <button
            type="button"
            className={publicSection === 'inicio' ? 'active' : ''}
            onClick={() => handleCatalogNav('inicio')}
          >
            Inicio
          </button>
          <button
            type="button"
            className={publicSection === 'buscar' ? 'active' : ''}
            onClick={() => handleCatalogNav('buscar')}
          >
            Buscar propiedades
          </button>
          <button
            type="button"
            className={publicSection === 'oficinas' ? 'active' : ''}
            onClick={() => handleCatalogNav('oficinas')}
          >
            Oficinas
          </button>
          <button
            type="button"
            className={publicSection === 'asesores' ? 'active' : ''}
            onClick={() => handleCatalogNav('asesores')}
          >
            Asesores
          </button>
          <button
            type="button"
            className={publicSection === 'contactanos' ? 'active' : ''}
            onClick={() => handleCatalogNav('contactanos')}
          >
            Contactanos
          </button>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={() => cambiarVista('login')}>
            Iniciar sesión
          </button>
          <button className="btn btn-outline-secondary" onClick={() => cambiarVista('registro')}>
            Registrarse
          </button>
        </div>
      </div>
    </nav>
  );
};

export default PublicNav;
