"""Planilha local de análise. O destino fica fora do site público."""

from collections import Counter
from pathlib import Path
from datetime import datetime
import argparse
import json
import xlsxwriter

from history import DATA, SITE, MINUTE, read_zip, duration, groups, peak, track_stats


def export(archive, path):
    if path.resolve().is_relative_to(SITE.resolve()):
        raise ValueError("Salve o XLSX fora do site")
    history = json.loads((DATA / "history.json").read_text())
    periods, years = history["periods"], history["years"]
    total = periods["all"]
    events, audit = read_zip(archive)
    assert audit == history["audit"] and duration(events) == total["total"]
    public = [e for e in events if e.ms and not e.private]
    rows = [e for e in public if e.sid]
    episodes = [e for e in public if not e.sid]
    by_track = groups(rows, lambda e: e.sid)
    app = json.loads((DATA / "acervo.json").read_text())
    catalog = {t["sp"]: t for t in app["tracks"] if not t.get("x")}
    nlists = Counter(app["tracks"][i]["sp"] for p in app["playlists"] for i in set(p["t"]))
    assert sum(e.play for e in rows) == total["plays"] and duration(rows) == total["music"]
    assert sum(e.play for e in rows if e.sid in catalog) == total["mapped"]
    wb = xlsxwriter.Workbook(
        path, {"constant_memory": True, "strings_to_urls": False, "strings_to_formulas": False}
    )
    title = wb.add_format(
        dict(
            bg_color="#141417",
            font_color="#1ed760",
            bold=True,
            font_size=16,
            align="left",
            valign="vcenter",
            indent=1,
        )
    )
    header = wb.add_format(
        dict(bg_color="#14653b", font_color="white", bold=True, valign="vcenter", indent=1)
    )
    note = wb.add_format(
        dict(bg_color="#e4f6e9", font_color="#17422d", text_wrap=True, valign="vcenter", indent=1)
    )
    metric = wb.add_format(
        dict(
            font_color="#14653b",
            bold=True,
            font_size=15,
            valign="vcenter",
            num_format="#,##0",
            align="left",
            indent=1,
        )
    )
    formats = {}

    def style(kind, stripe):
        if (kind, stripe) not in formats:
            fmt = {"i": "#,##0", "m": "#,##0.00", "d": "dd/mm/yyyy", "p": "0.0%", "x": '0.00"x"'}.get(
                kind, "General"
            )
            formats[kind, stripe] = wb.add_format(
                dict(
                    bg_color="#f1f6f3" if stripe else "#ffffff",
                    font_color="#172e27",
                    num_format=fmt,
                    valign="vcenter",
                )
            )
        return formats[kind, stripe]

    def sheet(name):
        sh = wb.add_worksheet(name)
        sh.hide_gridlines(2)
        sh.set_tab_color("#1ed760")
        sh.set_default_row(19)
        sh.set_landscape()
        sh.fit_to_pages(1, 0)
        return sh

    def table(name, desc, cols, values, bars=(), frozen=1):
        sh = sheet(name)
        sh.set_row(0, 32)
        sh.merge_range(0, 0, 0, min(6, len(cols) - 1), name + "  /  Organizefy", title)
        sh.set_row(1, 40)
        sh.merge_range(1, 0, 1, min(6, len(cols) - 1), desc, note)
        sh.set_row(2, 26)
        for j, (label, width, _) in enumerate(cols):
            sh.set_column(j, j, width)
            sh.write(2, j, label, header)
        sh.freeze_panes(3, frozen)
        for i, row in enumerate(values, 3):
            assert len(row) == len(cols), name
            for j, (_, _, kind) in enumerate(cols):
                x = row[j]
                if kind == "d" and isinstance(x, str):
                    x = datetime.fromisoformat(x)
                sh.write(i, j, x, style(kind, i % 2))
        sh.autofilter(2, 0, i, len(cols) - 1)
        for j in bars:
            sh.conditional_format(3, j, i, j, {"type": "data_bar", "bar_color": "#59df91", "bar_solid": True})
        sh.repeat_rows(0, 2)
        return sh

    overview = sheet("Resumo e legenda")
    overview.set_column(0, 11, 12)
    overview.set_row(0, 42)
    overview.merge_range("A1:L1", "Organizefy    /    Histórico de streaming    ·    2018 a 2026", title)
    for j, (label, num) in enumerate(
        [
            ("Minutos registrados", total["total"] / MINUTE),
            ("Escutas acima de 30 s", total["plays"]),
            ("Gravações ouvidas", total["tracks"]),
            ("Artistas principais", total["artists"]),
        ]
    ):
        overview.merge_range(2, j * 3, 2, j * 3 + 2, label, header)
        overview.merge_range(3, j * 3, 3, j * 3 + 2, num, metric)
    overview.set_row(3, 35)
    for i, desc in enumerate(
        [
            "O histórico vai de 28/02/2018 a 17/12/2026. A data de término de cada registro usa o horário de São Paulo. O ano de 2022 só tem registros até fevereiro.",
            f"Dos {audit['raw']:,} registros de áudio e vídeo, descartamos {audit['duplicates']} duplicatas idênticas e {audit['zero']} linhas sem tempo de reprodução.".replace(
                ",", ".", 1
            ),
            "Minutos totais incluem sessões privadas e podcasts. As demais análises excluem sessões privadas. As somas de tempo podem incluir sobreposições.",
            "Uma escuta exige mais de 30 segundos. Minutos incluem trechos curtos. Pulos incluem músicas que passaram de 30 segundos. A primeira e a última data consideram escutas válidas.",
            "A aba Faixas inclui todas as URIs com tempo positivo e todas as gravações das playlists. Fora indica ausência da URI nas listas atuais. Outra edição da faixa pode estar nas listas.",
            f"Cobertura é a parcela do grupo com escuta. Peso relativo divide a participação no tempo identificado pela participação no catálogo. Classificações, curtidas e playlists refletem o acervo em {datetime.fromisoformat(history['catalog']):%d/%m/%Y}.",
            "Cada playlist soma as escutas das suas URIs sem repetir posições. A mesma gravação pode aparecer em várias listas. A origem de cada reprodução não consta no ZIP.",
            "Os rankings usam o artista indicado pelo Spotify e a URI da faixa. Em caso de empate, ganha a de maior tempo. As páginas do site trazem também a janela do Wrapped 2026.",
        ],
        5,
    ):
        overview.set_row(i, 30)
        overview.merge_range(i, 0, i, 11, desc, note)
    annual = []
    monthly = []
    for y in years:
        s = periods[str(y)]
        annual.append(
            [
                y,
                s["start"],
                s["end"],
                s["total"] / MINUTE,
                s["music"] / MINUTE,
                s["podcasts"] / MINUTE,
                s["plays"],
                s["days"],
                s["tracks"],
                s["artists"],
                s["discoveries"],
                s["newArtists"],
                s["mapped"] / s["plays"],
                s["ranks"]["songs"][0]["k"],
                s["ranks"]["artists"][0]["k"],
                s["streak"]["n"],
                s["habits"]["skip"] / s["starts"],
            ]
        )
        for m in s["periods"]:
            monthly.append(
                [
                    f"{y}-{m['k']:02d}",
                    m["ms"] / MINUTE,
                    m["plays"],
                    m["days"],
                    m["tracks"],
                    m["artists"],
                    m["new"],
                    m["mapped"],
                    m["genre"],
                    m["song"],
                    m["artist"],
                ]
            )
    table(
        "Anos",
        "Ano civil conforme o arquivo. Ausência de registros não comprova ausência de atividade.",
        [
            ("Ano", 11, ""),
            ("Início", 16, "d"),
            ("Fim", 16, "d"),
            ("Minutos totais", 20, "m"),
            ("Min. música", 18, "m"),
            ("Min. podcasts", 20, "m"),
            ("Escutas", 15, "i"),
            ("Dias", 12, "i"),
            ("Faixas", 13, "i"),
            ("Artistas", 14, "i"),
            ("Estreias", 16, "i"),
            ("Novos artistas", 20, "i"),
            ("Identificadas", 19, "p"),
            ("Faixa nº 1", 40, ""),
            ("Artista nº 1", 30, ""),
            ("Dias seguidos", 19, "i"),
            ("Pulos", 13, "p"),
        ],
        annual,
        [3, 6],
    )
    chart = wb.add_chart({"type": "column"})
    chart.add_series(
        {
            "name": "Minutos de música",
            "categories": ["Anos", 3, 0, 2 + len(years), 0],
            "values": ["Anos", 3, 4, 2 + len(years), 4],
            "fill": {"color": "#1cb65a"},
            "border": {"none": True},
        }
    )
    chart.set_title({"name": "Tempo de música por ano, em minutos"})
    chart.set_legend({"none": True})
    chart.set_size({"width": 820, "height": 300})
    overview.insert_chart("A15", chart)
    table(
        "Meses",
        "Somente música. Gênero por escutas identificadas. As estreias mostram a primeira escuta no histórico disponível.",
        [
            ("Mês", 15, ""),
            ("Minutos", 16, "m"),
            ("Escutas", 14, "i"),
            ("Dias", 12, "i"),
            ("Faixas", 14, "i"),
            ("Artistas", 14, "i"),
            ("Estreias", 16, "i"),
            ("Identificadas", 19, "i"),
            ("Gênero líder", 28, ""),
            ("Faixa líder", 55, ""),
            ("Artista líder", 32, ""),
        ],
        monthly,
        [1],
    )
    yc = [(str(y), 12, "i") for y in years]

    def by_year(items):
        c = Counter(e.end.year for e in items if e.play)
        return [c[y] for y in years]

    tracks = []
    for sid in sorted(set(catalog) | set(by_track)):
        v = by_track.get(sid, [])
        t = catalog.get(sid, {})
        a = track_stats(v)
        tracks.append(
            [
                v[0].title if v else t["t"],
                v[0].artist if v else t["a"],
                a["plays"],
                a["ms"] / MINUTE,
                a["days"],
                a["first"],
                a["last"],
                a["starts"],
                a["skips"],
                a["skips"] / len(v) if v else None,
                "Nas listas" if t else "Fora",
                t.get("g"),
                t.get("s"),
                t.get("h"),
                t.get("bpm"),
                nlists[sid],
                ("Sim" if t.get("lk") else "Não") if t else None,
                *by_year(v),
                v[0].album if v else t.get("al"),
                "spotify:track:" + sid,
            ]
        )
    tracks.sort(key=lambda r: (-r[2], -r[3]))
    table(
        "Faixas",
        "Por URI. A classificação vem do acervo atual. Nas colunas dos anos, cada número corresponde às escutas válidas.",
        [
            ("Faixa", 42, ""),
            ("Artista", 30, ""),
            ("Escutas", 14, "i"),
            ("Minutos", 15, "m"),
            ("Dias", 12, "i"),
            ("Primeira", 16, "d"),
            ("Última", 16, "d"),
            ("Inícios", 14, "i"),
            ("Pulos", 12, "i"),
            ("% pulos", 14, "p"),
            ("Catálogo", 17, ""),
            ("Gênero", 25, ""),
            ("Subgênero", 28, ""),
            ("Humor", 27, ""),
            ("BPM", 13, "m"),
            ("Playlists", 16, "i"),
            ("Curtida", 14, ""),
            *yc,
            ("Álbum", 40, ""),
            ("URI", 42, ""),
        ],
        tracks,
        [2, 3],
        2,
    )
    artists = []
    for artist, v in groups(rows, lambda e: e.artist).items():
        hits = [e for e in v if e.play]
        if hits:
            artists.append(
                [
                    artist,
                    len(hits),
                    duration(v) / MINUTE,
                    len({e.sid for e in hits}),
                    len({e.day for e in hits}),
                    hits[0].day,
                    hits[-1].day,
                    sum(e.sid in catalog for e in hits),
                    peak(hits, lambda e: e.title)[0],
                    *by_year(v),
                ]
            )
    table(
        "Artistas",
        "Por nome do artista principal, com ao menos uma escuta válida. Tempo inclui os trechos curtos.",
        [
            ("Artista", 36, ""),
            ("Escutas", 15, "i"),
            ("Minutos", 16, "m"),
            ("Faixas", 14, "i"),
            ("Dias", 13, "i"),
            ("Primeira", 16, "d"),
            ("Última", 16, "d"),
            ("Identificadas", 21, "i"),
            ("Faixa líder", 42, ""),
            *yc,
        ],
        sorted(artists, key=lambda r: (-r[1], -r[2])),
        [1, 2],
    )
    for label, field in [("Gêneros", "g"), ("Subgêneros", "s"), ("Humores", "h"), ("Playlists", "pl")]:
        buckets = (
            {p["n"]: {app["tracks"][i]["sp"] for i in p["t"]} for p in app["playlists"]}
            if field == "pl"
            else groups(catalog, lambda k: catalog[k].get(field, "Sem rótulo"))
        )
        measures = []
        for k, bucket in buckets.items():
            v = [e for sid in bucket for e in by_track.get(sid, [])]
            plays = [e for e in v if e.play]
            heard = len({e.sid for e in plays})
            weight = duration(v) / total["mappedMs"]
            measures.append(
                [
                    k,
                    len(bucket),
                    heard,
                    heard / len(bucket),
                    len(plays),
                    duration(v) / MINUTE,
                    weight,
                    weight * len(catalog) / len(bucket),
                    *by_year(v),
                ]
            )
        table(
            label,
            "Peso relativo compara a parcela dos minutos identificados à parcela do catálogo. As colunas anuais trazem escutas.",
            [
                (label, 46, ""),
                ("Gravações", 17, "i"),
                ("Ouvidas", 14, "i"),
                ("Cobertura", 17, "p"),
                ("Escutas", 15, "i"),
                ("Minutos", 16, "m"),
                ("% tempo", 16, "p"),
                ("Peso relativo", 18, "x"),
                *yc,
            ],
            sorted(measures, key=lambda r: -r[5]),
            [3, 5],
        )
    shows = [
        [k, duration(v) / MINUTE, len({e.episode for e in v}), len(v), len({e.day for e in v})]
        for k, v in groups(episodes, lambda e: e.show).items()
    ]
    table(
        "Podcasts",
        "Por tempo de reprodução de áudio e vídeo, incluindo trechos curtos.",
        [
            ("Programa", 55, ""),
            ("Minutos", 20, "m"),
            ("Episódios", 18, "i"),
            ("Inícios", 16, "i"),
            ("Dias", 15, "i"),
        ],
        sorted(shows, key=lambda r: -r[1]),
        [1],
    )
    wb.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.archive, args.output)
