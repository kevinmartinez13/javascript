// server.js
// Servidor HTTP para listar y crear usuarios

const http = require('http');
const fs = require('fs');
const path = require('path');

// Ruta del archivo JSON
const archivoUsuarios = path.join(__dirname, 'usuarios.json');

// Función para leer usuarios
function obtenerUsuarios() {
  return new Promise((resolve, reject) => {
    fs.readFile(archivoUsuarios, 'utf8', (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      try {
        const usuarios = JSON.parse(data);
        resolve(usuarios);
      } catch (parseError) {
        reject(parseError);
      }
    });
  });
}

// Función para guardar usuarios
function guardarUsuarios(usuarios) {
  return new Promise((resolve, reject) => {
    fs.writeFile(archivoUsuarios, JSON.stringify(usuarios, null, 2), 'utf8', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// Crear servidor
const server = http.createServer(async (req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    // Ruta principal
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('El servidor está sirviendo');

  } else if (req.url === '/api/usuarios' && req.method === 'GET') {
    // GET: listar usuarios
    try {
      const usuarios = await obtenerUsuarios();
      const respuesta = {
        exito: true,
        datos: usuarios,
        total: usuarios.length
      };
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(respuesta, null, 2));
    } catch (error) {
      const errorRespuesta = {
        exito: false,
        mensaje: 'Error al leer el archivo de usuarios: ' + error.message,
        datos: [],
        total: 0
      };
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(errorRespuesta, null, 2));
    }

  } else if (req.url === '/api/usuarios' && req.method === 'POST') {
    // POST: crear nuevo usuario
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const { nombre, email, edad } = JSON.parse(body);

        if (!nombre || !email || !edad) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            exito: false,
            mensaje: 'Faltan campos obligatorios',
            datos: null
          }));
          return;
        }

        const usuarios = await obtenerUsuarios();
        const nuevoUsuario = {
          id: usuarios.length ? usuarios[usuarios.length - 1].id + 1 : 1,
          nombre,
          email,
          edad,
          activo: true,
          fechaCreacion: new Date().toISOString()
        };

        usuarios.push(nuevoUsuario);
        await guardarUsuarios(usuarios);

        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          exito: true,
          mensaje: 'Usuario creado exitosamente',
          datos: nuevoUsuario
        }, null, 2));

      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          exito: false,
          mensaje: 'Error al procesar la solicitud: ' + error.message,
          datos: null
        }, null, 2));
      }
    });

  } else {
    // Ruta no encontrada
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Página no encontrada');
  }
});

// Iniciar servidor en el puerto 3000
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}/`);
});
