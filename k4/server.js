const http = require('http');
const fs = require('fs');
const path = require('path');

const archivoUsuarios = path.join(__dirname, 'usuarios.json');

// Leer usuarios (crea archivo si no existe)
function obtenerUsuarios() {
  return new Promise((resolve, reject) => {
    fs.readFile(archivoUsuarios, 'utf8', (err, data) => {
      if (err) {
        if (err.code === 'ENOENT') {
          fs.writeFileSync(archivoUsuarios, '[]', 'utf8');
          resolve([]);
        } else {
          reject(err);
        }
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch (parseError) {
        reject(parseError);
      }
    });
  });
}

// Guardar usuarios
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
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Servidor activo');

  } else if (req.url === '/api/usuarios' && req.method === 'GET') {
    // Listar usuarios
    try {
      const usuarios = await obtenerUsuarios();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ exito: true, datos: usuarios, total: usuarios.length }, null, 2));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ exito: false, mensaje: error.message, datos: [], total: 0 }, null, 2));
    }

  } else if (req.url === '/api/usuarios' && req.method === 'POST') {
    // Crear usuario
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { nombre, email, edad } = JSON.parse(body);
        if (!nombre || !email || !edad) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ exito: false, mensaje: 'Faltan campos obligatorios', datos: null }));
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
        res.end(JSON.stringify({ exito: true, mensaje: 'Usuario creado exitosamente', datos: nuevoUsuario }, null, 2));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ exito: false, mensaje: error.message, datos: null }, null, 2));
      }
    });

  } else if (req.url.match(/^\/api\/usuarios\/\d+$/) && req.method === 'PUT') {
    // Actualizar usuario
    const id = parseInt(req.url.split('/')[3]);
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const nuevosDatos = JSON.parse(body);
        const usuarios = await obtenerUsuarios();
        const indice = usuarios.findIndex(u => u.id === id);
        if (indice === -1) {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ exito: false, mensaje: 'Usuario no encontrado', datos: null }));
          return;
        }
        usuarios[indice] = { ...usuarios[indice], ...nuevosDatos };
        await guardarUsuarios(usuarios);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ exito: true, mensaje: 'Usuario actualizado', datos: usuarios[indice] }, null, 2));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ exito: false, mensaje: error.message, datos: null }, null, 2));
      }
    });

  } else if (req.url.match(/^\/api\/usuarios\/\d+$/) && req.method === 'DELETE') {
    // Eliminar usuario
    const id = parseInt(req.url.split('/')[3]);
    try {
      const usuarios = await obtenerUsuarios();
      const indice = usuarios.findIndex(u => u.id === id);
      if (indice === -1) {
        res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ exito: false, mensaje: 'Usuario no encontrado', datos: null }));
        return;
      }
      const usuarioEliminado = usuarios.splice(indice, 1)[0];
      await guardarUsuarios(usuarios);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ exito: true, mensaje: 'Usuario eliminado', datos: usuarioEliminado }, null, 2));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ exito: false, mensaje: error.message, datos: null }, null, 2));
    }

  } else {
    // Ruta no encontrada
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Página no encontrada');
  }
});

// Iniciar servidor
const PORT = 3000;
server.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}/`));
