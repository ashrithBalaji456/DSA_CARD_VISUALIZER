import json
import re
import zipfile
from pathlib import Path

ZIP_PATH = Path(
    r"C:\Users\ashri\.gemini\antigravity\brain\043072ad-5074-4c8f-950b-d6a007cb06c1\.user_uploaded\media_1796743832693_a3522c68.zip"
)
ROOT = Path(__file__).resolve().parent.parent
COMPANIES_DIR = ROOT / "public" / "data" / "companies"
COMPANY_INDEX_TS = ROOT / "src" / "data" / "companyIndex.ts"

WIN_MAP = {
    "30_days": "30d",
    "3_months": "3m",
    "6_months": "6m",
    "more_than_6_months": "more6m",
    "all": "all",
}


def norm_diff(d: str) -> str:
    u = str(d or "").strip().upper()
    if u == "EASY":
        return "Easy"
    if u == "HARD":
        return "Hard"
    return "Medium"


def norm_acc(val) -> float:
    try:
        num = float(val)
    except Exception:
        return 0.0
    if num <= 0:
        return 0.0
    pct = num * 100.0 if num <= 1.0 else num
    return round(pct, 1)


def clean_link(link: str, slug: str) -> str:
    if link and link.startswith("http"):
        return link.rstrip("/")
    return f"https://leetcode.com/problems/{slug}"


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "company"


def main():
    if not ZIP_PATH.exists():
        print("Zip not found:", ZIP_PATH)
        return

    z = zipfile.ZipFile(ZIP_PATH)

    # Load existing COMPANY_INDEX
    idx_txt = COMPANY_INDEX_TS.read_text(encoding="utf-8")
    m = re.search(r"export const COMPANY_INDEX[^=]*=\s*(\[[\s\S]*?\]);", idx_txt)
    existing_meta = json.loads(m.group(1))
    meta_by_slug = {c["slug"]: c for c in existing_meta}

    rows_by_company: dict[str, dict[str, dict]] = {}

    def get_company_map(cslug: str) -> dict[str, dict]:
        if cslug not in rows_by_company:
            p = COMPANIES_DIR / f"{cslug}.json"
            if p.exists():
                arr = json.loads(p.read_text(encoding="utf-8"))
                rows_by_company[cslug] = {r["slug"]: r for r in arr}
            else:
                rows_by_company[cslug] = {}
        return rows_by_company[cslug]

    new_companies = 0
    added_problems = 0
    enriched_existing = 0

    # 1. Merge all company JSON files inside LeetMap-Pro-main/public/data/companies/*.json
    company_entries = [
        i
        for i in z.infolist()
        if not i.is_dir() and i.filename.startswith("LeetMap-Pro-main/public/data/companies/") and i.filename.endswith(".json")
    ]

    for info in company_entries:
        try:
            data = json.loads(z.read(info.filename).decode("utf-8"))
        except Exception:
            continue
        if not isinstance(data, dict) or "windows" not in data:
            continue

        cslug = slugify(data.get("slug") or Path(info.filename).stem)
        cname = data.get("name") or Path(info.filename).stem
        cmap = get_company_map(cslug)

        if cslug not in meta_by_slug:
            meta_by_slug[cslug] = {
                "slug": cslug,
                "name": cname,
                "totalAll": 0,
                "counts": {"30d": 0, "3m": 0, "6m": 0, "more6m": 0, "all": 0},
                "easy": 0,
                "medium": 0,
                "hard": 0,
            }
            existing_meta.append(meta_by_slug[cslug])
            new_companies += 1

        for w in data.get("windows", []):
            tf_key = WIN_MAP.get(w.get("key", ""))
            if not tf_key:
                continue
            for p in w.get("problems", []):
                pslug = str(p.get("slug") or "").strip().lower()
                if not pslug:
                    continue
                topics = list(p.get("topics") or [])
                if p.get("isSql") and "Database" not in topics:
                    topics.append("Database")
                freq_val = round(float(p.get("frequency") or 0), 1)
                acc_val = norm_acc(p.get("acceptance"))
                diff = norm_diff(p.get("difficulty"))
                title = str(p.get("title") or pslug).strip()
                link = clean_link(str(p.get("link") or ""), pslug)

                if pslug in cmap:
                    cur = cmap[pslug]
                    changed = False
                    if tf_key not in cur["freq"] and freq_val > 0:
                        cur["freq"][tf_key] = freq_val
                        changed = True
                    if (not cur.get("acceptance")) and acc_val > 0:
                        cur["acceptance"] = acc_val
                        changed = True
                    if topics:
                        cur_topics = cur.get("topics") or []
                        for t in topics:
                            if t not in cur_topics:
                                cur_topics.append(t)
                                changed = True
                        cur["topics"] = cur_topics
                    if changed:
                        enriched_existing += 1
                else:
                    cmap[pslug] = {
                        "slug": pslug,
                        "title": title,
                        "difficulty": diff,
                        "acceptance": acc_val,
                        "link": link,
                        "topics": topics,
                        "freq": {tf_key: freq_val},
                    }
                    added_problems += 1

    # 2. Merge sql-problems.json into tagged companies AND build dedicated "All SQL Problems" sheet
    sql_data = json.loads(z.read("LeetMap-Pro-main/public/data/sql-problems.json").decode("utf-8"))
    sql_sheet_rows = []
    seen_sql = set()
    added_sql_links = 0

    for sp in sql_data.get("problems", []):
        pslug = str(sp.get("slug") or "").strip().lower()
        if not pslug:
            continue
        title = str(sp.get("title") or pslug).strip()
        diff = norm_diff(sp.get("difficulty"))
        acc_val = norm_acc(sp.get("acceptance"))
        link = clean_link(str(sp.get("link") or ""), pslug)
        topics = list(sp.get("topics") or [])
        if "Database" not in topics:
            topics.append("Database")
        max_freq = round(float(sp.get("maxFrequency") or 0), 1)

        if pslug not in seen_sql:
            seen_sql.add(pslug)
            sql_sheet_rows.append(
                {
                    "slug": pslug,
                    "title": title,
                    "difficulty": diff,
                    "acceptance": acc_val,
                    "link": link,
                    "topics": topics,
                    "freq": {"all": max_freq},
                }
            )

        for cinfo in sp.get("companies", []):
            cslug = slugify(cinfo.get("slug") or cinfo.get("name") or "")
            cname = cinfo.get("name") or cslug
            if not cslug:
                continue
            cmap = get_company_map(cslug)
            if cslug not in meta_by_slug:
                meta_by_slug[cslug] = {
                    "slug": cslug,
                    "name": cname,
                    "totalAll": 0,
                    "counts": {"30d": 0, "3m": 0, "6m": 0, "more6m": 0, "all": 0},
                    "easy": 0,
                    "medium": 0,
                    "hard": 0,
                }
                existing_meta.append(meta_by_slug[cslug])
                new_companies += 1
            cfreq = round(float(cinfo.get("frequency") or 0), 1)
            if pslug not in cmap:
                cmap[pslug] = {
                    "slug": pslug,
                    "title": title,
                    "difficulty": diff,
                    "acceptance": acc_val,
                    "link": link,
                    "topics": topics,
                    "freq": {"all": cfreq},
                }
                added_sql_links += 1
            else:
                cur = cmap[pslug]
                if "Database" not in (cur.get("topics") or []):
                    cur.setdefault("topics", []).append("Database")
                if "all" not in cur["freq"] and cfreq > 0:
                    cur["freq"]["all"] = cfreq

    # Save dedicated "all-sql-problems" sheet
    if sql_sheet_rows:
        sql_sheet_rows.sort(key=lambda x: (-x["freq"].get("all", 0), x["title"]))
        rows_by_company["all-sql-problems"] = {r["slug"]: r for r in sql_sheet_rows}
        if "all-sql-problems" not in meta_by_slug:
            meta_by_slug["all-sql-problems"] = {
                "slug": "all-sql-problems",
                "name": "All SQL Problems",
                "totalAll": 0,
                "counts": {"30d": 0, "3m": 0, "6m": 0, "more6m": 0, "all": 0},
                "easy": 0,
                "medium": 0,
                "hard": 0,
            }
            existing_meta.append(meta_by_slug["all-sql-problems"])

    # 3. Flush all touched company JSON files & recompute exact stats across all companies
    unique_slugs = set()
    final_meta = []
    for meta in existing_meta:
        cslug = meta["slug"]
        cmap = rows_by_company.get(cslug)
        if cmap is not None:
            items = list(cmap.values())
            items.sort(
                key=lambda it: (
                    -(
                        it["freq"].get("all")
                        or it["freq"].get("6m")
                        or it["freq"].get("3m")
                        or it["freq"].get("30d")
                        or it["freq"].get("more6m")
                        or 0
                    ),
                    it["title"],
                )
            )
            (COMPANIES_DIR / f"{cslug}.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
        else:
            p = COMPANIES_DIR / f"{cslug}.json"
            items = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []

        if not items:
            continue

        for it in items:
            unique_slugs.add(it["slug"])

        meta["totalAll"] = len(items)
        meta["easy"] = sum(1 for x in items if x["difficulty"] == "Easy")
        meta["medium"] = sum(1 for x in items if x["difficulty"] == "Medium")
        meta["hard"] = sum(1 for x in items if x["difficulty"] == "Hard")
        meta["counts"] = {
            "30d": sum(1 for x in items if "30d" in x["freq"]),
            "3m": sum(1 for x in items if "3m" in x["freq"]),
            "6m": sum(1 for x in items if "6m" in x["freq"]),
            "more6m": sum(1 for x in items if "more6m" in x["freq"]),
            "all": len(items),
        }
        final_meta.append(meta)

    final_meta.sort(key=lambda c: (-c["totalAll"], c["name"].lower()))
    COMPANY_INDEX_TS.write_text(
        f"""// Auto-generated by scripts/import_company_csvs.cjs, import_offer_quest.py & import_leetmap_pro.py — do not edit manually.
export type CompanyTimeframe = 'all' | '30d' | '3m' | '6m' | 'more6m';

export interface CompanyQuestion {{
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  acceptance: number;
  link: string;
  topics: string[];
  freq: Partial<Record<CompanyTimeframe, number>>;
}}

export interface CompanyMeta {{
  slug: string;
  name: string;
  totalAll: number;
  counts: Record<CompanyTimeframe, number>;
  easy: number;
  medium: number;
  hard: number;
}}

export const COMPANY_UNIQUE_PROBLEMS = {len(unique_slugs)};

export const COMPANY_INDEX: CompanyMeta[] = {json.dumps(final_meta, indent=2, ensure_ascii=False)};
""",
        encoding="utf-8",
    )

    print(
        f"Merged LeetMap-Pro: +{new_companies} new companies (total={len(final_meta)}), "
        f"+{added_problems} new coding/SQL company problems, +{added_sql_links} SQL company links, "
        f"enriched {enriched_existing} existing rows, All SQL Sheet={len(sql_sheet_rows)}, "
        f"total unique LeetCode problems={len(unique_slugs)}."
    )


if __name__ == "__main__":
    main()
