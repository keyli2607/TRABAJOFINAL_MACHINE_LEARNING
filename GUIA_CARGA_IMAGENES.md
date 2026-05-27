# 📸 Guía de Carga de Imágenes en Registro de Propietarios

## ✅ Cambios Realizados

### 1. **Frontend (React)**
- ✅ Agregados estados para manejar la imagen: `fotoPerfil` y `previewFoto`
- ✅ Creada función `handleFotoSeleccionada()` que:
  - Valida que el archivo sea una imagen
  - Limita el tamaño a 5MB máximo
  - Muestra una previsualización circular de la foto
  - Valida formatos: JPEG, PNG, GIF, WebP
- ✅ Agregado input de archivo en el formulario de registro
- ✅ Modificada función `agregarPropietario()` para enviar `FormData` en lugar de JSON
- ✅ Actualizada función `limpiarRegistro()` para limpiar estados de imagen

### 2. **Backend (Node.js/Express)**
- ✅ Instalado `multer` para manejo de carga de archivos
- ✅ Configurado almacenamiento en carpeta `/server/uploads/`
- ✅ Creada ruta POST `/create` con middleware `upload.single("fotoPerfil")`
- ✅ Implementada validación de archivos (solo imágenes, máximo 5MB)
- ✅ Configurada ruta estática `/uploads` para servir archivos
- ✅ Modificado endpoint `/propietarios` para incluir `foto_perfil`

### 3. **Base de Datos**
- ✅ Agregada columna `foto_perfil` (VARCHAR 255) a tabla `propietarios`
- ✅ Creado script `updateDB.js` para automatizar actualizaciones de BD

## 🚀 Cómo Usar

### En el Navegador:
1. Ve a la sección de **Registro**
2. **Primero**, selecciona una imagen haciendo clic en el ícono de imagen
3. Verás una previsualización circular de tu foto
4. Completa los demás datos (nombre, correo, DNI, teléfono, contraseña)
5. Haz clic en **Registrar**

### Requisitos de la Imagen:
- **Formatos**: JPEG, JPG, PNG, GIF o WEBP
- **Tamaño máximo**: 5 MB
- **Recomendado**: 300x300 px en adelante

## 📁 Estructura de Archivos

```
server/
├── index.js                 (servidor actualizado)
├── updateDB.js              (script para actualizar BD)
├── uploads/                 (carpeta nueva para imágenes)
│   └── [imágenes cargadas]
└── package.json
```

## 🔗 Rutas de API

**POST /create** (Registro con imagen)
```
Content-Type: multipart/form-data

Campos:
- nombre (texto)
- correo (email)
- dni (texto)
- password (texto) 
- telefono (texto)
- fotoPerfil (archivo de imagen) [OPCIONAL]
```

**GET /propietarios** (Obtener lista de propietarios)
- Ahora incluye el campo `foto_perfil` con la ruta relativa

## 📝 Ejemplo de Respuesta

```json
{
  "id": 1,
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "dni": "12345678",
  "telefono": "+51999999999",
  "foto_perfil": "/uploads/1715745123456-123456789.jpg"
}
```

## 🐛 Solución de Problemas

### Las imágenes no se cargan:
1. Verifica que la carpeta `server/uploads/` existe
2. Revisa permisos de lectura/escritura en esa carpeta
3. Reinicia el servidor

### Error "Content-Type multipart/form-data":
- El servidor ahora maneja automáticamente este tipo de contenido
- No necesitas configurar headers especiales desde React

### Imagen se rechaza por tamaño:
- Limita a máximo 5MB
- Comprime la imagen antes de cargar

## ✨ Características Adicionales

- ✅ Vista previa de imagen antes de registrar
- ✅ Validación de formatos y tamaño en cliente y servidor
- ✅ Eliminación automática de archivos si hay error
- ✅ Ruta relativa almacenada en BD para fácil portabilidad
- ✅ Imágenes servidas estáticamente desde `/uploads`

## 🔄 Próximos Pasos (Opcional)

Para mejorar aún más la funcionalidad:

1. **Galería de propiedades con fotos**: Agregar carga múltiple de imágenes para propiedades
2. **Editar foto de perfil**: Permitir que propietarios cambien su foto después del registro
3. **Compresión automática**: Reducir tamaño de imágenes automáticamente
4. **Watermark**: Agregar marca de agua a imágenes

---
**Fecha de implementación**: 14 de mayo de 2026
**Versión**: 1.0
