const sistemaArchivos = require('fs');

// 🧱 CRUD - Crear, Leer, Actualizar y Eliminar archivos

// Crear un nuevo archivo
sistemaArchivos.writeFile('documento.txt', 'Comienzo del registro...', (error) => {
  if (error) throw error;
  console.log('El documento ha sido creado correctamente');
});

// Leer el contenido del archivo
sistemaArchivos.readFile('documento.txt', 'utf8', (error, contenido) => {
  if (error) throw error;
  console.log('Contenido del documento:', contenido);
});

// Agregar información al archivo existente
sistemaArchivos.appendFile('documento.txt', '\nLínea adicional agregada', (error) => {
  if (error) throw error;
  console.log('El documento ha sido actualizado con nueva información');
});

/*

// Eliminar el archivo
sistemaArchivos.unlink('documento.txt', (error) => {
  if (error) throw error;
  console.log('El documento ha sido eliminado del sistema');
});

*/

// Verificar si el archivo existe (puedes implementarlo con fs.existsSync si lo deseas)
