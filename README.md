# Mapa de pegatinas

Mapa mundial compartido donde tú y tus amigos podéis marcar dónde habéis pegado
vuestras pegatinas del equipo, con foto incluida. Sin login, sin cuentas:
cualquiera con el link puede ver los pins y añadir nuevos.

Stack: React + Vite, react-leaflet (OpenStreetMap) y Supabase (base de datos + Storage).

## 1. Crear el proyecto en Supabase y ejecutar el SQL

1. Ve a [supabase.com](https://supabase.com), crea una cuenta si no tienes, y pulsa
   **New project**. Elige un nombre, una contraseña de base de datos (guárdala, no la
   necesitarás para esta app pero sí para otras cosas) y una región cercana (por
   ejemplo, Europa).
2. Espera a que el proyecto termine de aprovisionarse (1-2 minutos).
3. En el menú lateral, entra en **SQL Editor** → **New query**.
4. Abre el archivo [`supabase.sql`](supabase.sql) de este repo, copia todo su
   contenido y pégalo en el editor.
5. Pulsa **Run**. Esto crea:
   - La tabla `stickers` (id, lat, lng, photo_url, created_at).
   - Las políticas RLS que permiten a cualquiera (`anon`) leer e insertar filas,
     pero no editarlas ni borrarlas.
   - El bucket de Storage público `photos`.
   - Las políticas RLS del bucket para que `anon` pueda leer y subir fotos, pero
     no editarlas ni borrarlas.
6. Si más adelante alguien sube una pegatina por error, bórrala manualmente desde
   **Table Editor** (fila) y **Storage** (archivo), tal y como se pidió: el
   cliente nunca podrá borrar ni editar.

## 2. Configurar las claves en `.env`

1. En Supabase, ve a **Project Settings** → **API**.
2. Copia la **Project URL** y la clave **anon public**.
3. En la raíz del proyecto, copia el archivo de ejemplo:

   ```bash
   cp .env.example .env
   ```

4. Rellena `.env` con tus valores:

   ```
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-anon-public
   ```

`.env` está en `.gitignore`, así que nunca se subirá al repositorio.

### El icono del equipo

Coloca el escudo de tu equipo en `public/escudo.png`. Si no existe, la app usa
automáticamente el marcador por defecto de Leaflet como alternativa.

## 3. Probar en local

```bash
npm install
npm run dev
```

Abre la URL que te muestre la terminal (normalmente `http://localhost:5173`).
Para probar bien la experiencia móvil (subida desde cámara/galería), abre esa
misma URL desde el móvil estando en la misma red Wi-Fi que el ordenador
(Vite te mostrará también una IP local tipo `http://192.168.x.x:5173`), o usa
las herramientas de dispositivo móvil de las devtools del navegador.

## 4. Desplegar en Vercel

1. Sube este proyecto a un repositorio de GitHub (o GitLab/Bitbucket).
2. En [vercel.com](https://vercel.com), pulsa **Add New... → Project** e
   importa el repositorio. Vercel detectará automáticamente que es un proyecto
   Vite.
3. En **Environment Variables**, añade:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   (con los mismos valores que tienes en tu `.env` local).
4. Pulsa **Deploy**. Al terminar tendrás una URL pública tipo
   `https://tu-proyecto.vercel.app` que puedes compartir con tus amigos.

Si prefieres Netlify, el proceso es equivalente: importa el repo, build command
`npm run build`, publish directory `dist`, y añade las mismas variables de
entorno en **Site settings → Environment variables**.

## Cómo funciona

- **Añadir pegatina**: pulsa el botón flotante "＋ Añadir pegatina" para activar
  el modo añadir, luego toca el mapa donde quieras colocar el pin. Se abre un
  modal para subir una foto (cámara o galería). Al confirmar, la imagen se
  redimensiona y comprime en el navegador (máx. 1200px, JPEG calidad ~0.8) antes
  de subirse a Supabase Storage, y se guarda el pin en la base de datos.
- **Ver pegatina**: toca cualquier pin para ver la foto y la fecha en un popup.
- Fuera del modo añadir, tocar el mapa solo navega, nunca crea pegatinas por
  accidente.
