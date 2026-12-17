"""Segunda passada para as linhas fora do Spotify ainda sem imagem: busca o título no
YouTube e usa a miniatura do primeiro vídeo cujo título confere com artista e música.
Grava em app-cache/off_spotify.json (kind='youtube-busca').

Uso: uv run --with openpyxl python acervo-app/tools/resolve_youtube_search.py
"""
import json, re, time, urllib.request, urllib.parse, concurrent.futures
from difflib import SequenceMatcher
from common import CACHE, final, inventory, split_rows, guess_artist_title, norm

OUT = CACHE / 'off_spotify.json'
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
VID = re.compile(r'"videoRenderer":\{"videoId":"([\w-]{11})".*?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"', re.S)

def search(artist, title):
    q = f'{artist} {title}' if artist else title
    url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(q)
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.8'})
            html = urllib.request.urlopen(req, timeout=20).read().decode('utf-8', 'replace')
            break
        except Exception:
            time.sleep(2 * (attempt + 1))
    else:
        return None
    time.sleep(0.4)
    nt, na = norm(title), norm(artist)
    for vid, vt in VID.findall(html)[:6]:
        vt = json.loads(f'"{vt}"')
        nv = norm(vt)
        title_ok = nt and (nt in nv or SequenceMatcher(None, nt, nv).find_longest_match(0, len(nt), 0, len(nv)).size >= max(6, int(len(nt) * .8)))
        artist_ok = not na or na[:6] in nv
        if title_ok and artist_ok:
            return dict(kind='youtube-busca', img=f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg', yt_search_vid=vid, match=vt)
    return None

def main():
    done = json.loads(OUT.read_text())
    data = final(); active = {f['URI'] for f in data['faixas']}
    _, rows = inventory(); _, off = split_rows(rows, active)
    todo = []
    for r in off:
        cur = done.get(str(r[0]), {})
        if cur.get('kind') in (None, 'deezer-artist') and 'yt_tried' not in cur:
            a, t = guess_artist_title(r)
            if t:
                todo.append((r, a, t))
    print('a buscar', len(todo), flush=True)
    def work(x):
        r, a, t = x
        return str(r[0]), search(a, t)
    with concurrent.futures.ThreadPoolExecutor(3) as ex:
        for i, (num, res) in enumerate(ex.map(work, todo)):
            cur = done.get(num, {})
            if res:
                # a foto do artista do Deezer fica como alternativa; a miniatura do vídeo mostra a música
                done[num] = {**res, **({'artist_img': cur['img']} if cur.get('kind') == 'deezer-artist' else {})}
            else:
                cur['yt_tried'] = 1; done[num] = cur
            if i % 40 == 0:
                OUT.write_text(json.dumps(done, ensure_ascii=False)); print(i, flush=True)
    OUT.write_text(json.dumps(done, ensure_ascii=False))
    from collections import Counter
    print(Counter(v.get('kind', 'nada') for v in done.values()))

if __name__ == '__main__':
    main()
