# Calendario "¿Cuándo visitarnos?" — Reserva Añihue

Widget para la web de la reserva que muestra los mejores días para visitar en las próximas dos semanas, según el viento, las mareas y la lluvia.

## Cómo funciona

1. Todos los días a las 05:30, GitHub corre `scripts/actualizar.mjs`.
2. El script descarga el pronóstico de **Open-Meteo** (clima) y las mareas de **WorldTides**, calcula el puntaje de cada día y guarda el resultado en `docs/data.json`.
3. **GitHub Pages** publica la carpeta `docs/` en internet.
4. En Squarespace, un bloque de código carga `widget.js`, que lee `data.json` y dibuja el calendario.

La clave de WorldTides queda guardada como secreto en GitHub; nunca aparece en la web.

## Contenido

```
.github/workflows/actualizar.yml   Tarea diaria de GitHub
scripts/actualizar.mjs             Descarga datos y calcula (aquí está la configuración)
docs/widget.js                     El widget (estilos y lógica de dibujo)
docs/index.html                    Página de vista previa
docs/data.json                     Datos (viene con datos de ejemplo; se reemplaza solo)
docs/icons/                        Íconos
```

---

## Pasos

### 1. Crear la cuenta y el repositorio en GitHub

1. Crea una cuenta en github.com (idealmente con un correo de la reserva, no personal).
2. Arriba a la derecha: **+ → New repository**.
3. Nombre: `anihue-calendario`. Visibilidad: **Public** (GitHub Pages gratis requiere repositorio público; los datos de todas formas son públicos en la web).
4. Marca **Add a README file** y crea el repositorio.

### 2. Subir los archivos

1. En el repositorio: **Add file → Upload files**.
2. Arrastra las carpetas `docs` y `scripts` y el archivo `README.md` (respeta la estructura de carpetas).
3. Abajo, **Commit changes**.

La carpeta `.github` no se ve en el Finder del Mac porque empieza con punto. Créala a mano:

4. **Add file → Create new file**.
5. En el nombre escribe exactamente: `.github/workflows/actualizar.yml` (al escribir cada `/` GitHub crea la carpeta).
6. Pega el contenido del archivo `actualizar.yml` de este paquete (ábrelo con cualquier editor de texto) y haz **Commit changes**.

### 3. Confirmar las coordenadas

Abre `scripts/actualizar.mjs` en GitHub, haz clic en el lápiz (editar) y cambia `lat` y `lon` al punto de llegada a la reserva. Para obtenerlas: en Google Maps, clic derecho sobre el punto → la primera línea son las coordenadas (primero latitud, luego longitud; en Chile ambas son negativas). Guarda con **Commit changes**.

En ese mismo bloque `CONFIGURACIÓN` puedes ajustar las reglas del cálculo (límite de viento norte, lluvia, categorías, horario de visita).

### 4. Crear la cuenta de WorldTides

1. Regístrate en worldtides.info.
2. Al registrarte recibes créditos gratis por un mes para probar. Después hay que comprar créditos (son baratos; una consulta diaria gasta muy poco).
3. Copia tu **API key** desde la configuración de tu cuenta.

### 5. Guardar la clave como secreto en GitHub

1. En el repositorio: **Settings → Secrets and variables → Actions**.
2. **New repository secret**.
3. Name: `WORLDTIDES_KEY` · Secret: pega la clave · **Add secret**.

### 6. Dar permiso a la tarea para guardar los datos

1. **Settings → Actions → General**.
2. Abajo, en **Workflow permissions**, elige **Read and write permissions** y guarda.

### 7. Activar GitHub Pages

1. **Settings → Pages**.
2. Source: **Deploy from a branch**. Branch: **main**, carpeta **/docs**. Guarda.
3. En uno o dos minutos aparece la dirección: `https://TU-USUARIO.github.io/anihue-calendario/`.
4. Ábrela: deberías ver el calendario con "Datos de ejemplo".

### 8. Correr la primera actualización con datos reales

1. Pestaña **Actions** → a la izquierda **Actualizar datos** → **Run workflow**.
2. Espera a que quede en verde (menos de un minuto).
3. Recarga la página de vista previa: ya no dice "Datos de ejemplo" y muestra el pronóstico real.

Desde ahí se actualiza solo todos los días.

### 9. Ponerlo en Squarespace

Requisito: plan **Core o superior** (los planes de entrada no ejecutan JavaScript en bloques de código).

1. Edita la página donde irá el calendario → **Agregar bloque → Código**.
2. Pega esto (cambiando `TU-USUARIO`):

```html
<div id="anihue-cal"></div>
<script src="https://TU-USUARIO.github.io/anihue-calendario/widget.js" defer></script>
```

3. Guarda y revisa la página publicada en una ventana de incógnito (dentro del editor de Squarespace a veces los scripts no corren).

El widget usa la tipografía del sitio (Halyard Display) automáticamente. Cualquier cambio futuro al diseño se hace en `docs/widget.js` en GitHub y se ve en la web sin tocar Squarespace.

---

## Si algo falla

- **La tarea queda en rojo en Actions:** ábrela y lee el error.
  - "Falta la clave WORLDTIDES_KEY" → revisa el paso 5 (el nombre debe ser exacto).
  - "WorldTides respondió 401/402" → clave incorrecta o sin créditos.
  - Error al hacer `git push` → revisa el paso 6.
- **La web dice "No pudimos cargar el pronóstico":** revisa que GitHub Pages esté activo (paso 7) y que la dirección en el bloque de Squarespace sea la correcta.
- **GitHub avisa que desactivó la tarea programada:** pasa en repositorios públicos sin actividad por mucho tiempo. Entra a Actions y vuelve a activarla.

## Probar el cálculo en tu computador (opcional)

Con Node.js instalado:

```bash
node scripts/actualizar.mjs --mock                  # datos simulados, sin internet ni clave
WORLDTIDES_KEY=tu_clave node scripts/actualizar.mjs # datos reales
```

## Licencias de datos

- **Open-Meteo**: el uso gratuito es para fines no comerciales y pruebas. Antes de publicar el calendario en la web de la reserva, conviene contratar su plan con licencia comercial.
- **WorldTides**: uso según créditos comprados.
- Los íconos provienen del set "Weather Icons — iOS 7 Style" (Pixeden); revisa su licencia de uso.

## Reglas del cálculo (100 puntos)

- **Viento (50):** máximo del horario de visita. El viento norte (entre NO y NE) sobre 5 m/s resta fuerte; otros vientos empiezan a restar fuerte sobre 8 m/s.
- **Marea (35):** la marea alta más alta del horario de visita. Más alta, más puntos (comparada con las dos semanas, o con alturas fijas si las defines en la configuración).
- **Lluvia (15):** solo resta sobre 10 mm en el día.
- **Excelente** 80+ · **Regular** 45–79 · **No recomendado** bajo 45.
- **Mejor momento para llegar:** dos horas antes y después de la marea alta, dentro de las horas de luz.
