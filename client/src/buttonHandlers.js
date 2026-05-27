export const createHandleAdminValorTotal = (setAdminView, setAdminTab) => () => {
  setAdminView('ownerStats');
  setAdminTab('propietarios');
};

export const createHandleCatalogNav = (setVista, setPublicSection) => (destino) => {
  setVista('catalogo');
  setPublicSection(destino);

  if (destino === 'contactanos') {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    return;
  }

  if (destino === 'inicio' || destino === 'buscar') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
};
