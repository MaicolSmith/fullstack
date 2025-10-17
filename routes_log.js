const servidorHttp = require('http');
const sistemaArchivos = require('fs').promises; // Uso de promesas para operaciones de archivos
const rutas = require('path');
const sistemaOperativo = require('os');
const ManejadorEventos = require('events');

const notificador = new ManejadorEventos();

// Evento que registra cuando se lee un archivo
notificador.on('lecturaDocumento', (nombreArchivo) => {
    console.log(`El documento "${nombreArchivo}" fue leído correctamente.`);
});

// Función para registrar las solicitudes entrantes
async function registrarActividad(solicitud) {
    const mensajeRegistro = `[${new Date().toISOString()}] ${solicitud.method} ${solicitud.url}\n`;
    const rutaRegistro = rutas.join(__dirname, 'registro.txt');
    
    try {
        await sistemaArchivos.appendFile(rutaRegistro, mensajeRegistro);
    } catch (error) {
        console.error('Error al escribir en el archivo de registro:', error);
    }
}

// Crear servidor HTTP
const servidor = servidorHttp.createServer(async (solicitud, respuesta) => {
    await registrarActividad(solicitud); // Registrar cada solicitud

    if (solicitud.url === '/') {
        const rutaDocumento = rutas.join(__dirname, 'mensaje.txt');

        try {
            const contenido = await sistemaArchivos.readFile(rutaDocumento, 'utf8');
            notificador.emit('lecturaDocumento', 'mensaje.txt');
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(contenido);
        } catch (error) {
            respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
            respuesta.end('Error al leer el documento.');
        }

    } else if (solicitud.url === '/detalles') {
        // Obtener información del sistema
        const informacionSistema = {
            plataforma: sistemaOperativo.platform(),
            arquitectura: sistemaOperativo.arch(),
            memoriaLibre: sistemaOperativo.freemem(),
            memoriaTotal: sistemaOperativo.totalmem(),
            tiempoActivo: sistemaOperativo.uptime()
        };

        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify(informacionSistema, null, 2));

    } else if (solicitud.url === '/hora') {
        // Obtener hora actual del servidor
        const horaActual = new Date().toLocaleString();

        respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
        respuesta.end(`Hora actual del servidor: ${horaActual}`);

    } else {
        respuesta.writeHead(404, { 'Content-Type': 'text/plain' });
        respuesta.end('Ruta no encontrada en el servidor.');
    }
});

// Iniciar el servidor
servidor.listen(3000, () => {
    console.log('Servidor en ejecución en: http://localhost:3000/');
});
