const httpModulo = require('http');
const archivoSistema = require('fs').promises;
const ruta = require('path');
const sistemaOperativo = require('os');
const EmisorEventos = require('events');

const emisor = new EmisorEventos();

// Escucha del evento al leer un archivo
emisor.on('archivoLeido', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" fue leído correctamente.`);
});

// Función para registrar solicitudes y detalles del sistema
async function registrarSolicitud(solicitud) {
    const detallesSistema = {
        plataforma: sistemaOperativo.platform(),
        arquitectura: sistemaOperativo.arch(),
        memoriaLibre: sistemaOperativo.freemem(),
        memoriaTotal: sistemaOperativo.totalmem(),
        tiempoActivo: sistemaOperativo.uptime(),
    };

    const mensajeRegistro = `[${new Date().toISOString()}] ${solicitud.method} ${solicitud.url}
Información del sistema: ${JSON.stringify(detallesSistema, null, 2)}\n\n`;

    const rutaRegistro = ruta.join(__dirname, 'registro_sistema.txt');

    try {
        await archivoSistema.appendFile(rutaRegistro, mensajeRegistro);
    } catch (error) {
        console.error('Error al escribir en el archivo de registro:', error);
    }
}

// Crear el servidor HTTP
const servidor = httpModulo.createServer(async (solicitud, respuesta) => {
    await registrarSolicitud(solicitud); // Registrar cada solicitud con la información del sistema

    if (solicitud.url === '/') {
        const rutaArchivo = ruta.join(__dirname, 'mensaje.txt');

        try {
            const contenido = await archivoSistema.readFile(rutaArchivo, 'utf8');
            emisor.emit('archivoLeido', 'mensaje.txt');
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(contenido);
        } catch (error) {
            respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
            respuesta.end('Error al leer el archivo.');
        }

    } else if (solicitud.url === '/info') {
        // Obtener información del sistema
        const detallesSistema = {
            plataforma: sistemaOperativo.platform(),
            arquitectura: sistemaOperativo.arch(),
            memoriaLibre: sistemaOperativo.freemem(),
            memoriaTotal: sistemaOperativo.totalmem(),
            tiempoActivo: sistemaOperativo.uptime(),
        };

        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify(detallesSistema, null, 2));

    } else if (solicitud.url === '/hora') {
        // Obtener la hora actual del servidor
        const horaActual = new Date().toLocaleString();

        respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
        respuesta.end(`Hora actual del servidor: ${horaActual}`);

    } else {
        respuesta.writeHead(404, { 'Content-Type': 'text/plain' });
        respuesta.end('Página no encontrada');
    }
});

// Iniciar el servidor
servidor.listen(3000, () => {
    console.log('Servidor en ejecución en http://localhost:3000/');
});
