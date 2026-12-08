import hashlib
import io
import json
import re
import zipfile
from pathlib import Path
import bs4
import docx
import openpyxl
from pypdf import PdfReader

ZIP_PATH = Path(r"C:\Users\ashri\Downloads\offer-quest-main.zip")
ROOT = Path(__file__).resolve().parent.parent

COMPANIES_DIR = ROOT / "public" / "data" / "companies"
COMPANY_INDEX_TS = ROOT / "src" / "data" / "companyIndex.ts"

APTITUDE_DIR = ROOT / "public" / "data" / "aptitude"
APTITUDE_INDEX_TS = ROOT / "src" / "data" / "aptitudeIndex.ts"

VAULT_DIR = ROOT / "public" / "data" / "aptitude-vault"
VAULT_INDEX_TS = ROOT / "src" / "data" / "aptitudeVaultIndex.ts"

OA_CODE_DIR = ROOT / "public" / "data" / "oa-code"
OA_CODE_INDEX_TS = ROOT / "src" / "data" / "oaCodeIndex.ts"

LC_URL_RE = re.compile(r"https?://(?:www\.)?leetcode\.com/problems/([a-z0-9-]+)", re.IGNORECASE)
CODE_INDICATORS_RE = re.compile(
    r"#include\s*<|using\s+namespace\s+std|public\s+class\s+|def\s+[a-zA-Z_]\w*\s*\(|import\s+java\.|int\s+main\s*\(",
    re.MULTILINE,
)


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "item"


def content_hash(text: str) -> str:
    norm = re.sub(r"\s+", "", text.lower())
    return hashlib.sha1(norm.encode("utf-8", "ignore")).hexdigest()


def title_from_lc_slug(slug: str) -> str:
    return " ".join(w.capitalize() for w in slug.split("-") if w)


def clean_str(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").replace("\xa0", " ")).strip()


def clean_problem_title(raw_stem: str) -> str:
    s = raw_stem
    s = re.sub(r"\(\d+\)$", "", s).strip()
    s = re.sub(r"^Q\d+[_\-\s]*", "", s, flags=re.I)
    s = s.replace("_", " ").replace("-", " ")
    # Split camelCase nicely
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s[:1].upper() + s[1:] if s else "OA Problem"


def extract_docx_text(raw_bytes: bytes) -> str:
    d = docx.Document(io.BytesIO(raw_bytes))
    parts = [p.text.strip() for p in d.paragraphs if p.text and p.text.strip()]
    for tbl in d.tables:
        for row in tbl.rows:
            cells = [c.text.strip() for c in row.cells if c.text and c.text.strip()]
            if cells:
                parts.append(" | ".join(cells))
    return "\n".join(parts)


def extract_pdf_text_fast(raw_bytes: bytes, max_pages: int = 35) -> str:
    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
    except Exception:
        return ""
    if len(reader.pages) == 0:
        return ""
    out = []
    for p in reader.pages[:max_pages]:
        try:
            t = p.extract_text() or ""
            if t.strip():
                out.append(t.strip())
        except Exception:
            continue
    return "\n".join(out)


def clean_grokking_html(html_str: str, fallback_stem: str) -> tuple[str, str]:
    soup = bs4.BeautifulSoup(html_str, "html.parser")
    # Build clean title from filename prefix + title so 1.1 / 1.2 / Class Diagram pages don't collide
    clean_file_title = re.sub(r"^\d+(?:\.\d+)?", "", fallback_stem)
    clean_file_title = re.sub(r"\s*-\s*Grokking the Object Oriented Design Interview.*$", "", clean_file_title, flags=re.I).strip()
    raw_title = soup.title.string.strip() if soup.title and soup.title.string else clean_file_title
    raw_title = re.sub(r"\s*-\s*Grokking the Object Oriented Design Interview.*$", "", raw_title, flags=re.I).strip()
    title = clean_file_title if len(clean_file_title) > 5 else raw_title

    for tag in soup(["script", "style", "nav", "header", "footer", "svg"]):
        tag.decompose()

    main_el = soup.find("article") or soup.find("main") or soup.body or soup
    lines = []
    seen_line = set()
    for el in main_el.find_all(["h1", "h2", "h3", "h4", "p", "li", "pre"]):
        txt = el.get_text(" ", strip=True)
        txt = re.sub(r"\s+", " ", txt).strip()
        if not txt or len(txt) < 3:
            continue
        if txt.lower() in {"next", "previous", "back", "completed", "mark as completed", "get started", "back to course"}:
            continue
        if el.name in {"h1", "h2", "h3", "h4"}:
            line = f"\n## {txt}"
        elif el.name == "li":
            line = f"• {txt}"
        elif el.name == "pre":
            line = f"\n```code\n{el.get_text().strip()}\n```\n"
        else:
            line = txt
        if line not in seen_line or len(line) > 50:
            lines.append(line)
            seen_line.add(line)

    body = "\n".join(lines).strip()
    if len(body) > 18000:
        body = body[:18000].rstrip() + "\n\n... (trimmed for readability)"
    return title, body


def parse_numbered_qa_from_text(text: str) -> list[tuple[str, str]]:
    results: list[tuple[str, str]] = []
    matches = list(re.finditer(r"(?m)^(?:Q\.?\s*|Question\s+)(\d+)\s*[.):\-]\s*", text))
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        block = text[start:end].strip()
        if len(block) < 30 or len(block) > 2500:
            continue
        ans_m = re.search(r"(?:\n|\s)(?:Answer|Ans|Solution(?:\s*\d+)?|Sol|Explanation)\s*:\s*", block, re.I)
        if not ans_m:
            continue
        q_part = block[: ans_m.start()].strip()
        a_part = block[ans_m.end() :].strip()
        q_part = re.sub(r"^(?:Q\.?\s*)?\d+\s*[.):\-]\s*", "", q_part).strip()
        q_part = re.sub(r"\s*[-–—]\s*Answer\b", "", q_part, flags=re.I)
        q_part = re.sub(r"\s+", " ", q_part).strip()
        q_part = re.sub(r"\s+(\(?[a-dA-D][).]\s+)", r"\n\1", q_part)
        a_part = re.sub(r"\s+", " ", a_part).strip()
        if len(q_part) < 25 or len(a_part) < 1:
            continue
        if len(a_part) > 1500:
            a_part = a_part[:1500].rstrip() + "..."
        results.append((q_part, a_part))
    return results


def load_company_index() -> list[dict]:
    txt = COMPANY_INDEX_TS.read_text(encoding="utf-8")
    m = re.search(r"export const COMPANY_INDEX[^=]*=\s*(\[[\s\S]*?\]);", txt)
    return json.loads(m.group(1))


def save_company_index(companies: list[dict]):
    unique_slugs = set()
    for c in companies:
        p = COMPANIES_DIR / f"{c['slug']}.json"
        if p.exists():
            for row in json.loads(p.read_text(encoding="utf-8")):
                unique_slugs.add(row["slug"])
    companies.sort(key=lambda c: (-c["totalAll"], c["name"].lower()))
    ts = f"""// Auto-generated by scripts/import_company_csvs.cjs & import_offer_quest.py — do not edit manually.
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

export const COMPANY_INDEX: CompanyMeta[] = {json.dumps(companies, indent=2, ensure_ascii=False)};
"""
    COMPANY_INDEX_TS.write_text(ts, encoding="utf-8")


def main():
    if not ZIP_PATH.exists():
        print("Zip not found:", ZIP_PATH)
        return

    VAULT_DIR.mkdir(parents=True, exist_ok=True)
    OA_CODE_DIR.mkdir(parents=True, exist_ok=True)
    for old in VAULT_DIR.glob("*.json"):
        old.unlink()
    for old in OA_CODE_DIR.glob("*.json"):
        old.unlink()

    z = zipfile.ZipFile(ZIP_PATH)

    # ------------------------------------------------------------------
    # 1. CODING UI: Company LeetCode Leads + OA Code Bank (.cpp/.py/.java/.txt)
    # ------------------------------------------------------------------
    companies_meta = load_company_index()
    company_by_slug = {c["slug"]: c for c in companies_meta}
    company_rows_cache: dict[str, list[dict]] = {}

    def get_company_rows(cslug: str) -> list[dict]:
        if cslug not in company_rows_cache:
            p = COMPANIES_DIR / f"{cslug}.json"
            company_rows_cache[cslug] = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
        return company_rows_cache[cslug]

    global_problem_info: dict[str, dict] = {}
    for c in companies_meta[:40]:
        for row in get_company_rows(c["slug"]):
            if row["slug"] not in global_problem_info:
                global_problem_info[row["slug"]] = row

    oa_code_by_company: dict[str, dict] = {}
    seen_code_hashes: set[str] = set()
    added_code_count = 0
    added_lc_links = 0
    new_companies_added = 0

    for info in z.infolist():
        if info.is_dir():
            continue
        fname = info.filename
        parts = fname.split("/")
        if len(parts) < 3:
            continue
        folder = parts[1]
        if folder in {"problem files", "Unsorted", "Additional Resources"}:
            continue
        ext = Path(fname).suffix.lower()

        # 1A. Collect coding solution files (.cpp/.py/.java/.c/.c++ or code .txt)
        if ext in {".cpp", ".py", ".java", ".c", ".c++", ".cpp4", ".txt"} and info.file_size > 40 and info.file_size < 500_000:
            try:
                raw_txt = z.read(fname).decode("utf-8", "ignore").strip()
            except Exception:
                continue
            if len(raw_txt) < 40:
                continue

            is_code_file = ext in {".cpp", ".py", ".java", ".c", ".c++", ".cpp4"} or bool(CODE_INDICATORS_RE.search(raw_txt))
            if is_code_file:
                ch = content_hash(raw_txt)
                if ch not in seen_code_hashes:
                    seen_code_hashes.add(ch)
                    cslug = slugify(folder)
                    stem = Path(fname).stem
                    title = clean_problem_title(stem)
                    lang = (
                        "Python"
                        if ext == ".py"
                        else "Java"
                        if ext == ".java"
                        else "C"
                        if ext == ".c"
                        else "C++"
                    )
                    if cslug not in oa_code_by_company:
                        oa_code_by_company[cslug] = {"slug": cslug, "name": folder, "items": []}
                    sub_ctx = parts[2] if len(parts) >= 4 else "OA"
                    # Deduplicate same problem title within company
                    existing_titles = {it["title"].lower() for it in oa_code_by_company[cslug]["items"]}
                    if title.lower() not in existing_titles:
                        oa_code_by_company[cslug]["items"].append(
                            {
                                "id": f"{cslug}-{slugify(title)}-{len(oa_code_by_company[cslug]['items'])+1}",
                                "title": title,
                                "language": lang,
                                "source": sub_ctx,
                                "code": raw_txt[:14000],
                            }
                        )
                        added_code_count += 1
                continue

        # 1B. Scan LeetCode URLs in .md/.txt
        if ext in {".md", ".txt"} and info.file_size < 2_000_000:
            try:
                text = z.read(fname).decode("utf-8", "ignore")
            except Exception:
                continue
            lc_slugs = sorted(set(m.lower() for m in LC_URL_RE.findall(text)))
            if lc_slugs and folder not in {"Other Resources"}:
                cslug = slugify(folder)
                rows = get_company_rows(cslug)
                existing_slugs = {r["slug"] for r in rows}
                changed = False
                for lslug in lc_slugs:
                    if lslug in existing_slugs:
                        continue
                    existing_slugs.add(lslug)
                    known = global_problem_info.get(lslug)
                    rows.append(
                        {
                            "slug": lslug,
                            "title": known["title"] if known else title_from_lc_slug(lslug),
                            "difficulty": known["difficulty"] if known else "Medium",
                            "acceptance": known["acceptance"] if known else 0,
                            "link": f"https://leetcode.com/problems/{lslug}/",
                            "topics": known["topics"] if known and known.get("topics") else ["OA Coding"],
                            "freq": {"30d": 75.0, "all": 75.0},
                        }
                    )
                    added_lc_links += 1
                    changed = True
                if changed:
                    (COMPANIES_DIR / f"{cslug}.json").write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
                    if cslug not in company_by_slug:
                        cm = {
                            "slug": cslug,
                            "name": folder,
                            "totalAll": len(rows),
                            "counts": {"30d": len(rows), "3m": 0, "6m": 0, "more6m": 0, "all": len(rows)},
                            "easy": sum(1 for x in rows if x["difficulty"] == "Easy"),
                            "medium": sum(1 for x in rows if x["difficulty"] == "Medium"),
                            "hard": sum(1 for x in rows if x["difficulty"] == "Hard"),
                        }
                        companies_meta.append(cm)
                        company_by_slug[cslug] = cm
                        new_companies_added += 1

    # Write per-company OA code JSON + oaCodeIndex.ts
    oa_code_index = []
    for cslug, data in sorted(oa_code_by_company.items(), key=lambda kv: (-len(kv[1]["items"]), kv[1]["name"].lower())):
        items = sorted(data["items"], key=lambda it: it["title"].lower())
        (OA_CODE_DIR / f"{cslug}.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
        oa_code_index.append({"slug": cslug, "name": data["name"], "count": len(items)})

    OA_CODE_INDEX_TS.write_text(
        f"""// Auto-generated by scripts/import_offer_quest.py — do not edit manually.
export interface OaCodeProblem {{
  id: string;
  title: string;
  language: string;
  source: string;
  code: string;
}}

export interface OaCodeCompanyMeta {{
  slug: string;
  name: string;
  count: number;
}}

export const OA_CODE_TOTAL = {added_code_count};

export const OA_CODE_INDEX: OaCodeCompanyMeta[] = {json.dumps(oa_code_index, indent=2, ensure_ascii=False)};
""",
        encoding="utf-8",
    )
    save_company_index(companies_meta)
    print(f"[Coding OA Code Bank] {added_code_count} unique solutions across {len(oa_code_index)} companies (+{added_lc_links} LC links, +{new_companies_added} new companies)")

    # ------------------------------------------------------------------
    # 2. APTITUDE Q&As + COMPLETE STUDY VAULT (ALL 47 OOD + ALL NON-DUP DOCS/PDFs)
    # ------------------------------------------------------------------
    apt_idx_txt = APTITUDE_INDEX_TS.read_text(encoding="utf-8")
    apt_meta_list = json.loads(re.search(r"export const APTITUDE_COMPANY_INDEX[^=]*=\s*(\[[\s\S]*?\]);", apt_idx_txt).group(1))
    apt_by_slug = {c["slug"]: c for c in apt_meta_list}

    apt_cache: dict[str, list[dict]] = {}
    apt_seen_fp: dict[str, set[str]] = {}

    def get_apt_items(cslug: str) -> tuple[list[dict], set[str]]:
        if cslug not in apt_cache:
            p = APTITUDE_DIR / f"{cslug}.json"
            items = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
            apt_cache[cslug] = items
            apt_seen_fp[cslug] = {re.sub(r"[^a-z0-9]", "", it["question"].lower())[:80] for it in items}
        return apt_cache[cslug], apt_seen_fp[cslug]

    vault_items_meta = []
    seen_vault_hashes: set[str] = set()
    seen_vault_slugs: set[str] = set()
    added_apt_qas = 0

    for info in z.infolist():
        if info.is_dir():
            continue
        fname = info.filename
        ext = Path(fname).suffix.lower()
        parts = fname.split("/")
        if len(parts) < 3:
            continue
        folder = parts[1]

        # 2A. ALL 47 Grokking OOD HTMLs (use filename stem so 1.1 / 1.2 / Code pages are all kept!)
        if ext == ".html" and "Grokking" in fname:
            try:
                html_str = z.read(fname).decode("utf-8", "ignore")
                title, body = clean_grokking_html(html_str, Path(fname).stem)
            except Exception:
                continue
            if len(body) < 200:
                continue
            h = content_hash(body)
            if h in seen_vault_hashes:
                continue
            seen_vault_hashes.add(h)
            base_slug = f"ood-{slugify(Path(fname).stem)}"
            vslug = base_slug
            idx_s = 2
            while vslug in seen_vault_slugs:
                vslug = f"{base_slug}-{idx_s}"
                idx_s += 1
            seen_vault_slugs.add(vslug)
            (VAULT_DIR / f"{vslug}.json").write_text(
                json.dumps({"slug": vslug, "title": title, "category": "ood", "company": "System Design & OOD", "content": body}, ensure_ascii=False),
                encoding="utf-8",
            )
            vault_items_meta.append(
                {
                    "slug": vslug,
                    "title": title,
                    "category": "ood",
                    "company": "System Design & OOD",
                    "charCount": len(body),
                }
            )
            continue

        # 2B. ALL text-extractable PDFs (no 4MB limit!), DOCX, MD, and non-code TXT guides
        if folder in {"problem files", "Unsorted"}:
            continue
        if ext not in {".docx", ".pdf", ".md", ".txt"}:
            continue

        try:
            raw = z.read(fname)
            if ext == ".docx":
                text = extract_docx_text(raw)
            elif ext == ".pdf":
                text = extract_pdf_text_fast(raw, max_pages=35)
            else:
                text = raw.decode("utf-8", "ignore").strip()
                if ext == ".txt" and CODE_INDICATORS_RE.search(text):
                    continue
        except Exception:
            continue

        if len(text.strip()) < 150:
            continue

        # Deduplicate exact/near-identical content by hash across entire zip
        h = content_hash(text[:6000])
        if h in seen_vault_hashes:
            continue
        seen_vault_hashes.add(h)

        cslug = slugify(folder)
        qas = parse_numbered_qa_from_text(text)
        if qas:
            items, fp_set = get_apt_items(cslug)
            next_num = sum(1 for x in items if x["section"] == "placement") + 1
            added_here = 0
            for q_txt, a_txt in qas:
                fp = re.sub(r"[^a-z0-9]", "", q_txt.lower())[:80]
                if len(fp) < 15 or fp in fp_set:
                    continue
                fp_set.add(fp)
                items.append(
                    {
                        "id": f"{cslug}-placement-{next_num}",
                        "number": next_num,
                        "section": "placement",
                        "question": q_txt,
                        "answer": a_txt,
                    }
                )
                next_num += 1
                added_here += 1
                added_apt_qas += 1
            if added_here > 0:
                (APTITUDE_DIR / f"{cslug}.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
                if cslug in apt_by_slug:
                    apt_by_slug[cslug]["placementCount"] = sum(1 for x in items if x["section"] == "placement")
                    apt_by_slug[cslug]["totalCount"] = len(items)
                else:
                    cm = {
                        "slug": cslug,
                        "name": folder,
                        "placementCount": len(items),
                        "technicalCount": 0,
                        "totalCount": len(items),
                    }
                    apt_meta_list.append(cm)
                    apt_by_slug[cslug] = cm

        doc_stem = re.sub(r"\(\d+\)$", "", Path(fname).stem.replace("_", " ")).strip()
        if doc_stem.lower() in {"readme", "community-links", "community-problem-links", "index", "contributing", "notice", "roadmap"}:
            doc_title = f"{folder} Overview" if doc_stem.lower() == "readme" else f"{folder} — {doc_stem}"
        else:
            doc_title = doc_stem if doc_stem.lower().startswith(folder.lower()) else f"{folder} — {doc_stem}"

        base_vslug = f"oa-{slugify(doc_title)}"
        vslug = base_vslug
        idx_s = 2
        while vslug in seen_vault_slugs:
            vslug = f"{base_vslug}-{idx_s}"
            idx_s += 1
        seen_vault_slugs.add(vslug)

        trimmed = text.strip()[:18000]
        cat_key = "resources" if folder in {"Additional Resources", "Other Resources"} else "oa-guides"
        (VAULT_DIR / f"{vslug}.json").write_text(
            json.dumps({"slug": vslug, "title": doc_title, "category": cat_key, "company": folder, "content": trimmed}, ensure_ascii=False),
            encoding="utf-8",
        )
        vault_items_meta.append(
            {
                "slug": vslug,
                "title": doc_title,
                "category": cat_key,
                "company": folder,
                "charCount": len(trimmed),
            }
        )

    apt_meta_list.sort(key=lambda c: (-c["totalCount"], c["name"].lower()))
    total_apt = sum(c["totalCount"] for c in apt_meta_list)
    APTITUDE_INDEX_TS.write_text(
        f"""// Auto-generated by scripts/import_aptitude_pdfs.py & import_offer_quest.py — do not edit manually.
export type AptitudeSection = 'placement' | 'technical';

export interface AptitudeQuestion {{
  id: string;
  number: number;
  section: AptitudeSection;
  question: string;
  answer: string;
}}

export interface AptitudeCompanyMeta {{
  slug: string;
  name: string;
  placementCount: number;
  technicalCount: number;
  totalCount: number;
}}

export const APTITUDE_TOTAL_QUESTIONS = {total_apt};

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = {json.dumps(apt_meta_list, indent=2, ensure_ascii=False)};
""",
        encoding="utf-8",
    )

    vault_items_meta.sort(key=lambda v: (v["category"], v["title"].lower()))
    VAULT_INDEX_TS.write_text(
        f"""// Auto-generated by scripts/import_offer_quest.py — do not edit manually.
export type VaultCategory = 'ood' | 'oa-guides' | 'resources';

export interface AptitudeVaultMeta {{
  slug: string;
  title: string;
  category: VaultCategory;
  company: string;
  charCount: number;
}}

export interface AptitudeVaultDoc extends AptitudeVaultMeta {{
  content: string;
}}

export const APTITUDE_VAULT_INDEX: AptitudeVaultMeta[] = {json.dumps(vault_items_meta, indent=2, ensure_ascii=False)};
""",
        encoding="utf-8",
    )

    print(f"[Aptitude Q&As] +{added_apt_qas} Q&As (total={total_apt})")
    print(
        f"[Study Vault] {len(vault_items_meta)} deduplicated guides "
        f"(OOD={sum(1 for v in vault_items_meta if v['category']=='ood')}, "
        f"OA={sum(1 for v in vault_items_meta if v['category']=='oa-guides')}, "
        f"Resources={sum(1 for v in vault_items_meta if v['category']=='resources')})"
    )


if __name__ == "__main__":
    main()
