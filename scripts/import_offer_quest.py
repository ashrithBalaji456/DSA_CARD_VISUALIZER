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

SKIP_DUP_NAME_RE = re.compile(r"\(\d+\)\.(?:pdf|docx|html|txt|md)$", re.IGNORECASE)
LC_URL_RE = re.compile(r"https?://(?:www\.)?leetcode\.com/problems/([a-z0-9-]+)", re.IGNORECASE)


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "item"


def title_from_lc_slug(slug: str) -> str:
    return " ".join(w.capitalize() for w in slug.split("-") if w)


def clean_str(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").replace("\xa0", " ")).strip()


def extract_docx_text(raw_bytes: bytes) -> str:
    d = docx.Document(io.BytesIO(raw_bytes))
    parts = [p.text.strip() for p in d.paragraphs if p.text and p.text.strip()]
    for tbl in d.tables:
        for row in tbl.rows:
            cells = [c.text.strip() for c in row.cells if c.text and c.text.strip()]
            if cells:
                parts.append(" | ".join(cells))
    return "\n".join(parts)


def extract_pdf_text_fast(raw_bytes: bytes, max_pages: int = 40) -> str:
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


def clean_grokking_html(html_str: str) -> tuple[str, str]:
    soup = bs4.BeautifulSoup(html_str, "html.parser")
    raw_title = soup.title.string.strip() if soup.title and soup.title.string else "System Design Lesson"
    title = re.sub(r"\s*-\s*Grokking the Object Oriented Design Interview.*$", "", raw_title, flags=re.I).strip()
    for tag in soup(["script", "style", "nav", "header", "footer", "svg"]):
        tag.decompose()

    # Try main lesson container first if present
    main_el = soup.find("article") or soup.find("main") or soup.body or soup
    lines = []
    seen_line = set()
    for el in main_el.find_all(["h1", "h2", "h3", "h4", "p", "li", "pre"]):
        txt = el.get_text(" ", strip=True)
        txt = re.sub(r"\s+", " ", txt).strip()
        if not txt or len(txt) < 3:
            continue
        if txt.lower() in {"next", "previous", "back", "completed", "mark as completed", "get started"}:
            continue
        if el.name in {"h1", "h2", "h3"}:
            line = f"\n## {txt}"
        elif el.name == "li":
            line = f"• {txt}"
        elif el.name == "pre":
            line = f"\n{el.get_text()}\n"
        else:
            line = txt
        if line not in seen_line or len(line) > 40:
            lines.append(line)
            seen_line.add(line)

    body = "\n".join(lines).strip()
    if len(body) > 16000:
        body = body[:16000].rstrip() + "\n\n... (trimmed for readability)"
    return title, body


def parse_numbered_qa_from_text(text: str) -> list[tuple[str, str]]:
    """
    Strictly extract only clean Question + Answer/Solution pairs from OA text.
    """
    results: list[tuple[str, str]] = []
    # Match Q1. / Question 1: blocks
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
    for old in VAULT_DIR.glob("*.json"):
        old.unlink()

    z = zipfile.ZipFile(ZIP_PATH)

    # ------------------------------------------------------------------
    # 1. CODING UI: FINAL450 DSA Sheet + Company LeetCode OA Leads
    # ------------------------------------------------------------------
    companies_meta = load_company_index()
    company_by_slug = {c["slug"]: c for c in companies_meta}
    company_rows_cache: dict[str, list[dict]] = {}

    def get_company_rows(cslug: str) -> list[dict]:
        if cslug not in company_rows_cache:
            p = COMPANIES_DIR / f"{cslug}.json"
            company_rows_cache[cslug] = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
        return company_rows_cache[cslug]

    # Build lookup maps from existing company JSONs for title/difficulty/acceptance enrichment
    global_problem_info: dict[str, dict] = {}
    for c in companies_meta[:40]:
        for row in get_company_rows(c["slug"]):
            if row["slug"] not in global_problem_info:
                global_problem_info[row["slug"]] = row

    # 1A. FINAL450 problems.xlsx -> Love Babbar 450 DSA Sheet
    final450_rows = []
    seen_450 = set()
    wb = openpyxl.load_workbook(io.BytesIO(z.read("offer-quest-main/Unsorted/FINAL450 problems.xlsx")), read_only=False)
    ws = wb.active
    for r in range(1, ws.max_row + 1):
        topic_val = clean_str(str(ws.cell(r, 1).value or ""))
        prob_cell = ws.cell(r, 2)
        prob_val = clean_str(str(prob_cell.value or ""))
        if not prob_val or topic_val.lower().startswith("topic") or prob_val.lower().startswith("questions by") or "youtube.com" in prob_val.lower():
            continue
        link = prob_cell.hyperlink.target.strip() if prob_cell.hyperlink and prob_cell.hyperlink.target else ""
        if not link:
            link = f"https://leetcode.com/problemset/?search={prob_val.replace(' ', '%20')}"
        lc_m = LC_URL_RE.search(link)
        p_slug = lc_m.group(1).lower() if lc_m else slugify(prob_val)
        if p_slug in seen_450:
            continue
        seen_450.add(p_slug)
        known = global_problem_info.get(p_slug)
        final450_rows.append(
            {
                "slug": p_slug,
                "title": known["title"] if known else prob_val,
                "difficulty": known["difficulty"] if known else "Medium",
                "acceptance": known["acceptance"] if known else 0,
                "link": link,
                "topics": known["topics"] if known and known.get("topics") else ([topic_val] if topic_val else ["DSA Sheet"]),
                "freq": {"all": 85.0},
            }
        )

    if final450_rows:
        fslug = "final-450-dsa-sheet"
        (COMPANIES_DIR / f"{fslug}.json").write_text(json.dumps(final450_rows, ensure_ascii=False), encoding="utf-8")
        easy = sum(1 for x in final450_rows if x["difficulty"] == "Easy")
        med = sum(1 for x in final450_rows if x["difficulty"] == "Medium")
        hard = sum(1 for x in final450_rows if x["difficulty"] == "Hard")
        meta = {
            "slug": fslug,
            "name": "Final 450 DSA Sheet",
            "totalAll": len(final450_rows),
            "counts": {"30d": 0, "3m": 0, "6m": 0, "more6m": len(final450_rows), "all": len(final450_rows)},
            "easy": easy,
            "medium": med,
            "hard": hard,
        }
        if fslug in company_by_slug:
            company_by_slug[fslug].update(meta)
        else:
            companies_meta.append(meta)
            company_by_slug[fslug] = meta
        print(f"[Coding] Added Final 450 DSA Sheet: {len(final450_rows)} problems")

    # 1B. Extract LeetCode OA leads from .md/.txt/.docx per company & merge deduplicated
    added_company_lc = 0
    new_companies_added = 0
    for info in z.infolist():
        if info.is_dir():
            continue
        parts = info.filename.split("/")
        if len(parts) < 3:
            continue
        company_raw = parts[1]
        if company_raw in {"Additional Resources", "Other Resources", "Unsorted", "problem files"}:
            continue
        ext = Path(info.filename).suffix.lower()
        if ext not in {".md", ".txt", ".docx"} or info.file_size > 2_000_000 or SKIP_DUP_NAME_RE.search(info.filename):
            continue

        try:
            raw = z.read(info.filename)
            text = extract_docx_text(raw) if ext == ".docx" else raw.decode("utf-8", "ignore")
        except Exception:
            continue

        lc_slugs = sorted(set(m.lower() for m in LC_URL_RE.findall(text)))
        if not lc_slugs:
            continue

        cslug = slugify(company_raw)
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
            added_company_lc += 1
            changed = True

        if changed:
            (COMPANIES_DIR / f"{cslug}.json").write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
            easy = sum(1 for x in rows if x["difficulty"] == "Easy")
            med = sum(1 for x in rows if x["difficulty"] == "Medium")
            hard = sum(1 for x in rows if x["difficulty"] == "Hard")
            if cslug in company_by_slug:
                cm = company_by_slug[cslug]
                cm["totalAll"] = len(rows)
                cm["counts"]["all"] = len(rows)
                cm["easy"], cm["medium"], cm["hard"] = easy, med, hard
            else:
                cm = {
                    "slug": cslug,
                    "name": company_raw,
                    "totalAll": len(rows),
                    "counts": {"30d": len(rows), "3m": 0, "6m": 0, "more6m": 0, "all": len(rows)},
                    "easy": easy,
                    "medium": med,
                    "hard": hard,
                }
                companies_meta.append(cm)
                company_by_slug[cslug] = cm
                new_companies_added += 1

    save_company_index(companies_meta)
    print(f"[Coding] Merged {added_company_lc} new LeetCode OA links (+{new_companies_added} new companies)")

    # ------------------------------------------------------------------
    # 2. APTITUDE Q&As + NEW STUDY VAULT (System Design OOD + OA Guides)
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
    vault_seen_title = set()
    added_apt_qas = 0

    for info in z.infolist():
        if info.is_dir():
            continue
        fname = info.filename
        if SKIP_DUP_NAME_RE.search(fname):
            continue
        ext = Path(fname).suffix.lower()
        parts = fname.split("/")
        if len(parts) < 3:
            continue
        folder = parts[1]

        # 2A. Grokking OOD / System Design HTMLs -> New Study Vault ("ood-system-design")
        if ext == ".html" and "Grokking" in fname:
            try:
                html_str = z.read(fname).decode("utf-8", "ignore")
                title, body = clean_grokking_html(html_str)
            except Exception:
                continue
            if len(body) < 300:
                continue
            vslug = f"ood-{slugify(title)}"
            if vslug in vault_seen_title:
                continue
            vault_seen_title.add(vslug)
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

        # 2B. Clean text .docx / .md / small text-PDFs -> Check for numbered Q&As first, else add as OA/Interview Guide in Study Vault
        if folder in {"problem files", "Unsorted"}:
            continue
        if ext not in {".docx", ".pdf", ".md"}:
            continue
        if ext == ".pdf" and info.file_size > 4_000_000:
            continue
        if ext == ".docx" and info.file_size > 3_000_000:
            continue

        try:
            raw = z.read(fname)
            if ext == ".docx":
                text = extract_docx_text(raw)
            elif ext == ".pdf":
                text = extract_pdf_text_fast(raw, max_pages=30)
            else:
                text = raw.decode("utf-8", "ignore").strip()
        except Exception:
            continue

        if len(text.strip()) < 180:
            continue

        cslug = slugify(folder)
        # Try extracting strict Q&As for Aptitude Q&A bank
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

        # Store non-Q&A or rich OA / Interview experience guides into Study Vault
        doc_title = Path(fname).stem.replace("_", " ").strip()
        if doc_title.lower() in {"readme", "community-links", "community-problem-links", "index", "contributing", "notice", "roadmap"}:
            if doc_title.lower() == "readme" and folder not in {"Additional Resources", "Other Resources"}:
                doc_title = f"{folder} Prep Guide"
            elif doc_title.lower() != "readme":
                doc_title = f"{folder} — {doc_title}"
            else:
                doc_title = f"{folder} Overview"
        else:
            doc_title = f"{folder} — {doc_title}"

        vslug = f"oa-{slugify(doc_title)}"
        if vslug in vault_seen_title:
            continue
        vault_seen_title.add(vslug)
        trimmed = text.strip()[:15000]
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

    # Save updated aptitudeIndex.ts if Q&As added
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

    # Save aptitudeVaultIndex.ts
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

    print(f"[Aptitude Q&As] Added {added_apt_qas} new deduplicated Q&As (total={total_apt} across {len(apt_meta_list)} companies)")
    print(f"[Study Vault] Added {len(vault_items_meta)} guides/lessons (OOD={sum(1 for v in vault_items_meta if v['category']=='ood')}, OA={sum(1 for v in vault_items_meta if v['category']=='oa-guides')}, Resources={sum(1 for v in vault_items_meta if v['category']=='resources')})")


if __name__ == "__main__":
    main()
