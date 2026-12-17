"""Procura imagem (e, quando possível, data de lançamento) para as linhas do inventário
que estão fora do Spotify. Ordem: miniatura do YouTube > faixa no Deezer (artista e
título conferidos) > foto do artista no Deezer. Resultado em app-cache/off_spotify.json.

Uso: uv run --with openpyxl python acervo-app/tools/resolve_off_spotify.py
"""
import json, time, urllib.request, urllib.parse, concurrent.futures
from difflib import SequenceMatcher
from common import CACHE, YTID, final, inventory, split_rows, guess_artist_title, norm

OUT = CACHE / 'off_spotify.json'

def get(url, raw=False):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'acervo-app/1.0'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.status, (r.read() if raw else json.loads(r.read()))
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, None
            time.sleep(1.5 * (attempt + 1))
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return 0, None

def yt_thumb(vid):
    for size in ('maxresdefault', 'hqdefault'):
        url = f'https://i.ytimg.com/vi/{vid}/{size}.jpg'
        st, body = get(url, raw=True)
        if st == 200 and body and len(body) > 3000:
            return url
    return None

def same_artist(a, b):
    a, b = norm(a), norm(b)
    return bool(a and b) and (a == b or (min(len(a), len(b)) >= 4 and (a in b or b in a)))

def deezer(artist, title):
    q = urllib.parse.quote(f'artist:"{artist}" track:"{title}"')
    st, js = get(f'https://api.deezer.com/search?q={q}&limit=5')
    time.sleep(0.25)
    for t in (js or {}).get('data', []):
        if same_artist(artist, t['artist']['name']) and SequenceMatcher(None, norm(title), norm(t['title'])).ratio() >= 0.8:
            st, full = get(f"https://api.deezer.com/track/{t['id']}")
            time.sleep(0.25)
            return dict(kind='deezer-track', img=t['album']['cover_xl'] or t['album']['cover_big'],
                        album=t['album']['title'], release=(full or {}).get('release_date'),
                        link=t['link'], match=f"{t['artist']['name']} - {t['title']}")
    st, js = get(f'https://api.deezer.com/search/artist?q={urllib.parse.quote(artist)}&limit=5')
    time.sleep(0.25)
    for a in (js or {}).get('data', []):
        if norm(a['name']) == norm(artist) and a.get('picture_xl') and '/artist//' not in a['picture_xl']:
            return dict(kind='deezer-artist', img=a['picture_xl'], match=a['name'])
    return None

def resolve(r):
    num, vid = r[0], (r[4] or '').strip()
    res = {}
    if YTID.fullmatch(vid):
        thumb = yt_thumb(vid)
        if thumb:
            res = dict(kind='youtube', img=thumb)
    artist, title = guess_artist_title(r)
    if artist and title:
        dz = deezer(artist, title)
        if dz and (not res or dz['kind'] == 'deezer-track'):
            # a miniatura do vídeo continua preferida como imagem; o Deezer traz álbum e data
            res = {**dz, **({'img': res['img'], 'kind': 'youtube', 'deezer_img': dz['img']} if res else {})}
    return num, res

def main():
    data = final()
    active = {f['URI'] for f in data['faixas']}
    _, rows = inventory()
    _, off = split_rows(rows, active)
    done = json.loads(OUT.read_text()) if OUT.exists() else {}
    todo = [r for r in off if str(r[0]) not in done]
    print('fora do Spotify', len(off), 'a resolver', len(todo), flush=True)
    with concurrent.futures.ThreadPoolExecutor(3) as ex:
        for i, (num, res) in enumerate(ex.map(resolve, todo)):
            done[str(num)] = res
            if i % 50 == 0:
                OUT.write_text(json.dumps(done, ensure_ascii=False))
                print(i, flush=True)
    OUT.write_text(json.dumps(done, ensure_ascii=False))
    from collections import Counter
    print(Counter(v.get('kind', 'nada') for v in done.values()))

if __name__ == '__main__':
    main()
