// Script para actualizar la base de datos automáticamente
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "inmobiliaria_db",
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error("❌ Error en conexión:", err.message);
        process.exit(1);
    } else {
        console.log("✅ Conectado a la base de datos");

        // Verificar si la columna existe
        db.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'propietarios' AND COLUMN_NAME = 'foto_perfil'
        `, (err, result) => {
            if (err) {
                console.error("❌ Error al verificar columna:", err.message);
                db.end();
                process.exit(1);
            }

            if (result.length === 0) {
                // Columna no existe, agregar
                db.query(`
                    ALTER TABLE propietarios 
                    ADD COLUMN foto_perfil VARCHAR(255) NULL DEFAULT NULL
                `, (err, result) => {
                    if (err) {
                        console.error("❌ Error al agregar columna:", err.message);
                    } else {
                        console.log("✅ Columna foto_perfil agregada exitosamente");
                    }
                    db.end();
                    process.exit(0);
                });
            } else {
                console.log("✅ Columna foto_perfil ya existe");
                db.end();
                process.exit(0);
            }
        });
    }
});
