"""Baixa metadados públicos (página embed) de faixas e playlists do Spotify.

Uso (a partir da raiz do projeto): python3 acervo-app/tools/fetch_spotify.py
Cache em app-cache/{spotify,playlists}/<id>.json; só busca o que falta.
"""
import json, re, sys, time, urllib.request, concurrent.futures, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'app-cache'
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
NEXT = re.compile(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', re.S)

def fetch(kind, sid):
    out = CACHE / ('spotify' if kind == 'track' else 'playlists') / f'{sid}.json'
    if out.exists():
        return 'cached'
    for attempt in range(5):
        try:
            req = urllib.request.Request(f'https://open.spotify.com/embed/{kind}/{sid}', headers={'User-Agent': UA, 'Accept-Language': 'pt-BR,pt;q=0.9'})
            html = urllib.request.urlopen(req, timeout=25).read().decode()
            ent = json.loads(NEXT.search(html).group(1))['props']['pageProps']['state']['data']['entity']
            if kind == 'playlist':
                ent.pop('trackList', None)
            out.write_text(json.dumps(ent, ensure_ascii=False))
            time.sleep(0.15)
            return 'ok'
        except Exception as e:  # noqa
            err = e
            time.sleep(2 * (attempt + 1))
    return f'erro {err}'

def main():
    final = json.load(open(ROOT / 'revisao-spotify/Acervo-final.json'))
    jobs = [('playlist', p['uri'].split(':')[-1]) for p in final['playlists']]
    jobs += [('track', f['URI'].split(':')[-1]) for f in final['faixas']]
    res = {}
    with concurrent.futures.ThreadPoolExecutor(4) as ex:
        for i, r in enumerate(ex.map(lambda j: fetch(*j), jobs)):
            res[r.split()[0]] = res.get(r.split()[0], 0) + 1
            if r.startswith('erro'):
                print(jobs[i], r, flush=True)
            if i % 250 == 0:
                print(i, res, flush=True)
    print('fim', res)

if __name__ == '__main__':
    main()
