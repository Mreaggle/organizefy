"""Funções compartilhadas pelos scripts do app (carregam as fontes do projeto)."""
import json, re, unicodedata, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
REV = ROOT / 'revisao-spotify'
CACHE = ROOT / 'app-cache'
SITE = ROOT / 'acervo-app'
URI = re.compile(r'spotify:track:[A-Za-z0-9]{22}')
YTID = re.compile(r'[\w-]{11}')

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD', str(s or '').casefold()) if c.isalnum())

def final():
    return json.load(open(REV / 'Acervo-final.json'))

def inventory():
    from openpyxl import load_workbook
    wb = load_workbook(REV / 'Inventario-revisado-2026-12-17.xlsx', read_only=True, data_only=True)
    rows = list(wb.worksheets[1].values)
    head = rows.pop(0)
    return head, rows

def split_rows(rows, active):
    """Separa linhas com URI ativa no acervo das que ficaram fora do Spotify."""
    on, off = [], []
    for r in rows:
        (on if any(u in active for u in URI.findall(str(r[3] or ''))) else off).append(r)
    return on, off

def guess_artist_title(r):
    """Artista e título utilizáveis em buscas; None quando a linha é um vídeo desconhecido."""
    title, artist = str(r[1] or '').strip(), str(r[2] or '').strip()
    if artist in ('', '(desconhecido)') and title.startswith('Vídeo indisponível'):
        return None, None
    if not artist and ' - ' in title:
        artist, title = title.split(' - ', 1)
    title = re.sub(r'\s*[\[(](?:official|oficial|hq|hd|videoclipe|video|clip|lyrics?|audio)[^\])]*[\])]', '', title, flags=re.I)
    return artist.strip() or None, title.strip()
