📘 Guía de Instalación y Despliegue



🔧 1. Instalación del entorno

1.1. Instalar dependencias

Desde la raíz del proyecto:

npm install


Esto instala:

Next.js

Zoom Meeting SDK

Scripts internos de build

Dependencias del motor React



🏗️ 2. Generar build para Moodle

El proyecto incluye un comando especial:

npm run build:moodle


Este comando ejecuta dos pasos:

✔️ 2.1. Generar el build estático de Next.js

Usa:

next build && next export


El resultado se genera dentro de la carpeta:

out/

✔️ 2.2. Copiar automáticamente el build dentro de los plugins Moodle

El script que ejecuta esto es:

scripts/build-moodle-plugin.js


Este script realiza:

Copia out/ → moodle-plugins/mod_zoommeeting/static/

Crea zoom.html desde zoom/index.html

Deja ambos plugins listos para usar:

moodle-plugins/mod_zoommeeting/
moodle-plugins/local_zoomsdk/


Si todo salió bien, verás en la consola:

✓ Build completed successfully!
Files copied to: moodle-plugins/mod_zoommeeting/static/



📦 3. Integración de los plugins en Moodle

Una vez generado el build, copiá los plugins dentro de tu instalación Moodle.

3.1. Copiar el plugin de actividad
cp -r moodle-plugins/mod_zoommeeting /ruta/a/moodle/mod/

3.2. Copiar el plugin local
cp -r moodle-plugins/local_zoomsdk /ruta/a/moodle/local/


Verificá que las carpetas queden así:

moodle/
 ├── mod/
 │    └── zoommeeting/
 └── local/
      └── zoomsdk/
      
      

🧪 4. Verificar instalación en Moodle

Entrá al curso en Moodle → Agregar actividad o recurso

Deberías ver:

Zoom Meeting (mod_zoommeeting) como nuevo módulo

Zoom SDK (local_zoomsdk) dentro de Site administration → Plugins

Además, verificá que exista:

/mod/zoommeeting/static/zoom.html


Este archivo es la aplicación React/Next.js compilada y embebida dentro de Moodle.



🔄 5. Ciclo de desarrollo

Cada vez que modifiques el motor React/Next.js:

5.1. Editar el código

En:

src/
components/
hooks/
lib/

5.2. Generar nuevo build
npm run build:moodle

5.3. Copiar nuevamente los plugins a Moodle

(iguales pasos que en la sección 3)

5.4. Refrescar Moodle

Si actualizaste la versión del plugin → Moodle pedirá actualización.
Si solo cambió el contenido estático → no hace falta.
