"""Monta o site: imagens (img/), data/acervo.json, data/stats.json e STATS.md.

Pré-requisitos (caches em app-cache/): fetch_spotify.py, resolve_off_spotify.py e
resolve_youtube_search.py. Uso, a partir da raiz do projeto:
    uv run --with openpyxl --with pillow python acervo-app/tools/build.py
"""
import hashlib, io, json, re, statistics, sys, time, urllib.request, concurrent.futures
from collections import Counter, defaultdict
from datetime import date
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from common import ROOT, REV, CACHE, SITE, URI, YTID, final, inventory, split_rows, guess_artist_title, norm

IMG = SITE / 'img'
RAW = CACHE / 'img-raw'
DATA = SITE / 'data'
for p in (IMG, RAW, DATA):
    p.mkdir(parents=True, exist_ok=True)
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
SIZE = 300

# ------------------------------------------------------------------ imagens
def download(url):
    key = hashlib.sha1(url.encode()).hexdigest()[:20]
    raw = RAW / key
    if raw.exists() and raw.stat().st_size > 500:
        return raw
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            body = urllib.request.urlopen(req, timeout=25).read()
            if len(body) > 500:
                raw.write_bytes(body)
                return raw
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return None

def dominant(im):
    """Cor dominante com saturação razoável, escurecida para texto branco por cima."""
    small = im.convert('RGB').resize((48, 48))
    q = small.quantize(colors=8, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    best, score = (80, 70, 90), -1
    for count, idx in q.getcolors():
        r, g, b = pal[idx * 3: idx * 3 + 3]
        mx, mn = max(r, g, b), min(r, g, b)
        sat = (mx - mn) / (mx or 1)
        s = count * (0.25 + sat) * (0.4 if mx < 40 or mn > 225 else 1)
        if s > score:
            best, score = (r, g, b), s
    r, g, b = best
    mx = max(r, g, b) or 1
    k = min(1.0, 150 / mx)  # limita o brilho
    return '#%02x%02x%02x' % tuple(int(c * k) for c in (r, g, b))

def to_webp(src, out_name, crop=True):
    out = IMG / f'{out_name}.webp'
    meta = CACHE / 'img-meta.json'
    if not hasattr(to_webp, 'meta'):
        to_webp.meta = json.loads(meta.read_text()) if meta.exists() else {}
    if out.exists() and out_name in to_webp.meta:
        return f'img/{out_name}.webp', to_webp.meta[out_name]
    im = Image.open(src).convert('RGB')
    w, h = im.size
    if crop and w != h:
        s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    im = im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    im.save(out, 'WEBP', quality=74, method=5)
    color = dominant(im)
    to_webp.meta[out_name] = color
    return f'img/{out_name}.webp', color

def save_meta():
    if hasattr(to_webp, 'meta'):
        (CACHE / 'img-meta.json').write_text(json.dumps(to_webp.meta))

GENRE_HUES = {'Hard Dance': ('#ff3d77', '#3a0d6b'), 'House': ('#ff9a3d', '#5a1a3a'), 'Funk BR': ('#22c55e', '#123a2a'), 'Hip-Hop': ('#f59e0b', '#2a1a10'),
              'Trance': ('#38bdf8', '#1e1b4b'), 'Bass Music': ('#a855f7', '#1a103a'), 'Gothic & Wave': ('#94a3b8', '#0f0f1a'), 'Dance': ('#f472b6', '#3b0a45'),
              'Pop': ('#fb7185', '#3a1030'), 'Electronic': ('#2dd4bf', '#0f2a3a'), 'Folk & Traditions': ('#d4a373', '#2b1d0e'), 'Rock': ('#ef4444', '#1a0a0a')}
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT2 = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def generated_art(key, title, artist, genre):
    """Arte gerada (último recurso, quando não há imagem real relacionada)."""
    name = 'gen-' + hashlib.sha1(f'{title}|{artist}|{genre}'.encode()).hexdigest()[:16]
    out = IMG / f'{name}.webp'
    c1, c2 = GENRE_HUES.get(genre, ('#1ed760', '#0f2a1a'))
    if not out.exists():
        S = SIZE * 2
        im = Image.new('RGB', (S, S), c2)
        top = Image.new('RGB', (S, S), c1)
        mask = Image.linear_gradient('L').rotate(-35, expand=False).resize((S, S))
        im = Image.composite(top, im, mask)
        d = ImageDraw.Draw(im)
        for k in range(5):
            r = S * (0.18 + 0.16 * k)
            d.ellipse([S * .72 - r, S * .28 - r, S * .72 + r, S * .28 + r], outline=(255, 255, 255, 40), width=3)
        im = im.filter(ImageFilter.GaussianBlur(1))
        d = ImageDraw.Draw(im)
        f1 = ImageFont.truetype(FONT, 58); f2 = ImageFont.truetype(FONT2, 34)
        words, lines, line = str(title).split(), [], ''
        for w in words:
            t = f'{line} {w}'.strip()
            if d.textlength(t, font=f1) <= S - 80: line = t
            else:
                if line: lines.append(line)
                line = w
        if line: lines.append(line)
        lines = lines[:4]
        y = S - 70 - 64 * len(lines) - (44 if artist else 0)
        for l in lines:
            while d.textlength(l, font=f1) > S - 80 and len(l) > 3: l = l[:-2] + '…'
            d.text((40, y), l, font=f1, fill='white'); y += 64
        if artist:
            d.text((40, y + 6), str(artist)[:34], font=f2, fill=(255, 255, 255, 200))
        im.resize((SIZE, SIZE), Image.Resampling.LANCZOS).save(out, 'WEBP', quality=80)
    to_webp.meta = getattr(to_webp, 'meta', {})
    to_webp.meta[name] = c2
    return f'img/{name}.webp', c2

def mosaic(paths, name):
    out = IMG / f'{name}.webp'
    if not out.exists():
        im = Image.new('RGB', (SIZE, SIZE), '#222')
        for k, p in enumerate(paths[:4]):
            t = Image.open(SITE / p).convert('RGB').resize((SIZE // 2, SIZE // 2))
            im.paste(t, ((k % 2) * SIZE // 2, (k // 2) * SIZE // 2))
        im.save(out, 'WEBP', quality=78)
    return f'img/{name}.webp', dominant(Image.open(out))

# ------------------------------------------------------------------ dados
def coverage(sp, yt, hd, ar):
    if sp and yt: return 'sy'
    if sp: return 's'
    if yt: return 'y'
    if ar: return 'a'
    if hd: return 'h'
    return 'n'

def yes(v): return str(v).strip() == 'Sim'

CONFIRMED = ('Na(s) playlist(s)', 'Sem URI ativa', 'No Spotify (match confirmado', 'No Spotify (provável', 'Substituto plausível', 'Confirmado na revisão')
FORA = ('Match incorreto', 'Não é música')  # linhas que não entram no app nem nas contagens

def main():
    data = final()
    faixas = data['faixas']
    active = {f['URI'] for f in faixas}
    head, rows = inventory()
    on_rows, off_rows = split_rows(rows, active)
    by_uri = defaultdict(list)
    for r in rows:
        for u in URI.findall(str(r[3] or '')):
            by_uri[u].append(r)
    sp_cache = {}
    for p in (CACHE / 'spotify').glob('*.json'):
        sp_cache[p.stem] = json.loads(p.read_text())
    off_res = json.loads((CACHE / 'off_spotify.json').read_text())
    liked = set(data['curtidas'])

    # ---------- imagens do Spotify (baixa em paralelo)
    def cover_urls(e):
        ims = sorted((e.get('visualIdentity') or {}).get('image') or [], key=lambda x: x['maxWidth'])
        small = next((x['url'] for x in ims if x['maxWidth'] >= 300), ims[-1]['url'] if ims else None)
        big = ims[-1]['url'] if ims else None
        return small, big
    jobs = {}
    for sid, e in sp_cache.items():
        s, b = cover_urls(e)
        if s: jobs[s] = None
    for v in off_res.values():
        for k in ('img', 'artist_img'):
            if v.get(k): jobs[v[k]] = None
    print('imagens a garantir', len(jobs), flush=True)
    with concurrent.futures.ThreadPoolExecutor(10) as ex:
        for url, raw in zip(jobs, ex.map(download, jobs)):
            jobs[url] = raw
    def local(url):
        raw = jobs.get(url) or (download(url) if url else None)
        if not raw: return None, None
        name = re.search(r'([0-9a-f]{40})', url)
        name = name.group(1)[-24:] if name else hashlib.sha1(url.encode()).hexdigest()[:24]
        try:
            return to_webp(raw, name)
        except Exception as e:
            print('imagem inválida', url, e); return None, None

    tracks = []
    artist_cover = {}  # artista normalizado -> (img, cor) de uma gravação do Spotify
    # ---------- faixas do Spotify
    for f in faixas:
        sid = f['URI'].split(':')[-1]
        e = sp_cache.get(sid, {})
        small, big = cover_urls(e) if e else (None, None)
        im, color = local(small)
        rs = by_uri.get(f['URI'], [])
        ytid, ytok, flags = None, False, [False] * 4
        for r in rs:
            flags = [a or yes(b) for a, b in zip(flags, r[13:17])]
            v = str(r[4] or '').strip()
            if not ytid and YTID.fullmatch(v) and yes(r[14]) and 'Indisponível' not in str(r[7]):
                ytid, ytok = v, True
        flags[0] = True
        dur = (e.get('duration') or 0) / 1000 or None
        if not dur and f['Tempo']:
            m, s = f['Tempo'].split(':'); dur = int(m) * 60 + int(s)
        rd = (e.get('releaseDate') or {}).get('isoString', '')[:10] or None
        t = dict(t=f['Faixa'], a=f['Artista'], al=f['Álbum'] or None, d=round(dur) if dur else None, r=rd, i=im, b=big, c=color,
                 g=f['Gênero'] or None, s=f['Subgênero'] or None, h=f['Humor'] or None, bpm=f['BPM'], sp=sid,
                 o=coverage(*flags), raw=f['Registro de origem'] or None)
        if f['Curtida'] == 'Sim' or f['URI'] in liked: t['lk'] = 1
        if ytid: t['yt'], t['ytok'] = ytid, 1
        if e.get('isExplicit'): t['ex'] = 1
        t['_artists'] = [a['uri'] for a in e.get('artists', [])]
        tracks.append(t)
        if im:
            artist_cover.setdefault(norm(str(f['Artista']).split(',')[0]), (im, color, big))
    uri_index = {f['URI']: k for k, f in enumerate(faixas)}
    for t in tracks:  # gravações do Spotify sem capa na página pública
        if not t['i']:
            got = artist_cover.get(norm(str(t['a']).split(',')[0]))
            if got and got[0]:
                t['i'], t['c'], t['b'] = got; t['im'] = 'Capa de outro título do artista'
            else:
                t['i'], t['c'] = generated_art(t['sp'], t['t'], t['a'], t['g']); t['im'] = 'Arte gerada (sem imagem encontrada)'

    # ---------- gênero estimado para as linhas fora do Spotify (moda do rótulo antigo)
    votes = defaultdict(Counter)
    for r in on_rows:
        for u in URI.findall(str(r[3] or '')):
            if u in uri_index and r[10] and faixas[uri_index[u]]['Gênero']:
                votes[r[10]][faixas[uri_index[u]]['Gênero']] += 1
    k2g = {k: c.most_common(1)[0][0] for k, c in votes.items()}

    # ---------- linhas fora do Spotify
    for r in off_rows:
        if str(r[7] or '').startswith(FORA): continue  # duplicada de outra linha de origem ou vídeo sem música
        num = str(r[0])
        res = off_res.get(num, {})
        sp_flag, yt_flag, hd_flag, ar_flag = (yes(x) for x in r[13:17])
        status = str(r[7] or '')
        uris = URI.findall(str(r[3] or ''))
        sp_ok = sp_flag and uris and status.startswith(CONFIRMED)
        artist = None if str(r[2] or '').strip() in ('', '(desconhecido)') else str(r[2]).strip()
        title = str(r[1] or '').strip()
        a2, t2 = guess_artist_title(r)
        if not artist and a2 and title.count(' - ') == 1:
            artist, title = a2, t2
        if not title:
            title = str(r[18] or '').split(' | ')[0].strip() or 'Sem título registrado'
        m_inc = re.match(r'^(.+?)\s+-\s*$', title)
        if not artist and m_inc:  # registro incompleto, só o artista
            artist, title = m_inc.group(1).strip(), 'Sem título registrado'
        g = k2g.get(r[10])
        if not g and re.search(r'hardstyle|Mreaggle FBS', str(r[12]), re.I): g = 'Hard Dance'
        if not g and re.search(r'Funk', str(r[12])): g = 'Funk BR'
        e = sp_cache.get(uris[0].split(':')[-1]) if sp_ok else None
        im = color = big = None; src_label = None
        if e:
            s, big = cover_urls(e); im, color = local(s); src_label = 'Capa do Spotify'
        if not im and res.get('img'):
            im, color = local(res['img'])
            big = res.get('img') if res.get('kind') != 'youtube-busca' else res['img'].replace('hqdefault', 'hqdefault')
            src_label = {'youtube': 'Miniatura do vídeo', 'deezer-track': 'Capa no Deezer', 'deezer-artist': 'Foto do artista (Deezer)',
                         'youtube-busca': 'Miniatura de busca no YouTube (aproximada)'}.get(res.get('kind'))
        if not im and res.get('artist_img'):
            im, color = local(res['artist_img']); big = res['artist_img']; src_label = 'Foto do artista (Deezer)'
        if not im and artist and norm(artist.split(',')[0]) in artist_cover:
            im, color, big = artist_cover[norm(artist.split(',')[0])]; src_label = 'Capa de outro título do artista'
        if not im:
            im, color = generated_art(num, title, artist, g); big = None; src_label = 'Arte gerada (sem imagem encontrada)'
        ytid = str(r[4] or '').strip()
        obs = str(r[17] or '')
        ev = re.search(r'evidência: (https?://\S+?)(?:;|$|\s)', obs)
        ar = None
        if ar_flag:
            ar = ev.group(1) if ev else (f'https://web.archive.org/web/2/https://www.youtube.com/watch?v={ytid}' if YTID.fullmatch(ytid) else None)
        t = dict(t=title, a=artist, al=res.get('album') if res.get('kind') == 'deezer-track' else None,
                 d=int(r[6]) if r[6] else (round(e['duration'] / 1000) if e and e.get('duration') else None),
                 r=res.get('release') if res.get('kind') == 'deezer-track' else ((e.get('releaseDate') or {}).get('isoString', '')[:10] if e else None),
                 i=im, b=big, c=color, g=g, s=None, h=None, bpm=None, o=coverage(sp_flag, yt_flag, hd_flag, ar_flag), x=1,
                 st=status, raw=str(r[18] or '') or None, im=src_label, n=int(r[0]))
        if g: t['e'] = 1
        if sp_ok: t['sp'] = uris[0].split(':')[-1]
        if YTID.fullmatch(ytid):
            t['yt'] = ytid
            if res.get('kind') == 'youtube': t['ytok'] = 1
        if not t.get('ytok') and res.get('kind') == 'youtube-busca' and res.get('yt_search_vid'):
            t['yt'], t['yb'] = res['yt_search_vid'], 1  # vídeo achado na busca do YouTube, conferido por título e artista
        if yt_flag and not t.get('ytok'): t['ys'] = 1
        if ar: t['ar'] = ar
        tracks.append(t)
    save_meta()

    # ---------- playlists
    pl_cache = {p.stem: json.loads(p.read_text()) for p in (CACHE / 'playlists').glob('*.json')}
    special = ('80s Nostalgia', 'Hardstyle | Jumpstyle')
    playlists = []
    for p in data['playlists']:
        pid = p['uri'].split(':')[-1]
        idx = [uri_index[u] for u in p['tracks'] if u in uri_index]
        folder = p['folder'] if p['folder'] != 'Existente' else ('Especiais' if p['name'].startswith(special) else 'Subgênero')
        im = color = None
        e = pl_cache.get(pid)
        if e and e.get('coverArt'):
            srcs = sorted(e['coverArt']['sources'], key=lambda s: s.get('width') or 0)
            url = next((s['url'] for s in srcs if (s.get('width') or 0) >= 300), srcs[-1]['url'])
            raw = download(url)
            if raw: im, color = to_webp(raw, f'pl-{pid}')
        if not im:
            pics = []
            for k in idx:
                if tracks[k]['i'] and tracks[k]['i'] not in pics: pics.append(tracks[k]['i'])
                if len(pics) == 4: break
            im, color = mosaic(pics, f'pl-{pid}')
        playlists.append(dict(id=pid, n=p['name'], f=folder, d=p.get('desc') or None, i=im, c=color, t=idx, ant=p.get('anterior') or None,
                              pub=p.get('visibilidade') == 'Pública na criação' or None))
    order = {'Humor': 0, 'Gênero': 1, 'Subgênero': 2, 'Especiais': 3}
    playlists.sort(key=lambda p: (order[p['f']], -len(p['t'])))
    save_meta()

    artists_uris = {u for t in tracks for u in t.pop('_artists', [])}
    clean = [{k: v for k, v in t.items() if v not in (None, '', [])} for t in tracks]
    out = dict(gerado=data['data'], playlists=playlists, tracks=clean,
               likedCount=len(liked), likedOrder=[uri_index[u] for u in data['curtidas'] if u in uri_index])
    (DATA / 'acervo.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print('faixas', len(clean), 'playlists', len(playlists), 'imagens', len(list(IMG.glob('*.webp'))))
    stats(data, rows, tracks=clean, playlists=playlists, faixas=faixas, n_artist_uris=len(artists_uris))

# ------------------------------------------------------------------ estatísticas
def br(n, d=0):
    s = f'{n:,.{d}f}'
    return s.replace(',', 'X').replace('.', ',').replace('X', '.')

def pct(a, b, d=1):
    return br(100 * a / b, d) + '%' if b else '—'

ELETRO = ('Hard Dance', 'House', 'Trance', 'Techno', 'Bass Music', 'Electronic', 'Psytrance', 'Dance')

def stats(data, rows, tracks, playlists, faixas, n_artist_uris):
    ed = json.loads((SITE / 'tools' / 'editorial.json').read_text())
    sp = [t for t in tracks if not t.get('x')]
    off = [t for t in tracks if t.get('x')]
    # músicas únicas: linhas do inventário deduplicadas por artista+título normalizados
    def key(r):
        a, t = str(r[2] or ''), str(r[1] or '')
        if a in ('', '(desconhecido)'):
            return ('', norm(t), str(r[4] or ''))
        return (norm(a.split(',')[0]), norm(t))
    songs = {}
    rows = [r for r in rows if not str(r[7] or '').startswith(FORA)]
    for r in rows:
        k = key(r)
        f = [yes(x) for x in r[13:17]]
        songs[k] = [a or b for a, b in zip(songs.get(k, [False] * 4), f)]
    covered = {u for r in rows for u in URI.findall(str(r[3] or ''))}
    orphan = [f for f in faixas if f['URI'] not in covered]
    orphan_new = [f for f in orphan if (norm(str(f['Artista']).split(',')[0]), norm(f['Faixa'])) not in songs]
    for f in orphan_new:
        songs[(norm(str(f['Artista']).split(',')[0]), norm(f['Faixa']))] = [True, False, False, False]
    n_songs = len(songs)
    cov = Counter(coverage(*v) for v in songs.values())
    cov_list = [dict(code=c, v=cov.get(c, 0)) for c in ('sy', 's', 'y', 'a', 'h', 'n')]
    sp_any = cov['sy'] + cov['s']; yt_any = cov['sy'] + cov['y']
    # artistas
    art_songs = {k[0] for k in songs if k[0]}
    art_cat = Counter(str(f['Artista']).split(',')[0].strip() for f in faixas)
    # rótulos
    gen = Counter(g for t in sp if t.get('g') for g in t['g'].split(' + '))  # rótulo duplo conta nos dois gêneros
    sub = Counter(t.get('s') for t in sp if t.get('s'))
    hum = Counter(t.get('h') for t in sp if t.get('h'))
    gen_off = Counter(t.get('g') or 'Sem estimativa' for t in off)
    folders = Counter(p['f'] for p in playlists)
    positions = sum(len(p['t']) for p in playlists)
    # durações
    durs = [t['d'] for t in sp if t.get('d')]
    total_s = sum(durs)
    pos_s = sum(tracks[i].get('d') or 0 for p in playlists for i in p['t'])
    off_durs = [t['d'] for t in off if t.get('d')]
    longest = max(sp, key=lambda t: t.get('d') or 0); shortest = min((t for t in sp if t.get('d')), key=lambda t: t['d'])
    # datas
    dated = [t for t in sp if t.get('r')]
    dec = Counter(f"{int(t['r'][:4]) // 10 * 10}s" for t in dated)
    years = Counter(int(t['r'][:4]) for t in dated)
    oldest = min(dated, key=lambda t: t['r']); newest = max(dated, key=lambda t: t['r'])
    med_year = statistics.median(int(t['r'][:4]) for t in dated)
    # bpm
    bpms = [t['bpm'] for t in sp if t.get('bpm')]
    edges = [(0, 90), (90, 110), (110, 125), (125, 135), (135, 145), (145, 160), (160, 180), (180, 999)]
    bpm_items = [dict(k=(f'{a}–{b - 1}' if b < 999 else f'{a}+') if a else f'<{b}', v=sum(1 for x in bpms if a <= x < b)) for a, b in edges]
    # curtidas / explícitas / títulos
    liked = [t for t in sp if t.get('lk')]
    explicit = sum(1 for t in sp if t.get('ex'))
    words = Counter()
    for t in sp:
        tt = t['t'].lower()
        for w, pat in [('Remix', r'remix|rmx'), ('Bootleg', r'bootleg'), ('Slowed/Reverb', r'slowed|reverb'), ('Sped up', r'sped up|speed up'), ('Radio Edit', r'radio edit'), ('Remaster', r'remaster'), ('Live/Ao vivo', r'\blive\b|ao vivo'), ('Extended/Original Mix', r'extended|original mix')]:
            if re.search(pat, tt): words[w] += 1
    nonlatin = [t for t in sp if re.search(r'[\u0400-\u04ff\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af\u0600-\u06ff]', t['t'] + (t.get('a') or ''))]
    tp = Counter()
    for p in playlists:
        for i in set(p['t']): tp[i] += 1
    most_placed = [dict(k=f"{tracks[i]['t']} — {tracks[i].get('a', '')}", v=n) for i, n in tp.most_common(10)]
    longest_pl = sorted(playlists, key=lambda p: -sum(tracks[i].get('d') or 0 for i in p['t']))[:12]
    offc = Counter(t['o'] for t in off)
    # antes/depois (aba "Auditoria por URI" = 52 playlists antes da revisão)
    antes = json.loads((REV / 'spotify-antes-2026-12-17.json').read_text())
    antes_pos = sum(len(p['tracks']) for p in antes['p'][:52]) if isinstance(antes.get('p'), list) else None

    weird = []
    for w in ed['weird']:
        weird.append(dict(k=w['k'], why=w['why'], v=sum(n for s, n in sub.items() if s == w['k'])))
    kpis = [
        dict(label='Músicas únicas', value=br(n_songs), note='todas as origens, sem repetir versões'),
        dict(label='Gravações no Spotify', value=br(len(sp)), note='URIs distintas nas playlists'),
        dict(label='Artistas', value=br(len(art_songs)), note=f'{br(n_artist_uris)} perfis de artista no Spotify'),
        dict(label='Playlists', value=br(len(playlists)), note=f"{folders['Gênero']} gênero · {folders['Subgênero']} subgênero · {folders['Humor']} humor · {folders['Especiais']} especiais"),
        dict(label='Gêneros', value=br(len(gen)), note='rótulos amplos do catálogo'),
        dict(label='Subgêneros', value=br(len(sub)), note='rótulos finos do catálogo'),
        dict(label='Climas (humor)', value=br(len(hum)), note='rótulos de humor do catálogo'),
        dict(label='Horas de música', value=br(total_s / 3600, 1), note=f'{br(total_s / 60)} minutos, cada gravação uma vez'),
        dict(label='Posições nas playlists', value=br(positions), note=f'{br(pos_s / 3600)} horas somando repetições'),
        dict(label='Curtidas no Spotify', value=br(len(set(data['curtidas']))),
             note=f'{br(len(liked))} nas playlists por URI · {pct(len(liked), len(sp))} do catálogo'),
    ]
    S = dict(
        date=data['data'],
        intro=f'{br(n_songs)} músicas únicas reunidas do Spotify, de três contas do YouTube, do HD antigo e de arquivos da web. {br(len(sp))} gravações estão nas playlists do Spotify; {br(len(off))} títulos ficaram fora, mas continuam contados.',
        kpis=kpis,
        coverage=cov_list,
        coverageNote=f'{br(n_songs)} músicas únicas. No Spotify: {br(sp_any)} ({pct(sp_any, n_songs)}). No YouTube, segundo as fontes do dono do acervo: {br(yt_any)} ({pct(yt_any, n_songs)}).',
        coverageMethod='Cada música entra numa só categoria, pela presença registrada no inventário: Spotify e YouTube; só Spotify (pode estar também no HD ou em arquivo); só YouTube; só arquivos/web; só HD antigo; nenhuma fonte. “YouTube” significa presente nas fontes do YouTube do dono do acervo, não uma checagem de existência na plataforma.',
        portrait=[p.format(**dict(
            musicas=br(n_songs), hard_pct=pct(gen['Hard Dance'], len(sp)), classic=br(sub.get('Classic Hardstyle', 0)),
            eletro_pct=pct(sum(1 for t in sp if (t.get('g') or '').split(' + ')[0] in ELETRO), len(sp)),
            bpm=br(statistics.median(bpms)), ano=int(med_year), clima=hum.most_common(1)[0][0], anos2020=br(dec.get('2020s', 0)),
            pl_g=folders['Gênero'], pl_s=folders['Subgênero'], pl_h=folders['Humor'],
            fora=br(n_songs - sp_any), fora_pct=pct(n_songs - sp_any, n_songs),
            preserva=br(cov['a'] + cov['h'] + cov['n']), preserva_pct=pct(cov['a'] + cov['h'] + cov['n'], n_songs), nenhuma=br(cov['n'])))
            for p in ed['portrait']],
        genres=[dict(k=k, v=v) for k, v in gen.most_common()],
        subgenres=[dict(k=k, v=v) for k, v in sub.most_common()],
        humors=[dict(k=k, v=v) for k, v in hum.most_common()],
        weird=weird,
        decades=[dict(k=k, v=dec[k]) for k in sorted(dec)],
        bpm=bpm_items,
        bpmNote=f'Mediana de {br(statistics.median(bpms))} BPM em {br(len(bpms))} gravações',
        artists=[dict(k=k, v=v) for k, v in art_cat.most_common(15)],
        folders=[dict(k=f, v=sum(len(p['t']) for p in playlists if p['f'] == f), note=f"{folders[f]} playlists") for f in ('Humor', 'Gênero', 'Subgênero', 'Especiais')],
        longest=[dict(k=p['n'], v=round(sum(tracks[i].get('d') or 0 for i in p['t']) / 60), id=p['id']) for p in longest_pl],
        mostPlaced=most_placed,
        counts=dict(subgenres=len(sub), catalog=len(sp), minutes=round(pos_s / 60)),
        facts=[
            dict(k='Mais antiga', v=f"{oldest['t']} — {oldest.get('a')} ({oldest['r'][:4]})"),
            dict(k='Mais recente', v=f"{newest['t']} — {newest.get('a')} ({br_date(newest['r'])})"),
            dict(k='Ano mais presente', v=f'{years.most_common(1)[0][0]}, com {br(years.most_common(1)[0][1])} gravações; ano mediano {int(med_year)}'),
            dict(k='Mais longa', v=f"{longest['t']} — {short_artists(longest.get('a'))} ({mmss(longest['d'])})"),
            dict(k='Mais curta', v=f"{shortest['t']} — {shortest.get('a')} ({mmss(shortest['d'])})"),
            dict(k='Duração média', v=f'{mmss(statistics.mean(durs))} por gravação; mediana {mmss(statistics.median(durs))}'),
            dict(k='Versões alternativas', v=', '.join(f'{k}: {br(v)}' for k, v in words.most_common())),
            dict(k='Explícitas', v=f'{br(explicit)} gravações ({pct(explicit, len(sp))}) têm selo de conteúdo explícito'),
            dict(k='Outros alfabetos', v=f'{br(len(nonlatin))} gravações com título ou artista em cirílico, japonês, coreano, chinês ou árabe'),
            dict(k='Fora do Spotify', v=f'{br(len(off))} linhas do inventário sem gravação ativa: {br(offc["y"])} só no YouTube, {br(offc["a"])} só em arquivos/web, {br(offc["h"])} só no HD, {br(offc["n"])} sem fonte e {br(offc["s"] + offc["sy"])} no Spotify mas fora das playlists'),
            dict(k='Antes e depois da revisão', v=f'52 playlists e {br(antes_pos or 7785)} posições antes de 17/12/2026; hoje {len(playlists)} playlists e {br(positions)} posições'),
        ],
        method=[
            f'Músicas únicas: as {br(len(rows))} linhas do inventário revisado, deduplicadas por artista principal e título normalizados (sem acento nem caixa; remix e bootleg continuam separados), mais {br(len(orphan_new))} gravações do catálogo sem linha correspondente. Vídeos sem título contam pelo ID.',
            f'Gêneros, subgêneros e climas vêm do catálogo final por URI ({br(len(sp))} gravações). Para as {br(len(off))} de fora do Spotify, o app estima só o gênero amplo pela classificação antiga. Rótulos e playlists são contagens diferentes: há {len(gen)} gêneros, {len(sub)} subgêneros e {len(hum)} climas como rótulo, e {folders["Gênero"]}, {folders["Subgênero"]} e {folders["Humor"]} playlists nas pastas auditadas.',
            'Durações e datas de lançamento vêm da página pública de cada faixa no Spotify. A data é a do lançamento daquela gravação, que pode ser uma coletânea ou remasterização.',
            'Posições contam cada aparição numa playlist; gravações contam cada URI uma vez; músicas juntam versões da mesma obra. Os três números não se somam.',
        ],
    )
    (DATA / 'stats.json').write_text(json.dumps(S, ensure_ascii=False, indent=0))
    write_md(S, gen, sub, hum, gen_off, n_songs, cov, len(sp), off, folders, positions, total_s, pos_s, off_durs)

def short_artists(a):
    parts = str(a or '').split(', ')
    return ', '.join(parts[:3]) + (f' e mais {len(parts) - 3}' if len(parts) > 3 else '')

def mmss(s):
    s = int(round(s)); return f'{s // 60}:{s % 60:02d}'

def br_date(r):
    y, m, d = r.split('-'); return f'{d}/{m}/{y}'

def write_md(S, gen, sub, hum, gen_off, n_songs, cov, n_sp, off, folders, positions, total_s, pos_s, off_durs):
    L = []
    w = L.append
    w('# Estatísticas do acervo musical do Mreaggle\n')
    w(f'Atualizado em {br_date(S["date"])}. Fontes: `revisao-spotify/Acervo-final.json` (catálogo por URI), `revisao-spotify/Inventario-revisado-2026-12-17.xlsx` (todas as origens) e as páginas públicas das faixas no Spotify (duração e lançamento). Os mesmos números aparecem na aba **Estatísticas** do app.\n')
    w('## Resumo\n')
    w('| Indicador | Valor | Observação |\n|---|---:|---|')
    for k in S['kpis']: w(f"| {k['label']} | {k['value']} | {k.get('note', '')} |")
    w('\n## Onde cada música existe\n')
    names = {'sy': 'Spotify e YouTube', 's': 'Só Spotify', 'y': 'Só YouTube', 'a': 'Só arquivos/web', 'h': 'Só HD antigo', 'n': 'Nenhuma fonte (não encontrada)'}
    w('| Origem | Músicas | % |\n|---|---:|---:|')
    for c in S['coverage']: w(f"| {names[c['code']]} | {br(c['v'])} | {pct(c['v'], n_songs)} |")
    w(f'| **Total** | **{br(n_songs)}** | 100% |\n')
    w(S['coverageNote'] + '\n')
    w('> ' + S['coverageMethod'] + '\n')
    w('## Sobre o dono do acervo\n')
    for p in S['portrait']: w(p + '\n')
    w('## Os 20 gêneros e subgêneros mais esquisitos\n')
    w('| # | Rótulo | Títulos | Por quê |\n|---:|---|---:|---|')
    for i, x in enumerate(S['weird'], 1): w(f"| {i} | {x['k']} | {x['v']} | {x['why']} |")
    w('\n## Cobertura por gênero\n')
    w(f'Gravações do Spotify por gênero amplo ({br(n_sp)} URIs). A coluna “fora do Spotify” estima o gênero das {br(len(off))} linhas sem gravação ativa, pela classificação antiga.\n')
    w('| Gênero | Gravações | % | Fora do Spotify (estimado) |\n|---|---:|---:|---:|')
    for k, v in gen.most_common(): w(f'| {k} | {br(v)} | {pct(v, n_sp)} | {br(gen_off.get(k, 0))} |')
    w(f"| Sem estimativa | — | — | {br(gen_off.get('Sem estimativa', 0))} |")
    w('\n## Cobertura por clima (humor)\n')
    w('| Clima | Gravações | % |\n|---|---:|---:|')
    for k, v in hum.most_common(): w(f'| {k} | {br(v)} | {pct(v, n_sp)} |')
    w(f'\n## Cobertura por subgênero ({len(sub)} rótulos)\n')
    w('| Subgênero | Gravações | % |\n|---|---:|---:|')
    for k, v in sub.most_common(): w(f'| {k} | {br(v)} | {pct(v, n_sp, 2)} |')
    w('\n## Tempo de música\n')
    w(f'- Catálogo do Spotify, cada gravação uma vez: **{br(total_s / 60)} minutos ≈ {br(total_s / 3600, 1)} horas ≈ {br(total_s / 86400, 1)} dias** sem parar.')
    w(f'- Somando todas as {br(positions)} posições das {sum(folders.values())} playlists: **{br(pos_s / 60)} minutos ≈ {br(pos_s / 3600, 1)} horas**.')
    w(f'- Fora do Spotify, só {br(len(off_durs))} títulos têm duração registrada ({br(sum(off_durs) / 60)} minutos). O restante não entra na soma.\n')
    w('## Por década de lançamento\n')
    w('| Década | Gravações |\n|---|---:|')
    for x in S['decades']: w(f"| {x['k']} | {br(x['v'])} |")
    w(f"\n## Andamento\n\n{S['bpmNote']}.\n")
    w('| BPM | Gravações |\n|---|---:|')
    for x in S['bpm']: w(f"| {x['k']} | {br(x['v'])} |")
    w('\n## Artistas com mais gravações\n')
    w('| Artista | Gravações |\n|---|---:|')
    for x in S['artists']: w(f"| {x['k']} | {br(x['v'])} |")
    w('\n## Playlists\n')
    w('| Pasta | Playlists | Posições |\n|---|---:|---:|')
    for x in S['folders']: w(f"| {x['k']} | {folders[x['k']]} | {br(x['v'])} |")
    w('\n**Mais longas (minutos):** ' + '; '.join(f"{x['k']} ({br(x['v'])})" for x in S['longest'][:8]) + '.\n')
    w('**Gravações em mais playlists:** ' + '; '.join(f"{x['k']} ({x['v']})" for x in S['mostPlaced'][:8]) + '.\n')
    w('## Curiosidades\n')
    for f in S['facts']: w(f"- **{f['k']}:** {f['v']}")
    w('\n## Metodologia e ressalvas\n')
    for m in S['method']: w(f'- {m}')
    w('- O [histórico de streaming](https://mreaggle.com/organizefy/#/stats) reúne as retrospectivas desde 2018. Em [Cruzamentos](https://mreaggle.com/organizefy/#/stats/all/cruzamentos/s), compare os minutos registrados por subgênero com o número de gravações no catálogo.')
    (ROOT / 'STATS.md').write_text('\n'.join(L) + '\n')
    (SITE / 'STATS.md').write_text('\n'.join(L) + '\n')
    print('STATS.md escrito')

def yes(v): return str(v).strip() == 'Sim'

if __name__ == '__main__':
    main()
