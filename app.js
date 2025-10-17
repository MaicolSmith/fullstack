const servidorHttp = require('http');
const operaciones = require('./operaciones');
const { stringify: convertirCadena } = require('querystring');

// Ejemplo de uso de una función importada
let resultado = operaciones.sumar(5, 3);

const servidor = servidorHttp.createServer((solicitud, respuesta) => {
  respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
  respuesta.end('Saludos desde el servidor ejecutado con Node.js\n');
});

servidor.listen(3000, () => {
  console.log('Servidor activo en: http://localhost:3000');
});

