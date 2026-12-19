const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || "";

app.use(express.static(path.join(__dirname, "public")));

function spotifyTrackId(input) {
  try {
    const url = new URL(input);
    if (!["open.spotify.com", "spotify.link"].includes(url.hostname)) return null;
    const match = url.pathname.match(/\/track\/([A-Za-z0-9]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

async function getSpotifyData(trackId) {
  const spotifyUrl = `https://open.spotify.com/track/${trackId}`;
  const response = await fetch(
    `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`
  );
  if (!response.ok) throw new Error("Spotify no devolvió información para esa canción.");
  return response.json();
}

app.get("/s/:id", async (req, res) => {
  const id = req.params.id;
  if (!/^[A-Za-z0-9]{10,30}$/.test(id)) {
    return res.status(400).send("Identificador de canción inválido.");
  }

  try {
    const data = await getSpotifyData(id);
    const spotifyUrl = `https://open.spotify.com/track/${id}`;
    const canonical = `${BASE_URL}/s/${id}`;
    const title = escapeHtml(data.title || "Canción de Spotify");
    const artist = escapeHtml((data.author_name || "Spotify").replace(/^Spotify$/, "Escuchala en Spotify"));
    const image = escapeAttr(data.thumbnail_url || "");
    const pageUrl = escapeAttr(canonical || spotifyUrl);

    res.type("html").send(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · ${artist}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${artist} · Escuchá esta canción en Spotify">
<meta property="og:image" content="${image}">
<meta property="og:url" content="${pageUrl}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101010">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#243329,#101010 58%);color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;display:grid;place-items:center;padding:24px}
.card{width:min(420px,100%);background:#181818;border:1px solid #303030;border-radius:24px;overflow:hidden;box-shadow:0 24px 80px #0008}
.cover{width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#292929}
.info{padding:22px}.eyebrow{color:#1ed760;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
h1{font-size:25px;line-height:1.15;margin:9px 0 5px}.artist{color:#b3b3b3;margin:0 0 20px}
.play{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:15px;border-radius:999px;background:#1ed760;color:#071b0d;text-decoration:none;font-weight:800}
.note{color:#8f8f8f;text-align:center;font-size:12px;margin:17px 0 0}
</style>
</head>
<body>
<main class="card">
<img class="cover" src="${image}" alt="Portada de ${title}">
<section class="info">
<div class="eyebrow">Tarjeta musical · Spotify</div>
<h1>${title}</h1>
<p class="artist">${artist}</p>
<a class="play" href="${spotifyUrl}" target="_blank" rel="noopener">▶ <span>Escuchar en Spotify</span></a>
<p class="note">Compartida con Música WhatsApp</p>
</section>
</main>
</body>
</html>`);
  } catch (error) {
    res.status(502).send("No pudimos obtener los datos de Spotify. Revisá el enlace e intentá otra vez.");
  }
});

app.get("/api/create", async (req, res) => {
  const id = spotifyTrackId(req.query.url || "");
  if (!id) return res.status(400).json({ error: "Pegá un enlace válido de una canción de Spotify (open.spotify.com/track/...)." });
  try {
    const data = await getSpotifyData(id);
    const origin = BASE_URL || `${req.protocol}://${req.get("host")}`;
    res.json({
      title: data.title || "Canción de Spotify",
      artist: data.author_name || "Spotify",
      image: data.thumbnail_url || "",
      shareUrl: `${origin}/s/${id}`,
      spotifyUrl: `https://open.spotify.com/track/${id}`
    });
  } catch {
    res.status(502).json({ error: "Spotify no respondió. Probá de nuevo en unos segundos." });
  }
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));
}
function escapeAttr(value) { return escapeHtml(value); }

app.listen(PORT, () => console.log(`Música WhatsApp listo en http://localhost:${PORT}`));
