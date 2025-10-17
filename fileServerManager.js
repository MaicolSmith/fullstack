const sistemaArchivos = require('fs');
const servidorHttp = require('http');
const rutas = require('path');
const manejadorEventos = require('events');

const notificador = new manejadorEventos();

// Eventos personalizados
notificador.on('lecturaArchivo', (nombre) => {
    console.log(`El documento "${nombre}" fue leído correctamente.`);
});

notificador.on('actualizacionArchivo', (nombre) => {
    console.log(`El documento "${nombre}" ha sido actualizado.`);
});

notificador.on('eliminacionArchivo', (nombre) => {
    console.log(`El documento "${nombre}" ha sido eliminado del sistema.`);
});

notificador.on('escrituraArchivo', (nombre) => {
    console.log(`El documento "${nombre}" fue creado o sobrescrito.`);
});

//  Función para registrar solicitudes en un log
async function registrarAcceso(metodo, direccion) {
    const fechaActual = new Date().toISOString();
    const entrada = `${fechaActual} - ${metodo} - ${direccion}\n`;
    const rutaBitacora = rutas.join(__dirname, 'bitacora.txt');

    try {
        await sistemaArchivos.promises.appendFile(rutaBitacora, entrada);
    } catch (error) {
        console.error('Error al escribir en la bitácora:', error);
    }
}

//  Ruta del archivo principal
const rutaDocumento = rutas.join(__dirname, 'documento_principal.txt');

//  Crear el servidor
const servidor = servidorHttp.createServer(async (solicitud, respuesta) => {
    await registrarAcceso(solicitud.method, solicitud.url);

    // Endpoints relacionados con usuarios
    if (solicitud.url === '/usuario' && solicitud.method === 'GET') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ mensaje: 'Solicitud GET /usuario recibida' }));

    } else if (solicitud.url === '/usuario' && solicitud.method === 'POST') {
        respuesta.writeHead(201, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ mensaje: 'Solicitud POST /usuario recibida' }));

    } else if (solicitud.url === '/usuario' && solicitud.method === 'PUT') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ mensaje: 'Solicitud PUT /usuario recibida' }));

    } else if (solicitud.url === '/usuario' && solicitud.method === 'DELETE') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ mensaje: 'Solicitud DELETE /usuario recibida' }));

    // Página principal
    } else if (solicitud.url === '/') {
        respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
        respuesta.end('Bienvenido al gestor de documentos del servidor.');

    // Leer archivo
    } else if (solicitud.url === '/leer') {
        sistemaArchivos.readFile(rutaDocumento, 'utf8', (error, contenido) => {
            if (error) {
                respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                respuesta.end('Error al leer el documento.');
                return;
            }

            notificador.emit('lecturaArchivo', rutaDocumento);
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(contenido);
        });

    // Actualizar archivo (agregar contenido)
    } else if (solicitud.url === '/actualizar') {
        sistemaArchivos.appendFile(rutaDocumento, '\nNueva línea agregada al documento.', (error) => {
            if (error) {
                respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                respuesta.end('Error al actualizar el documento.');
                return;
            }

            notificador.emit('actualizacionArchivo', rutaDocumento);
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end('El documento ha sido actualizado correctamente.');
        });

    // Eliminar archivo
    } else if (solicitud.url === '/eliminar') {
        sistemaArchivos.unlink(rutaDocumento, (error) => {
            if (error) {
                respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                respuesta.end('Error al eliminar el documento.');
                return;
            }

            notificador.emit('eliminacionArchivo', rutaDocumento);
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end('El documento fue eliminado correctamente.');
        });

    // Escribir archivo (crear o reemplazar)
    } else if (solicitud.url === '/escribir' && solicitud.method === 'POST') {
        let cuerpo = '';
        solicitud.on('data', fragmento => {
            cuerpo += fragmento.toString();
        });
        solicitud.on('end', () => {
            sistemaArchivos.writeFile(rutaDocumento, cuerpo, (error) => {
                if (error) {
                    respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                    respuesta.end('Error al escribir en el documento.');
                    return;
                }

                notificador.emit('escrituraArchivo', rutaDocumento);
                respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
                respuesta.end('El documento ha sido creado o modificado.');
            });
        });

    // Leer bitácora
    } else if (solicitud.url === '/ver-bitacora') {
        const rutaBitacora = rutas.join(__dirname, 'bitacora.txt');
        try {
            const datos = await sistemaArchivos.promises.readFile(rutaBitacora, 'utf8');
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(datos);
        } catch (error) {
            respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
            respuesta.end('Error al leer la bitácora.');
        }

    } else {
        respuesta.writeHead(404, { 'Content-Type': 'text/plain' });
        respuesta.end('Ruta no encontrada en el servidor.');
    }
});

//  Iniciar servidor
servidor.listen(3000, () => {
    console.log('Servidor activo en: http://localhost:3000');
});
