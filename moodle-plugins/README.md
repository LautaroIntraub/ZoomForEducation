# Plugins de Moodle para Zoom SDK

Este directorio contiene dos plugins de Moodle que funcionan juntos para integrar el Zoom SDK.

## Estructura

\`\`\`
moodle-plugins/
├── local_zoomsdk/          # Plugin local para generar firmas JWT
│   ├── version.php
│   ├── lib.php             # Función para generar firma
│   ├── settings.php        # Configuración SDK Key/Secret
│   └── lang/
│       ├── en/
│       └── es/
│
└── mod_zoommeeting/        # Módulo de actividad
    ├── version.php
    ├── lib.php
    ├── mod_form.php        # Formulario para crear actividad
    ├── view.php            # Vista que renderiza el iframe
    ├── db/
    │   └── install.xml     # Esquema de base de datos
    ├── lang/
    │   ├── en/
    │   └── es/
    └── static/             # ← Aquí se copia el build de Next.js
        ├── zoom.html
        └── _next/
\`\`\`

## Instalación

### 1. Construir el proyecto React

\`\`\`bash
npm install
npm run build:moodle
\`\`\`

Esto generará el build estático y lo copiará automáticamente a `moodle-plugins/mod_zoommeeting/static/`

### 2. Copiar plugins a Moodle

\`\`\`bash
# Copiar plugin local
cp -r moodle-plugins/local_zoomsdk /path/to/moodle/local/

# Copiar módulo de actividad
cp -r moodle-plugins/mod_zoommeeting /path/to/moodle/mod/
\`\`\`

Para tu entorno local (localhost):
\`\`\`bash
cp -r moodle-plugins/local_zoomsdk /Applications/MAMP/htdocs/moodle/local/
cp -r moodle-plugins/mod_zoommeeting /Applications/MAMP/htdocs/moodle/mod/
\`\`\`

### 3. Instalar plugins en Moodle

1. Visita `http://localhost/admin/index.php`
2. Moodle detectará los nuevos plugins
3. Haz clic en "Upgrade Moodle database now"

### 4. Configurar Zoom SDK

1. Ve a **Site administration → Local plugins → Zoom SDK Signature Generator**
2. Ingresa tu **Zoom SDK Key** (Client ID)
3. Ingresa tu **Zoom SDK Secret** (Client Secret)
4. Guarda los cambios

## Uso

### Crear una reunión Zoom en un curso

1. Activa la edición en un curso
2. Agrega una actividad → **Zoom Meeting**
3. Completa el formulario:
   - **Name**: Nombre de la actividad
   - **Meeting Number**: Número de reunión de Zoom
   - **Password**: (opcional) Contraseña de la reunión
   - **Display Name**: (opcional) Nombre a mostrar en Zoom
4. Guarda y muestra

Los estudiantes verán el motor de Zoom embebido directamente en Moodle con todas las funcionalidades (audio, video, sistema de strikes, etc.)

## Flujo de Trabajo de Desarrollo

\`\`\`bash
# 1. Desarrollar en React (con hot reload)
npm run dev

# 2. Probar cambios
# Visita http://localhost:3000/zoom

# 3. Cuando estés listo, construir para Moodle
npm run build:moodle

# 4. Copiar plugins actualizados a Moodle
cp -r moodle-plugins/mod_zoommeeting /path/to/moodle/mod/

# 5. Limpiar caché de Moodle si es necesario
# Site administration → Development → Purge all caches
\`\`\`

## Características

- ✅ Generación automática de firmas JWT para Zoom SDK
- ✅ Sistema de strikes por silencio
- ✅ Monitoreo de audio en tiempo real
- ✅ Controles de medios (mic/cámara)
- ✅ Interfaz completamente en español
- ✅ Responsive design
- ✅ Integración nativa con Moodle

## Troubleshooting

**El iframe no carga:**
- Verifica que el build esté en `mod/zoommeeting/static/zoom.html`
- Revisa los permisos de archivos

**Error de firma:**
- Verifica que SDK Key y Secret estén configurados correctamente
- Asegúrate de que `local_zoomsdk` esté instalado primero

**Audio/video no funciona:**
- Verifica permisos del navegador
- Asegúrate de usar HTTPS en producción
