// server.js
// Servidor HTTP con dos rutas: "/" y "/api/usuario"
// "/" devuelve un mensaje en texto plano
// "/api/usuario" devuelve la lista de usuarios en JSON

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

// Crear servidor
const server = http.createServer(async (req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    // Ruta principal, mensaje en texto plano
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('El servidor está sirviendo');

  } else if (req.url === '/api/usuario' && req.method === 'GET') {
    // Ruta para mostrar usuarios en JSON
    try {
      const usuarios = await obtenerUsuarios();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(usuarios, null, 2));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error al leer el archivo de usuarios: ' + error.message);
    }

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
