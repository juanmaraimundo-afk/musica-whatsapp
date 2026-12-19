# Música WhatsApp

Pequeña aplicación web para crear tarjetas compartibles de canciones de Spotify.

## Qué hace
- Recibe un enlace `open.spotify.com/track/...`.
- Consulta los metadatos públicos de Spotify oEmbed.
- Genera una página por canción con etiquetas Open Graph (`og:title`, `og:description`, `og:image`).
- Esa página muestra portada, título, artista y un botón que abre la canción en Spotify.
- La pantalla principal permite compartir la URL desde el menú nativo del teléfono.

## Requisitos
- Node.js 18 o superior.
- Conexión a internet para consultar Spotify.

## Ejecutar en una computadora
```bash
npm install
npm start
```
Abrí `http://localhost:3000`.

## Publicar para compartir por WhatsApp
Para que WhatsApp pueda leer las etiquetas Open Graph y mostrar la portada, la app debe estar desplegada en una URL pública HTTPS. Un servidor local o una URL `localhost` no alcanza.

1. Subí esta carpeta a un repositorio Git.
2. Creá un servicio web Node en un proveedor de hosting que soporte Node.js.
3. Configurá el comando de inicio como `npm start`.
4. Configurá la variable de entorno `BASE_URL` con la URL pública, por ejemplo `https://tu-app.example.com` (sin barra final).
5. Una vez desplegada, abrí la URL pública en el celular y probá con un enlace de Spotify.
6. Pegá el enlace generado en WhatsApp. La vista previa puede tardar en actualizarse por la caché de WhatsApp.

## Límites
- La app no reproduce audio dentro de WhatsApp.
- El botón abre Spotify.
- El ejemplo acepta enlaces de canciones individuales (`/track/`). No acepta álbumes, playlists ni podcasts todavía.
- La imagen y los metadatos provienen de Spotify oEmbed. La disponibilidad depende de Spotify y de la caché de las plataformas.
