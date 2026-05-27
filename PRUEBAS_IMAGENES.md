# ✅ Funcionalidad de Carga de Imágenes - Guía de Prueba

## 🎯 Lo que Funciona Ahora

### 1. **Carga de Imagen al Crear Propiedad**
- Propietario logueado puede agregar propiedad
- Campo de carga: **"📸 Foto de la Propiedad"**
- Se puede seleccionar imagen JPEG, PNG, GIF o WebP
- Máximo 5MB
- Previsualización se muestra antes de guardar

### 2. **Visualización de Imágenes**
- ✅ Las imágenes cargadas se guardan en `/server/uploads/`
- ✅ Se sirven automáticamente en `http://localhost:3001/uploads/nombre.jpg`
- ✅ Se muestran en el catálogo de propiedades con la función `obtenerURLImagen()`
- ✅ Resolución automática de URLs relativas a URLs completas
- ✅ Soporte para URLs externas (https://...)

### 3. **Actualización de Propiedad con Nueva Imagen**
- Puede reemplazar imagen existente
- La imagen anterior se elimina automáticamente del servidor
- Se mantiene la URL anterior si no se carga nueva imagen

---

## 🧪 Pasos de Prueba

### **Prueba 1: Crear Propiedad con Imagen**
1. Inicia sesión como propietario o admin
2. Click en **"Agregar Nueva Propiedad"**
3. Completa los campos obligatorios
4. En el campo **"📸 Foto de la Propiedad"**, selecciona una imagen de tu PC
5. Verifica que aparezca la previsualización
6. Click en **"Agregar"**
7. La propiedad debe aparecer en el catálogo **con su imagen**

### **Prueba 2: Ver Imagen en Catálogo**
1. Navega al catálogo de propiedades
2. Las propiedades que cargaste deben mostrar sus imágenes
3. Las imágenes se cargan automáticamente desde `/uploads/`

### **Prueba 3: Editar Propiedad con Nueva Imagen**
1. Selecciona una propiedad existente y da click en **"Editar"**
2. La imagen actual se muestra en previsualización
3. Puedes cambiar la imagen seleccionando una nueva
4. O mantener la imagen actual sin seleccionar archivo
5. Click en **"Actualizar"**

### **Prueba 4: Verificar Carpeta de Uploads**
1. Abre `c:\Users\HP\Documents\proyectofinal\server\uploads\`
2. Verifica que los archivos de imagen cargados estén ahí
3. Los nombres son aleatorios con timestamp: `1715742345678-987654321.jpg`

---

## 🔗 URLs Resueltas

| Tipo | Ejemplo | Se Resuelve A |
|------|---------|--------------|
| Relativa del servidor | `/uploads/1234567-123456.jpg` | `http://localhost:3001/uploads/1234567-123456.jpg` |
| URL externa | `https://ejemplo.com/img.jpg` | Se usa tal cual |
| Vacía/Sin imagen | `null` o `""` | Placeholder por defecto |

---

## 📁 Estructura de Archivos

```
server/
├── index.js              ✅ Configurado con multer
├── uploads/              ✅ Carpeta de imágenes
│   ├── 1715742345-123.jpg
│   ├── 1715742456-456.jpg
│   └── ...
└── package.json          ✅ multer instalado
```

---

## ⚙️ Configuración del Servidor

```javascript
// Multer configurado para:
- Almacenar en: /server/uploads/
- Máximo tamaño: 5MB
- Formatos: JPEG, PNG, GIF, WebP
- Nombres: {timestamp}-{random}.{ext}
```

---

## 🐛 Solución de Problemas

### ❌ La imagen no se muestra
**Soluciones:**
- Verifica que el servidor esté corriendo en `http://localhost:3001`
- Revisa que la carpeta `server/uploads/` exista
- Comprueba en DevTools (F12) que la imagen se carga desde `http://localhost:3001/uploads/...`

### ❌ Error al cargar imagen
**Soluciones:**
- Verifica el tamaño (máximo 5MB)
- Verifica el formato (JPEG, PNG, GIF, WebP)
- Revisa la consola del navegador para mensajes de error

### ❌ Imagen sigue siendo placeholder
**Soluciones:**
- Recarga la página (F5)
- Borra cache del navegador (Ctrl+Shift+Del)
- Verifica que la carpeta uploads tenga permisos de lectura

---

## ✨ Características Implementadas

- ✅ Cliente valida imagen (formato + tamaño)
- ✅ Servidor valida imagen (formato + tamaño)
- ✅ Previsualización antes de guardar
- ✅ URL absoluta a relativa automática
- ✅ Eliminación de imagen anterior al actualizar
- ✅ Fallback a placeholder si falla carga
- ✅ Soporte para crear y actualizar propiedades
- ✅ Archivos servidos estáticamente desde `/uploads`

---

**Versión:** 2.0 - Con visualización de imágenes ✅
**Fecha:** 14 de mayo de 2026
