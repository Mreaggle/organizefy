"""Gera recortes agregados do histórico estendido, sem extrair os arquivos do ZIP."""

import argparse
import json
import re
import statistics
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from zipfile import ZipFile

from common import SITE, final

ZONE = ZoneInfo("America/Sao_Paulo")
DATA = SITE / "data"
MINUTE = 60_000
# Gravações retiradas a pedido do dono do acervo: não entram em nenhum número nem na planilha.
EXCLUDED = {
    "01JcpKgIvI4FF9HSearxjy",  # Montagem Pega no Cipo
    "4HoKE4LH3JvLqLCHi0u32I",  # Montagem Vem Com a Boca
}


@dataclass
class Event:
    end: datetime
    ms: int
    sid: str
    title: str
    artist: str
    album: str
    show: str
    episode: str
    video: bool
    private: bool
    skip: bool
    shuffle: bool
    offline: bool
    done: bool
    direct: bool
    device: str

    @property
    def play(self):
        return self.ms > 30_000

    @property
    def day(self):
        return self.end.date()


def device(platform):
    name = platform.lower()
    for key, label in [
        ("web_player", "Navegador"),
        ("android", "Android"),
        ("ios", "iOS"),
        ("iphone", "iOS"),
        ("windows", "Windows"),
        ("os x", "macOS"),
        ("linux", "Linux"),
    ]:
        if key in name:
            return label
    return "Outros"


def read_zip(path):
    events, seen = [], set()
    count = files = 0
    with ZipFile(path) as z:
        for name in sorted(z.namelist()):
            if not re.fullmatch(r"Streaming_History_(Audio|Video)_.*\.json", Path(name).name):
                continue
            files += 1
            for x in json.loads(z.read(name)):
                if (x["spotify_track_uri"] or "").removeprefix("spotify:track:") in EXCLUDED:
                    continue
                count += 1
                # Apenas cópias integrais. O ano do nome do arquivo não é confiável.
                key = tuple(sorted(x.items()))
                if key in seen:
                    continue
                seen.add(key)
                end = datetime.fromisoformat(x["ts"].replace("Z", "+00:00")).astimezone(ZONE)
                sid = (x["spotify_track_uri"] or "").removeprefix("spotify:track:")
                if sid and not re.fullmatch("[A-Za-z0-9]{22}", sid):
                    raise ValueError("URI de faixa inesperada")
                if x["ms_played"] < 0 or not (sid or x["spotify_episode_uri"]):
                    raise ValueError("Registro com duração ou tipo de mídia desconhecido")
                events.append(
                    Event(
                        end,
                        x["ms_played"],
                        sid,
                        x["master_metadata_track_name"],
                        x["master_metadata_album_artist_name"],
                        x["master_metadata_album_album_name"],
                        x["episode_show_name"],
                        x["spotify_episode_uri"],
                        "_Video_" in name,
                        bool(x["incognito_mode"]),
                        bool(x["skipped"]),
                        bool(x["shuffle"]),
                        bool(x["offline"]),
                        x["reason_end"] == "trackdone",
                        x["reason_start"] in ("clickrow", "playbtn"),
                        device(x["platform"]),
                    )
                )
    if not events:
        raise ValueError("Nenhum histórico estendido no ZIP")
    events.sort(key=lambda e: e.end)
    return events, dict(
        files=files, raw=count, duplicates=count - len(events), zero=sum(e.ms == 0 for e in events)
    )


def groups(rows, key):
    out = defaultdict(list)
    for x in rows:
        out[key(x)].append(x)
    return out


def duration(rows):
    return sum(e.ms for e in rows)


def peak(rows, key):
    return Counter(map(key, rows)).most_common(1)[0] if rows else ("", 0)


def streak(days):
    best = size = 0
    prev = first = last = None
    for d in sorted(set(days)):
        size = size + 1 if prev and (d - prev).days == 1 else 1
        if size > best:
            best, first, last = size, d - timedelta(days=size - 1), d
        prev = d
    return dict(n=best, start=first, end=last)


def corr(pairs):
    if len(pairs) < 3:
        return None
    try:
        return round(statistics.correlation(*zip(*pairs)), 3)
    except statistics.StatisticsError:
        return None


def track_stats(events):
    plays = [e for e in events if e.play]
    return dict(
        plays=len(plays),
        ms=duration(events),
        days=len({e.day for e in plays}),
        first=plays[0].day if plays else None,
        last=plays[-1].day if plays else None,
        skips=sum(e.skip for e in events),
        starts=len(events),
    )


def rank(rows, kind, timeline, limit, first_seen, by_time=False):
    # Os tempos de uma entidade incluem trechos curtos. Posições usam escutas válidas.
    key = {
        "songs": lambda e: e.sid,
        "artists": lambda e: e.artist,
        "albums": lambda e: (e.album, e.artist),
        "shows": lambda e: e.show,
    }[kind]
    podcast = kind == "shows"
    result = []
    for k, events in groups(rows, key).items():
        hits = [e for e in events if e.play or podcast]
        if hits:
            result.append((duration(events), len(hits), hits, k))
    result.sort(key=lambda x: (-x[0], -x[1]) if podcast or by_time else (-x[1], -x[0]))
    items = []
    for ms, plays, hits, k in result[:limit]:
        fav, repeats = peak(hits, lambda e: e.sid)
        sample = next(e for e in hits if e.sid == fav)
        name = {
            "songs": sample.title,
            "artists": sample.artist,
            "albums": sample.album,
            "shows": sample.show,
        }[kind]
        by = {"songs": sample.artist, "artists": sample.title, "albums": sample.artist, "shows": ""}[kind]
        counts = Counter()
        for e in hits:
            counts[e.end.year if timeline[0] > 12 else e.end.month] += e.ms if podcast else 1
        items.append(
            dict(
                k=name,
                by=by,
                id=fav,
                plays=plays,
                ms=ms,
                days=len({e.day for e in hits}),
                n=len({e.episode if podcast else e.sid for e in hits}),
                first=first_seen.get(k, hits[0].day),
                last=hits[-1].day,
                best=sample.title,
                times=repeats,
                trend=[counts[j] for j in timeline],
            )
        )
    return items


def habits(rows, hits, catalog):
    grid = [[0] * 24 for _ in range(7)]
    for e in rows:
        grid[e.day.weekday()][e.end.hour] += e.ms
    starts = []
    for label, cond in [
        ("Aleatório ligado", lambda e: e.shuffle),
        ("Aleatório desligado", lambda e: not e.shuffle),
        ("Início manual", lambda e: e.direct),
        ("Outros inícios", lambda e: not e.direct),
    ]:
        ls = [e for e in rows if cond(e)]
        starts.append(dict(k=label, n=len(ls), skip=sum(e.skip for e in ls), ms=duration(ls)))
    parts = []
    for i, name in enumerate(["Madrugada", "Manhã", "Tarde", "Noite"]):
        part = [e for e in rows if e.end.hour // 6 == i]
        ps = [e for e in part if e.play]
        mapped = [catalog[e.sid] for e in ps if e.sid in catalog]
        bpms = [t["bpm"] for t in mapped if t.get("bpm")]
        parts.append(
            dict(
                k=name,
                ms=duration(part),
                artist=peak(ps, lambda e: e.artist)[0],
                mood=peak(mapped, lambda t: t.get("h"))[0],
                count=len(mapped),
                bpm=round(statistics.median(bpms)) if bpms else None,
            )
        )
    devices = sorted(
        [
            dict(k=k, ms=duration(v), n=len(v), skip=sum(e.skip for e in v))
            for k, v in groups(rows, lambda e: e.device).items()
        ],
        key=lambda x: -x["ms"],
    )
    sessions = []
    for e in rows:
        if not sessions or (e.end - sessions[-1][-1].end).total_seconds() - e.ms / 1000 > 1800:
            sessions.append([])
        sessions[-1].append(e)
    sizes = [duration(s) for s in sessions]
    runs, pairs = [], Counter()
    for session in sessions:
        prev = None
        for e in session:
            if not e.play:
                prev = None
                continue
            if prev and e.sid == prev.sid:
                runs[-1][2] += 1
            else:
                runs.append([e.title, e.artist, 1, e.day])
                if prev:
                    pairs[(prev.sid, e.sid)] += 1
            prev = e
    names = {e.sid: f"{e.title} · {e.artist}" for e in hits}
    return dict(
        grid=grid,
        parts=parts,
        devices=devices,
        starts=starts,
        shuffle=sum(e.shuffle for e in rows),
        done=sum(e.done for e in rows),
        skip=sum(e.skip for e in rows),
        offline=duration(e for e in rows if e.offline),
        sessions=len(sizes),
        median=statistics.median(sizes),
        longest=max(sizes),
        loop=max(runs, key=lambda x: x[2]),
        pairs=[[names[a], names[b], n] for (a, b), n in pairs.most_common(5) if n > 1],
    )


def summarize(events, catalog, years, firsts, previous):
    public = [e for e in events if not e.private and e.ms]
    music = [e for e in public if e.sid]
    podcasts = [e for e in public if not e.sid]
    hits = [e for e in music if e.play]
    songs = groups(hits, lambda e: e.sid)
    artists = groups(hits, lambda e: e.artist)
    albums = {(e.album, e.artist) for e in hits}
    mapped = [e for e in music if e.sid in catalog]
    mapped_hits = [e for e in mapped if e.play]
    timeline = years or list(range(1, 13))
    ranks = {
        key: rank(music, key, timeline, limit, firsts[key])
        for key, limit in [("songs", 100), ("artists", 50), ("albums", 50)]
    }
    ranks["duration"] = rank(music, "songs", timeline, 50, firsts["songs"], by_time=True)
    ranks["shows"] = rank(podcasts, "shows", timeline, 20, {})
    ranks["outside"] = rank(
        [e for e in music if e.sid not in catalog], "songs", timeline, 50, firsts["songs"]
    )
    first = music[0].day
    days = groups(music, lambda e: e.day)
    parts = groups(music, lambda e: e.end.year if years else e.end.month)
    periods = []
    for j in timeline:
        rec = parts[j]
        valid = [e for e in rec if e.play]
        matched = [catalog[e.sid] for e in valid if e.sid in catalog]
        periods.append(
            dict(
                k=j,
                ms=duration(rec),
                plays=len(valid),
                days=len({e.day for e in rec}),
                tracks=len({e.sid for e in valid}),
                artists=len({e.artist for e in valid}),
                new=sum(
                    (firsts["songs"][s].year if years else firsts["songs"][s].month) == j
                    and firsts["songs"][s] >= first
                    for s in {e.sid for e in valid}
                ),
                artist=peak(valid, lambda e: e.artist)[0],
                song=peak(valid, lambda e: f"{e.title} · {e.artist}")[0],
                genre=peak(matched, lambda t: t.get("g"))[0],
                mapped=len(matched),
            )
        )
    popular = max(songs.values(), key=lambda v: len({e.day for e in v}))
    long_artist, run = max(
        ((a, streak(e.day for e in v)) for a, v in artists.items()), key=lambda x: x[1]["n"]
    )
    gaps = [
        (b.day - a.day, b.title, b.artist, a.day, b.day) for v in songs.values() for a, b in zip(v, v[1:])
    ]
    record = max(gaps, default=(timedelta(), "", "", None, None))
    peak_date, peak_plays = peak(hits, lambda e: e.day)
    most_new = peak([d for d in firsts["songs"].values() if d in days], lambda d: d)
    by_id = {k: track_stats(v) for k, v in groups(mapped, lambda e: e.sid).items()}
    associations = []
    for field, label in [("bpm", "BPM"), ("d", "Duração"), ("lists", "Nº de playlists")]:
        pairs = [
            (catalog[k][field], v["plays"]) for k, v in by_id.items() if v["plays"] and catalog[k].get(field)
        ]
        associations.append(dict(k=label, n=len(pairs), r=corr(pairs)))
    day_pairs = [(len(v), len({e.artist for e in v})) for v in groups(hits, lambda e: e.day).values()]
    associations.append(dict(k="Escutas e artistas por dia", n=len(day_pairs), r=corr(day_pairs)))
    discovery = [v[0] for v in songs.values() if firsts["songs"][v[0].sid] >= first]
    returning = set(songs).intersection(previous)
    return (
        dict(
            start=public[0].day,
            end=public[-1].day,
            total=duration(events),
            music=duration(music),
            podcasts=duration(podcasts),
            episodes=len({e.episode for e in podcasts}),
            video=duration(e for e in public if e.video),
            plays=len(hits),
            starts=len(music),
            tracks=len(songs),
            artists=len(artists),
            albums=len(albums),
            days=len(days),
            streak=streak(days),
            peak=[peak_date, peak_plays],
            newDay=most_new,
            topDay=[popular[0].title, popular[0].artist, len({e.day for e in popular})],
            artistRun=[long_artist, run],
            comeback=[record[0].days, *record[1:]],
            discoveries=len(discovery),
            newArtists=sum(firsts["artists"][a] >= first for a in artists),
            returns=len(returning),
            previous=len(previous),
            once=sum(len(v) == 1 for v in songs.values()),
            topShare=sum(x["plays"] for x in ranks["songs"][:10]),
            novelPlays=sum(len(v) for k, v in songs.items() if firsts["songs"][k] >= first),
            firstTrack=[hits[0].title, hits[0].artist, hits[0].day],
            lastTrack=[hits[-1].title, hits[-1].artist, hits[-1].day],
            mapped=len(mapped_hits),
            mappedMs=duration(mapped),
            mappedTracks=len(set(songs) & catalog.keys()),
            likes=sum(bool(catalog[e.sid].get("lk")) for e in mapped_hits),
            ranks=ranks,
            periods=periods,
            habits=habits(music, hits, catalog),
            correlations=associations,
        ),
        by_id,
        set(songs),
    )


def write_json(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False, default=str, separators=(",", ":"), allow_nan=False)
    )


def generate(path):
    events, audit = read_zip(path)
    source = final()
    app = json.loads((DATA / "acervo.json").read_text())
    catalog = {t["sp"]: t for t in app["tracks"] if not t.get("x")}
    counts = Counter(s.split(":")[-1] for p in source["playlists"] for s in set(p["tracks"]))
    assert set(catalog) == set(counts)
    assert len(app["playlists"]) == len(source["playlists"])
    memberships = {p["uri"].split(":")[-1]: p["tracks"] for p in source["playlists"]}
    for p in app["playlists"]:
        assert ["spotify:track:" + app["tracks"][i]["sp"] for i in p["t"]] == memberships[p["id"]]
    for k, t in catalog.items():
        t["lists"] = counts[k]
    firsts = {k: {} for k in ("songs", "artists", "albums")}
    for e in events:
        if e.private or not e.sid or not e.play:
            continue
        firsts["songs"].setdefault(e.sid, e.day)
        firsts["artists"].setdefault(e.artist, e.day)
        firsts["albums"].setdefault((e.album, e.artist), e.day)
    annual = groups(events, lambda e: e.end.year)
    years = sorted(annual)
    periods = {"all": events, **{str(y): annual[y] for y in years}}
    if 2026 in years:
        periods["wrapped"] = [e for e in annual[2026] if (e.end.month, e.end.day) <= (11, 15)]
    history = dict(audit=audit, years=years, catalog=app["gerado"], size=len(catalog), periods={}, overlap={})
    index = {}
    libraries = {}
    previous = set()
    for key, rows in periods.items():
        summary, tracks, ids = summarize(
            rows,
            catalog,
            years if key == "all" else None,
            firsts,
            previous if key not in ("all", "wrapped") else set(),
        )
        if key.isdigit():
            previous = ids
            people = {e.artist for e in rows if not e.private and e.sid and e.play}
            for year, (other_tracks, artists) in libraries.items():
                history["overlap"][year + "-" + key] = dict(
                    tracks=len(other_tracks & ids), artists=len(people & artists)
                )
            libraries[key] = ids, people
        history["periods"][key] = summary
        index[key] = tracks
        print(
            key,
            round(summary["total"] / MINUTE),
            summary["plays"],
            summary["tracks"],
            summary["mapped"],
            summary["ranks"]["songs"][0]["k"],
            summary["ranks"]["artists"][0]["k"],
        )
        assert sum(t["plays"] for t in tracks.values()) == summary["mapped"]
        assert sum(t["ms"] for t in tracks.values()) == summary["mappedMs"]
        assert sum(t["plays"] for t in summary["periods"]) == summary["plays"]
        assert sum(t["ms"] for t in summary["periods"]) == summary["music"]
        assert sum(map(sum, summary["habits"]["grid"])) == summary["music"]
    for k in [
        "total",
        "music",
        "podcasts",
        "video",
        "plays",
        "mapped",
        "mappedMs",
        "days",
        "discoveries",
        "newArtists",
    ]:
        assert sum(history["periods"][str(y)][k] for y in years) == history["periods"]["all"][k], k
    assert history["periods"]["all"]["discoveries"] == len(firsts["songs"])
    print(audit)
    write_json(DATA / "history.json", history)
    write_json(DATA / "streams.json", index)
    return history


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path)
    generate(parser.parse_args().zip)
