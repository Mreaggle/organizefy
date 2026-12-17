# Organizefy · Mreaggle

App estático (GitHub Pages) que mostra o acervo musical do Mreaggle como um app de música: feed inicial, playlists por pasta (Gênero, Subgênero, Humor, Especiais), busca, biblioteca, a guia **Faixas** (lista, tabela ou grade, com filtros, ordenação e agrupamento) e **Estatísticas**. O player do rodapé simula a reprodução aleatória, sem áudio. Tocar numa música abre a origem (Spotify, YouTube ou arquivo) numa nova guia e mostra o card de detalhes, com o botão que gera o card para stories.

Não há build de front-end: `index.html`, `assets/app.css` e `assets/app.js` são servidos como estão. Os dados ficam em `data/acervo.json` e `data/stats.json`, e as imagens em `img/` (WebP 300 px).

## Regenerar os dados

Os scripts ficam em `tools/` e leem as fontes do projeto em `../revisao-spotify/`. Os caches são gravados em `../app-cache/`, que não é publicado. Rode a partir da raiz do projeto (`/home/organizefy`):

```sh
python3 acervo-app/tools/fetch_spotify.py                                            # páginas públicas das faixas e playlists
uv run --with openpyxl python acervo-app/tools/resolve_off_spotify.py               # imagens das faixas fora do Spotify (YouTube/Deezer)
uv run --with openpyxl python acervo-app/tools/resolve_youtube_search.py            # 2ª passada: miniatura por busca no YouTube
uv run --with openpyxl --with pillow python acervo-app/tools/build.py               # img/, data/*.json, STATS.md
```

Os três primeiros só buscam o que falta no cache. `build.py` também escreve `STATS.md` aqui e na raiz do projeto. O texto do retrato e a lista de rótulos esquisitos ficam em `tools/editorial.json`.

## Testar localmente

```sh
cd acervo-app && python3 -m http.server 8765   # abrir http://localhost:8765
```

## Origem das imagens

Faixas do Spotify usam a capa da gravação. Para as de fora, a ordem é: miniatura do próprio vídeo do YouTube, capa ou foto de artista no Deezer, miniatura do primeiro resultado de busca no YouTube que confere com artista e título, capa de outro título do mesmo artista e, por último, uma arte gerada. O card de detalhes informa a origem da imagem quando ela não é a capa do Spotify.
