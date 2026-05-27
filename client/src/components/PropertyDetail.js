import React from 'react';
import { PLACEHOLDER_PROPIEDAD } from '../config';

export default function PropertyDetail({
  prop,
  volverDesdeDetalle,
  obtenerURLImagen,
  obtenerImagenPropiedad,
  formatearPrecio,
  formatearPrecioUSD,
  abrirModalContacto
}) {
  if (!prop) return null;

  const imagen = obtenerURLImagen(obtenerImagenPropiedad(prop));
  const asesorNombre = prop.propietario || 'Asesor inmobiliario';
  const asesorEmail = prop.email || 'contacto@inmobiliaria.com';
  const asesorTelefono = prop.telefono || '+51 999 999 999';
  const fotoAsesor = prop.foto_perfil ? obtenerURLImagen(prop.foto_perfil) : null;
  const ubicacion = prop.direccion || prop.ciudad || 'Peru';
  const direccionCompleta = [prop.direccion, prop.ciudad].filter(Boolean).join(', ') || 'Peru';
  const mapaUrl = `https://www.google.com/maps?q=${encodeURIComponent(direccionCompleta)}&output=embed`;

  return (
    <div className="min-vh-100 bg-light property-detail-page">
      <nav className="detail-topbar">
        <div className="detail-brand">Horizonte Urbano</div>
        <button className="btn btn-outline-secondary btn-sm" onClick={volverDesdeDetalle}>
          <i className="bi bi-arrow-left me-1"></i>
          Volver al catalogo
        </button>
      </nav>

      <div className="detail-layout">
        <main className="detail-content">
          <div className="detail-image-strip">
            <img
              src={imagen || PLACEHOLDER_PROPIEDAD}
              alt={prop.tipo}
              className="detail-main-image"
              onError={(e) => (e.target.src = PLACEHOLDER_PROPIEDAD)}
            />
          </div>

          <div className="detail-badges">
            <span className="detail-pill">{prop.tipo} EN VENTA</span>
            <span className="detail-pill detail-pill-red">ID: {prop.id}</span>
            <span className="detail-pill">VER VIDEO PROPIEDAD</span>
          </div>

          <p className="detail-location">
            <i className="bi bi-geo-alt-fill me-1"></i>
            {prop.ciudad || 'Ubicacion registrada'}
          </p>

          <h1 className="detail-title">{prop.tipo} en {prop.ciudad || 'Peru'} - {prop.habitaciones || 0} Hab</h1>
          <p className="detail-price">{formatearPrecio(prop.precio)} - {formatearPrecioUSD(prop.precio)}</p>

          <section className="remax-section">
            <div className="remax-section-header">
              <span><i className="bi bi-chat-left-text-fill me-2"></i>DESCRIPCION</span>
              <i className="bi bi-chevron-down"></i>
            </div>
            <div className="remax-description">
              <p>Casa con excelente ubicacion en {ubicacion}.</p>
              <p><strong>Ubicacion inmejorable y distribucion perfecta.</strong></p>
              <p>
                Si estas buscando una propiedad comoda, funcional y con buena presencia,
                esta opcion puede ser para ti.
              </p>
              <p><strong>Distribucion moderna y funcional:</strong></p>
              <ul>
                <li>4 dormitorios amplios, super iluminados y ventilados</li>
                <li>Sala-comedor elegante con excelente luz natural</li>
                <li>Cocina moderna con acabados de primera</li>
                <li>Terraza amplia para reuniones o tardes familiares</li>
                <li>{prop.habitaciones || 0} habitaciones y {prop.banos || 0} banos registrados</li>
                <li>Area registrada de {prop.area} m2</li>
              </ul>
              <p>
                Su diseno inteligente hace que el area sea aprovechable al 100%.
                Cerca de comercios, transporte publico y servicios principales.
              </p>
              <p>La combinacion perfecta entre ubicacion, funcionalidad y precio.</p>
            </div>
          </section>

          <section className="remax-section">
            <div className="remax-section-header">
              <span><i className="bi bi-rulers me-2"></i>MEDIDAS</span>
              <i className="bi bi-chevron-down"></i>
            </div>
            <div className="remax-measures">
              <div className="remax-feature">
                <span className="feature-icon"><i className="bi bi-aspect-ratio"></i></span>
                <div>
                  <strong>Area Terreno</strong>
                  <span>{prop.area} m2</span>
                </div>
              </div>
              <div className="remax-feature">
                <span className="feature-icon"><i className="bi bi-building"></i></span>
                <div>
                  <strong>Area Construida</strong>
                  <span>{prop.area} m2</span>
                </div>
              </div>
              <div className="remax-feature">
                <span className="feature-icon"><i className="bi bi-bounding-box"></i></span>
                <div>
                  <strong>Medidas</strong>
                  <span>9.00 X 12.00</span>
                </div>
              </div>
            </div>
          </section>

          <section className="remax-section">
            <div className="remax-section-header">
              <span><i className="bi bi-gear-fill me-2"></i>CARACTERISTICAS</span>
              <i className="bi bi-chevron-down"></i>
            </div>
            <div className="remax-characteristics">
              {[
                ['Antiguedad', '1 Ano'],
                ['Nro de Pisos', '3'],
                ['Habitaciones', `${prop.habitaciones || 0}`],
                ['Banos', `${prop.banos || 0}`],
                ['Cocheras', '2 Paralelo Techado'],
                ['Servicio de Agua', 'Municipal'],
                ['Energia Electrica', 'Empresa Privada'],
                ['Servicio de Drenaje', 'Municipal'],
                ['Servicio de Gas', 'No Tiene']
              ].map(([label, value]) => (
                <div className="remax-feature" key={label}>
                  <span className="feature-icon"><i className="bi bi-house-gear"></i></span>
                  <div>
                    <strong>{label}</strong>
                    <span>{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="detail-map">
            <iframe
              title={`Mapa de ${prop.tipo}`}
              src={mapaUrl}
              loading="lazy"
            />
          </div>
        </main>

        <aside className="detail-advisor-column">
          <div className="advisor-panel">
            <h4>Contacta al Asesor</h4>
            {fotoAsesor ? (
              <img
                src={fotoAsesor}
                alt={asesorNombre}
                className="advisor-photo"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            ) : (
              <div className="advisor-photo advisor-initials">
                {asesorNombre.charAt(0).toUpperCase()}
              </div>
            )}
            <h6>{asesorNombre}</h6>
            <p className="text-muted small mb-1">{asesorEmail}</p>
            <p className="text-muted small mb-1">RE/MAX INSIGNIA</p>
            <p className="text-muted small mb-3">Celular: {asesorTelefono}</p>
            <div className="advisor-actions">
              <a className="advisor-circle" href={`tel:${asesorTelefono}`}><i className="bi bi-telephone-fill"></i></a>
              <a
                className="advisor-circle"
                href={`https://wa.me/${asesorTelefono.replace(/\D/g, '')}?text=Hola, estoy interesado en la propiedad ${prop.tipo} ID ${prop.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-whatsapp"></i>
              </a>
              <a className="advisor-circle" href={`mailto:${asesorEmail}`}><i className="bi bi-envelope-fill"></i></a>
            </div>
            <button className="btn btn-primary w-100 mt-3" onClick={() => abrirModalContacto(prop)}>
              PROPIEDADES DEL ASESOR
            </button>
            <div className="advisor-note">
              <p>Cada oficina es de propiedad y operacion independiente.</p>
              <p>Las fotos, precios y descripcion de esta propiedad son referenciales.</p>
            </div>
            <p className="share-title">COMPARTIR EN:</p>
            <div className="advisor-actions">
              <span className="advisor-circle"><i className="bi bi-facebook"></i></span>
              <span className="advisor-circle"><i className="bi bi-linkedin"></i></span>
              <span className="advisor-circle"><i className="bi bi-whatsapp"></i></span>
              <span className="advisor-circle"><i className="bi bi-telegram"></i></span>
            </div>
          </div>
        </aside>
      </div>

      <div className="detail-contact-bar">
        <div className="d-flex align-items-center gap-2">
          {fotoAsesor ? (
            <img src={fotoAsesor} alt={asesorNombre} onError={(e) => (e.currentTarget.style.display = 'none')} />
          ) : (
            <span className="bottom-initial">{asesorNombre.charAt(0).toUpperCase()}</span>
          )}
          <div>
            <strong>{asesorNombre}</strong>
            <span>RE/MAX INSIGNIA</span>
          </div>
        </div>
        <div className="advisor-actions">
          <a className="advisor-circle" href={`tel:${asesorTelefono}`}><i className="bi bi-telephone-fill"></i></a>
          <a className="advisor-circle" href={`https://wa.me/${asesorTelefono.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"><i className="bi bi-whatsapp"></i></a>
          <a className="advisor-circle" href={`mailto:${asesorEmail}`}><i className="bi bi-envelope-fill"></i></a>
        </div>
      </div>
    </div>
  );
}
