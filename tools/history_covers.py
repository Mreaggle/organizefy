"""Cache opcional de capas das primeiras posições sem imagem no catálogo."""

import json
from concurrent.futures import ThreadPoolExecutor
from build import CACHE, DATA, download, to_webp, save_meta
from fetch_spotify import fetch


def load(sid):
    if fetch("track", sid) not in ("ok", "cached"):
        return None
    entity = json.loads((CACHE / "spotify" / f"{sid}.json").read_text())
    sources = (entity.get("visualIdentity") or {}).get("image") or []
    if sources and entity.get("id") == sid:
        return download(min(sources, key=lambda i: abs(i["maxWidth"] - 300))["url"])


def main():
    known = {t.get("sp") for t in json.loads((DATA / "acervo.json").read_text())["tracks"] if not t.get("x")}
    summaries = json.loads((DATA / "history.json").read_text())["periods"]
    ids = sorted(
        {
            r["id"]
            for s in summaries.values()
            for k in ("songs", "artists", "albums", "outside", "duration")
            for r in s["ranks"][k][:10]
        }
        - known
    )
    covers = {}
    with ThreadPoolExecutor(4) as pool:
        for sid, raw in zip(ids, pool.map(load, ids)):
            if raw:
                covers[sid] = to_webp(raw, "top-" + sid)[0]
    save_meta()
    (DATA / "covers.json").write_text(json.dumps(covers))
    print("Capas extras", len(covers), "de", len(ids))


if __name__ == "__main__":
    main()
