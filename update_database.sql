-- Actualizar tabla propietarios para agregar columna de foto de perfil
ALTER TABLE propietarios ADD COLUMN foto_perfil VARCHAR(255) NULL DEFAULT NULL;

-- Verificar que la columna se agregó correctamente
DESCRIBE propietarios;
