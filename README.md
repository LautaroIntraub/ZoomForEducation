Integración del Zoom Meeting SDK con Moodle (mod_zoommeeting + local_zoomsdk)

Este repositorio contiene el **motor web** (Next.js + Zoom Meeting SDK) utilizado por el
**plugin de Moodle mod_zoommeeting**, además del script de build necesario para empaquetar
la versión compilada dentro del plugin.  

Forma parte del **Proyecto Final – Zoom for Education**, donde se desarrolla
un cliente Zoom personalizado, compatible como plugin de Moodle.

---

## 🚀 Componentes principales

Este repositorio incluye:

### 1. **Frontend – Zoom Web Client (Next.js + Zoom Meeting SDK)**
Ubicado en `/src/app/zoom/`

Implementa:

- Sala de espera personalizada  
- Validación de cámara y micrófono  
- Sistema de reconexiones  
- Sistema de advertencias (tarjeta amarilla / roja)  
- Monitor de ruido  
- Auto-join + ocultamiento de UI nativa  
- Integración con parámetros enviados desde Moodle  

Este frontend es compilado y luego **copiado dentro del plugin Moodle**.

---

### 2. **Script de build → `copy-recursive.js`**
Ubicación: `scripts/copy-recursive.js`

Este script:

1. Compila el frontend (`next build`)
2. Limpia la carpeta `mod_zoommeeting/static/`
3. Copia recursivamente el build dentro del plugin Moodle
4. Elimina directorios vacíos

Moodle **no puede ejecutar Next.js**, por lo que este script es esencial para
integrar el SDK dentro del plugin.

---

### 3. **Plugins Moodle incluidos**

#### `local_zoomsdk/`
Genera la **signature JWT** requerida por el Zoom Meeting SDK.
Se configuran desde Moodle:

- SDK Key  
- SDK Secret  

#### `mod_zoommeeting/`
Plugin de actividad que:

- Recibe parámetros del docente  
- Construye la URL del iframe  
- Carga el frontend compilado  
- Envía parámetros al motor (meetingNumber, password, reglas, etc.)



## 📦 Instalación

###  Clonar repositorio

```bash
git clone https://github.com/tu-org/zoom-motor-moodle.git
cd zoom-motor-moodle
```

## 🛠️ Build para Moodle

El frontend debe compilarse antes de ser servido desde el plugin.

```bash
npm install
npm run build:moodle
```

Esto ejecuta:

```bash
next build
node scripts/copy-recursive.js
```

Y copia el resultado dentro de:

```bash
moodle-plugins/mod_zoommeeting/static/
```

## 🔗 Instalación del plugin en Moodle

Copiar estas carpetas dentro del Moodle real:

```bash
moodle/local/zoomsdk/
moodle/mod/zoommeeting/
```

O bien, hacer un .zip e instalarlas desde la Administración del sitio de Moodle
