const express = require("express");
const app = express();
const mysql = require("mysql2"); 
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const path = require("path");
const fs = require("fs");

// Crear carpeta de uploads si no existe
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configurar multer para carga de archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb("Solo se permiten imágenes (jpeg, jpg, png, gif, webp)");
        }
    }
});

app.use(cors());
app.use(express.json());

// Servir archivos estáticos de la carpeta uploads
app.use("/uploads", express.static(uploadDir));

// Configuración para Laragon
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
    } else {
        console.log("✅ Conectado a la base de datos inmobiliaria_db");

        // 1. Crear tabla propietarios si no existe
        const sqlPropietarios = `
            CREATE TABLE IF NOT EXISTS propietarios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                correo VARCHAR(255) NOT NULL,
                dni VARCHAR(20) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                telefono VARCHAR(20) NULL, -- Mantener como NULL para permitir registros sin teléfono
                foto_perfil VARCHAR(255) NULL
            )
        `;
        db.query(sqlPropietarios, (err) => {
            if (err) console.error("Error al preparar tabla propietarios:", err.message);

            // Ajustar columnas si la tabla ya existía con restricciones diferentes
            db.query('ALTER TABLE propietarios MODIFY COLUMN telefono VARCHAR(20) NULL', (err) => {
                if (err) console.error("Nota: No se pudo modificar columna telefono:", err.message);
            });
            db.query('ALTER TABLE propietarios MODIFY COLUMN dni VARCHAR(20) NOT NULL', (err) => {
                if (err) console.error("Nota: No se pudo modificar columna dni:", err.message);
            });
            // Asegurar que la columna foto_perfil existe (por si la tabla ya existía sin ella)
            db.query('ALTER TABLE propietarios ADD COLUMN foto_perfil VARCHAR(255) NULL', (err) => {
                if (err && err.code !== 'ER_DUP_FIELDNAME') console.error("Error columna foto_perfil:", err.message);
            });
        });

        // 3. Crear tabla predicciones si no existe
        const sqlPredicciones = `
            CREATE TABLE IF NOT EXISTS predicciones (
                id INT AUTO_INCREMENT PRIMARY KEY,
                propietario_id INT,
                superficie DECIMAL(10,2) NOT NULL,
                habitaciones INT NOT NULL,
                precio_estimado DECIMAL(15, 2) NOT NULL,
                fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (propietario_id) REFERENCES propietarios(id) ON DELETE CASCADE
            )
        `;
        db.query(sqlPredicciones, (err) => {
            if (err) console.error("Error al preparar tabla predicciones:", err.message);
        });

        // 2. Asegurar que la tabla propiedades tenga propietario_id
        db.query('ALTER TABLE propiedades ADD COLUMN propietario_id INT NULL', (err) => {
            if (err && err.code !== 'ER_DUP_FIELDNAME' && err.code !== 'ER_NO_SUCH_TABLE') {
                console.error("Error columna propietario_id:", err.message);
            }
        });
    }
});

// --- RUTA DE LOGIN ---
app.post("/login", (req, res) => {
    const { dni, password } = req.body;

    console.log("------------------------------");
    console.log("Intento de login con DNI:", dni, "y Password:", password);

    db.query(
        'SELECT * FROM propietarios WHERE dni = ? AND password = ?',
        [dni, password],
        (err, result) => {
            if (err) {
                console.error("Error en query de login:", err);
                res.status(500).send({ mensaje: "Error en el servidor" });
            } else {
                if (result.length > 0) {
                    res.send({ 
                        id: result[0].id,
                        usuario: result[0].nombre,
                        correo: result[0].correo,
                        telefono: result[0].telefono,
                        rol: "PROPIETARIO",
                        mensaje: "Acceso correcto"
                    });
                } else {
                    res.status(401).send({ mensaje: "Datos incorrectos" });
                }
            }
        }
    );
});
// --- RUTA DE PREDICCIÓN (CONEXIÓN CON PYTHON) ---
app.post("/predict", async (req, res) => {
    const { propietario_id, area, habitaciones } = req.body;

    try {
        // Enviamos los datos al servidor de Python con un timeout de 5 segundos
        const response = await axios.post("http://localhost:5000/predict", req.body, { timeout: 5000 });
        const predicted = response.data;

        // Si hay un propietario_id, guardamos la predicción en la base de datos
        if (propietario_id && predicted.amount && !isNaN(predicted.amount)) {
            db.query(
                'INSERT INTO predicciones (propietario_id, superficie, habitaciones, precio_estimado) VALUES (?, ?, ?, ?)',
                [propietario_id, area, habitaciones, predicted.amount],
                (err) => {
                    if (err) {
                        console.error("Error al guardar predicción en BD:", err.message);
                    }
                }
            );
        }

        res.json(predicted);
    } catch (error) {
        console.error("Error conectando con el motor de IA en Python:", error.message);
        res.status(500).json({ mensaje: "El motor de IA no está disponible en este momento" });
    }
});


// --- REGISTRAR PROPIETARIO ---
app.post("/create", upload.single("fotoPerfil"), (req, res) => {
    const { nombre, correo, dni, password, telefono } = req.body || {};

    // Validar campos obligatorios
    if (!nombre || !correo || !dni || !password) {
        if (req.file) {
            fs.unlinkSync(req.file.path); // Eliminar archivo si hay error
        }
        return res.status(400).json({ mensaje: "Faltan campos obligatorios" });
    }

    // Obtener ruta de la foto si existe
    const fotoPerfil = req.file ? `/uploads/${req.file.filename}` : null;

    // Verificar si el DNI ya existe
    db.query('SELECT * FROM propietarios WHERE dni = ?', [dni], (err, result) => {
        if (err) {
            console.error(err);
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(500).json({ mensaje: "Error al verificar" });
        }
        
        if (result.length > 0) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ mensaje: "El DNI ya está registrado" });
        }

        // Insertar nuevo propietario con foto de perfil
        db.query(
            'INSERT INTO propietarios (nombre, correo, dni, password, telefono, foto_perfil) VALUES (?,?,?,?,?,?)',
            [nombre, correo, dni, password, telefono || null, fotoPerfil],
            (err, result) => {
                if (err) {
                    console.error(err);
                    if (req.file) fs.unlinkSync(req.file.path);
                    res.status(500).json({ mensaje: "Error al guardar" });
                } else {
                    res.json({ mensaje: "Propietario registrado exitosamente", foto_perfil: fotoPerfil });
                }
            }
        );
    });
});

// --- LISTAR PROPIETARIOS ---
app.get("/propietarios", (req, res) => {
    db.query('SELECT id, nombre, correo, dni, telefono, foto_perfil FROM propietarios', (err, result) => {
        if (err) {
            res.status(500).json({ mensaje: "Error al obtener datos" });
        } else {
            res.json(result);
        }
    });
});

// --- CRUD DE PROPIEDADES ---
app.get("/propiedades", (req, res) => {
    db.query(
        `SELECT 
            pr.*,
            p.nombre AS propietario,
            p.correo AS email,
            p.telefono AS telefono,
            p.foto_perfil AS foto_perfil,
            COALESCE(p.nombre, 'Agencia Inmobiliaria') AS empresa
        FROM propiedades pr
        LEFT JOIN propietarios p ON p.id = pr.propietario_id
        ORDER BY pr.id DESC`,
        (err, result) => {
        if (err) {
            console.error("Error al obtener propiedades:", err);
            res.status(500).json({ mensaje: "Error al obtener propiedades" });
        } else {
            res.json(result);
        }
    });
});

app.post("/propiedades", upload.single("fotoPropiedad"), (req, res) => {
    const { tipo, precio, area, ciudad, direccion, habitaciones, banos, img, propietario_id } = req.body || {};
    
    // Validación básica
    if (!tipo || !precio || !area || !ciudad) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ mensaje: "Faltan campos obligatorios" });
    }
    
    // Usar imagen cargada o la URL proporcionada
    const imagenFinal = req.file ? `/uploads/${req.file.filename}` : img || null;
    
    db.query(
        'INSERT INTO propiedades (tipo, precio, area, ciudad, direccion, habitaciones, banos, img, propietario_id) VALUES (?,?,?,?,?,?,?,?,?)',
        [tipo, precio, area, ciudad, direccion || null, habitaciones || null, banos || null, imagenFinal, propietario_id || null],
        (err, result) => {
            if (err) {
                console.error("Error al insertar:", err);
                if (req.file) fs.unlinkSync(req.file.path);
                res.status(500).json({ mensaje: "Error al guardar propiedad" });
            } else {
                res.json({ mensaje: "Propiedad registrada", id: result.insertId, img: imagenFinal });
            }
        }
    );
});

app.put("/propiedades/:id", upload.single("fotoPropiedad"), (req, res) => {
    const { id } = req.params;
    const { tipo, precio, area, ciudad, direccion, habitaciones, banos, img, propietario_id } = req.body || {};
    
    // Si hay nueva imagen, usarla; si no, mantener la anterior
    let imagenFinal = img;
    
    if (req.file) {
        imagenFinal = `/uploads/${req.file.filename}`;
        
        // Obtener la imagen anterior para eliminarla
        db.query('SELECT img FROM propiedades WHERE id=?', [id], (err, result) => {
            if (!err && result.length > 0 && result[0].img && result[0].img.startsWith('/uploads/')) {
                const rutaAnterior = path.join(__dirname, 'uploads', path.basename(result[0].img));
                fs.unlink(rutaAnterior, (err) => {
                    if (err) console.log("Nota: No se pudo eliminar imagen anterior:", err.message);
                });
            }
        });
    }
    
    db.query(
        'UPDATE propiedades SET tipo=?, precio=?, area=?, ciudad=?, direccion=?, habitaciones=?, banos=?, img=?, propietario_id=COALESCE(?, propietario_id) WHERE id=?',
        [tipo, precio, area, ciudad, direccion, habitaciones, banos, imagenFinal, propietario_id || null, id],
        (err, result) => {
            if (err) {
                console.error("Error al actualizar:", err);
                if (req.file) fs.unlinkSync(req.file.path);
                res.status(500).json({ mensaje: "Error al actualizar" });
            } else if (result.affectedRows === 0) {
                if (req.file) fs.unlinkSync(req.file.path);
                res.status(404).json({ mensaje: "Propiedad no encontrada" });
            } else {
                res.json({ mensaje: "Propiedad actualizada", img: imagenFinal });
            }
        }
    );
});

app.delete("/propiedades/:id", (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM propiedades WHERE id=?', [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar:", err);
            res.status(500).json({ mensaje: "Error al eliminar" });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ mensaje: "Propiedad no encontrada" });
        } else {
            res.json({ mensaje: "Propiedad eliminada" });
        }
    });
});

// --- INICIAR SERVIDOR ---
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📡 Endpoints disponibles:`);
    console.log(`   POST   /login`);
    console.log(`   POST   /create`);
    console.log(`   GET    /propietarios`);
    console.log(`   GET    /propiedades`);
    console.log(`   POST   /propiedades`);
    console.log(`   PUT    /propiedades/:id`);
    console.log(`   DELETE /propiedades/:id`);
});
