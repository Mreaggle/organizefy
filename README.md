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

## Histórico de streaming

O relatório está em [Números](https://mreaggle.com/organizefy/#/stats). A guia **Acervo** mantém a análise estática. As demais guias usam o histórico ampliado, com períodos por ano civil e uma janela adicional de 2026 até 15/11. A aba **Faixas** permite filtrar e ordenar por histórico. Os detalhes e as coleções mostram os totais desde 2018.

Para atualizar depois de regenerar o catálogo, indique o ZIP **fora do repositório** e execute a partir da raiz do projeto com Python 3.11 ou superior. O primeiro comando lê o ZIP sem extraí-lo. O segundo usa o cache de capas e busca as que faltam nas primeiras posições. O terceiro cria uma cópia local para análise em planilha, fora do site.

```sh
arquivo=/caminho/para/my_spotify_data.zip
python3 acervo-app/tools/history.py "$arquivo"
uv run --with pillow python acervo-app/tools/history_covers.py
uv run --with xlsxwriter python acervo-app/tools/history_workbook.py "$arquivo" "app-cache/Organizefy-Streaming-$(date +%F).xlsx"
```

O gerador confere as URIs e a sequência de cada playlist de `Acervo-final.json` com `data/acervo.json`. Também reconcilia os totais anuais, os meses, o mapa semanal e os minutos das gravações identificadas. Para o Pages, publicar apenas os agregados em `data/history.json` e `data/streams.json`, o índice `data/covers.json` e as capas em `img/top-*.webp`. Não incluir o ZIP, endereços IP, identificadores de dispositivos, linhas de reprodução ou a planilha de análise.

### Conferência de 18/12/2026

O lote 13 acrescentou 11 curtidas e incorporou ao catálogo outras 3 músicas que já estavam em Metal. As 99 playlists somam 12.482 posições. **Músicas curtidas** reúne todo o acervo por gênero, inclusive YouTube, arquivos e HD. Atualizações da biblioteca devem manter essa organização e omitir a ordem das curtidas no aplicativo. Foram conferidas 1.482 curtidas, das quais 1.481 têm a mesma URI nas playlists. Uma segunda edição de Paparazzi ficou só nas curtidas para evitar repetir a gravação nas listas.

- São 14 arquivos de áudio e vídeo, de 28/02/2018 a 17/12/2026. Em 2022, só há registros em janeiro e fevereiro. As datas seguem o término em São Paulo, com as regras de horário de verão da época.
- Duas gravações foram retiradas a pedido do dono do acervo (`EXCLUDED` em `tools/history.py`, 70 linhas) e não entram em nenhum número. Das 52.386 linhas restantes, foram descontadas 881 cópias integrais e 482 registros sem tempo. Os 144.106 minutos somam o tempo informado, inclusive podcasts e sessões privadas. Reproduções sobrepostas e transições podem elevar a soma acima do tempo corrido.
- As análises de repertório e comportamento excluem o modo privado. São 40.674 escutas musicais acima de 30 segundos, 18.871 URIs de música e 7.632 artistas principais. Trechos curtos entram nos minutos e nos indicadores de pulos. Estreia significa a primeira escuta válida no arquivo.
- O cruzamento por URI exata com as playlists de 18/12 identificou 11.995 escutas e 42.557 minutos, com 1.920 das 3.251 gravações. As outras 16.951 URIs ouvidas permanecem no histórico, sem atribuição automática de um gênero ou de uma versão diferente. Um mesmo título pode ter várias URIs.
- Tempo de uma playlist soma as reproduções das gravações que a compõem hoje. A origem da execução é desconhecida. Cada URI conta uma vez por lista e pode aparecer em várias listas. Os rótulos compostos ficam juntos. O relatório estático separa alguns gêneros compostos.
- A planilha local tem dez abas e inclui também músicas com somente trechos curtos. As colunas anuais contam escutas. O inventário musical e as playlists originais ficam preservados.

### Referências da retrospectiva

A seleção de recursos acompanha a [retrospectiva de 2018](https://newsroom.spotify.com/2018-12-06/relive-your-year-in-music-with-spotify-wrapped-2018/), a [visão de vários anos de 2019](https://newsroom.spotify.com/2019-12-05/spotify-wrapped-2019-reveals-your-streaming-trends-from-2010-to-now/), os [quizzes de 2020](https://newsroom.spotify.com/2020-12-01/6-new-features-to-unwrap-in-your-spotify-2020-wrapped/), os [recursos de 2021](https://newsroom.spotify.com/2021-12-01/the-wait-is-over-your-spotify-2021-wrapped-is-here/), os [turnos do dia de 2022](https://newsroom.spotify.com/2022-11-30/everything-you-need-to-know-about-2022-wrapped/), as [histórias de 2023](https://newsroom.spotify.com/2023-11-29/wrapped-user-experience-2023/) e a [evolução musical de 2024](https://newsroom.spotify.com/2024-12-04/everything-you-need-to-know-about-your-music-evolution/).

As explicações do Spotify sobre [2025](https://newsroom.spotify.com/2025-12-05/wrapped-methodology-explained/) e [2026](https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/) orientaram os critérios. O Organizefy usa regras próprias para artistas, álbuns, podcasts, dias e sessões. O ZIP não permite reconstruir percentis globais, pesos de participações, exclusões do perfil de gosto ou o catálogo completo de cada álbum.
