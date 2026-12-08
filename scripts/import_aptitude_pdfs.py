import json
import re
import sys
from pathlib import Path
from pypdf import PdfReader

DEFAULT_SRC = r"C:\Users\ashri\Downloads\placement-qa-main\placement-qa-main\Study_material\test\companies"
ROOT = Path(__file__).resolve().parent.parent
OUT_PUBLIC = ROOT / "public" / "data" / "aptitude"
OUT_INDEX_TS = ROOT / "src" / "data" / "aptitudeIndex.ts"

HEADER_FOOTER_RE = re.compile(
    r"^(?:Placement|Technical)\s+(?:Questions|Answers)\s+\w+\s+\d{4}$|^Page\s+\d+$",
    re.IGNORECASE,
)

NOISE_QUESTION_RE = re.compile(
    r"\[gallery\b|we were not able to obtain options|fresherworld\.com|all the best guys|thank you for reading|www\.iascgl\.com|Shortcut\s*#\s*\d+",
    re.IGNORECASE,
)


def clean_text(text: str) -> str:
    if not text:
        return ""
    replacements = {
        "\u00e2\u20ac\u2122": "'",
        "\u00e2\u20ac\u02dc": "'",
        "\u00e2\u20ac\u0153": '"',
        "\u00e2\u20ac\u009d": '"',
        "\u00e2\u20ac\u201c": "–",
        "\u00e2\u20ac\u201d": "—",
        "\u00e2\u02c6\u2019": "-",
        "\u00c3\u2014": "×",
        "\u00e2\u20ac\u00a6": "...",
        "\xa0": " ",
        "\x7f": "",
    }
    for k, v in replacements.items():
        text = text.replace(k, v)

    lines = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if HEADER_FOOTER_RE.match(line):
            continue
        lines.append(line)
    return "\n".join(lines).strip()


def extract_pdf_text(pdf_path: Path) -> str:
    reader = PdfReader(str(pdf_path))
    chunks = []
    for page in reader.pages:
        t = page.extract_text() or ""
        if t.strip():
            chunks.append(clean_text(t))
    return "\n".join(chunks)


def parse_questions(text: str) -> dict[int, str]:
    pattern = re.compile(r"(?m)^Q(\d+)\.\s*")
    matches = list(pattern.finditer(text))
    result: dict[int, str] = {}
    for i, m in enumerate(matches):
        num = int(m.group(1))
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[start:end].strip()
        body = re.sub(rf"^{num}\.\s*", "", body)
        if body and num not in result:
            result[num] = body
    return result


def parse_answers(text: str) -> dict[int, str]:
    pattern = re.compile(r"(?m)^Question\s+(\d+)\s*:\s*")
    matches = list(pattern.finditer(text))
    result: dict[int, str] = {}
    for i, m in enumerate(matches):
        num = int(m.group(1))
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[start:end].strip()
        body = re.sub(r"^Answer\s*:\s*", "", body, flags=re.IGNORECASE).strip()
        if body and num not in result:
            result[num] = body
    return result


def split_inline_solution(q_text: str) -> tuple[str, str]:
    """
    If the PDF question block already contains an inline Solution / Answer / Explanation,
    separate it cleanly so the answer never spoils the question card.
    """
    m = re.search(
        r"(?:\n|\s)(?:Solution(?:\s*\d+)?|Answer|Ans|Explanation)\s*:\s*",
        q_text,
        flags=re.IGNORECASE,
    )
    if m:
        q_part = q_text[: m.start()].strip()
        a_part = q_text[m.start() :].strip()
        return q_part, a_part
    return q_text.strip(), ""


def format_qa_display(text: str, is_answer: bool = False) -> str:
    if not text:
        return ""
    # Fix PDF word-clip artifacts like "ution 1:" or "wer:"
    if is_answer:
        text = re.sub(r"^ution\b", "Solution", text, flags=re.IGNORECASE)
        text = re.sub(r"^wer\s*:\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"^Answer\s*:\s*", "", text, flags=re.IGNORECASE)

    # Collapse single-line PDF wraps into clean spaces, while keeping intentional breaks
    text = re.sub(r"\s+", " ", text).strip()

    # Format MCQ options cleanly on new lines: (a) / a) / a. / (A) / A.
    text = re.sub(r"\s+(\(?[a-dA-D][).]\s+)", r"\n\1", text)

    # Format Solution / Explanation markers on new lines
    text = re.sub(
        r"\s+((?:Solution(?:\s*\d+)?|Explanation|Therefore|Hence|Note)\s*:)",
        r"\n\n\1",
        text,
    )
    return text.strip()


def is_valid_qa(q_text: str, a_text: str) -> bool:
    if not a_text or len(a_text.strip()) < 1:
        return False
    q_stripped = q_text.strip()
    if len(q_stripped) < 25 or len(q_stripped) > 1500:
        return False
    if NOISE_QUESTION_RE.search(q_stripped) or NOISE_QUESTION_RE.search(a_text):
        return False
    if len(q_stripped) < 45 and re.match(r"^[1-4a-dA-D][.)]\s*", q_stripped):
        return False
    return True


def slugify(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "company"


def format_company_name(raw: str) -> str:
    if raw.lower() == "accenture":
        return "Accenture"
    if raw.lower() == "delloite":
        return "Deloitte"
    return raw


def run():
    src_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(DEFAULT_SRC)
    if not src_dir.exists():
        print("Source directory not found:", src_dir)
        sys.exit(1)

    OUT_PUBLIC.mkdir(parents=True, exist_ok=True)
    for old in OUT_PUBLIC.glob("*.json"):
        old.unlink()

    company_dirs = sorted(
        [d for d in src_dir.iterdir() if d.is_dir()],
        key=lambda d: d.name.lower(),
    )

    used_slugs = set()
    index = []
    total_questions = 0

    for cdir in company_dirs:
        name = format_company_name(cdir.name)
        base_slug = slugify(name)
        slug = base_slug
        idx_suffix = 2
        while slug in used_slugs:
            slug = f"{base_slug}-{idx_suffix}"
            idx_suffix += 1
        used_slugs.add(slug)

        items = []
        counts = {"placement": 0, "technical": 0}

        for section_key, q_file, a_file in [
            ("placement", "placement_questions.pdf", "placement_answers.pdf"),
            ("technical", "technical_questions.pdf", "technical_answers.pdf"),
        ]:
            q_path = cdir / "questions" / q_file
            a_path = cdir / "answers" / a_file
            if not q_path.exists() or not a_path.exists():
                continue

            q_map = parse_questions(extract_pdf_text(q_path))
            a_map = parse_answers(extract_pdf_text(a_path))

            seq = 1
            for num in sorted(q_map.keys()):
                raw_q = q_map[num]
                raw_a = a_map.get(num, "").strip()

                q_clean, inline_sol = split_inline_solution(raw_q)
                final_q = format_qa_display(q_clean, is_answer=False)
                # Prefer matched answer file, unless it's clipped and inline_sol is cleaner
                raw_final_a = raw_a if raw_a and not raw_a.lower().startswith("ution") else (inline_sol or raw_a)
                final_a = format_qa_display(raw_final_a, is_answer=True)

                if not is_valid_qa(final_q, final_a):
                    continue

                if len(final_a) > 1800:
                    final_a = final_a[:1800].rstrip() + "..."

                items.append(
                    {
                        "id": f"{slug}-{section_key}-{seq}",
                        "number": seq,
                        "section": section_key,
                        "question": final_q,
                        "answer": final_a,
                    }
                )
                counts[section_key] += 1
                seq += 1

        if not items:
            continue

        total_questions += len(items)
        with open(OUT_PUBLIC / f"{slug}.json", "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False)

        index.append(
            {
                "slug": slug,
                "name": name,
                "placementCount": counts["placement"],
                "technicalCount": counts["technical"],
                "totalCount": len(items),
            }
        )

    index.sort(key=lambda c: (-c["totalCount"], c["name"].lower()))

    ts_content = f"""// Auto-generated by scripts/import_aptitude_pdfs.py — do not edit manually.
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

export const APTITUDE_TOTAL_QUESTIONS = {total_questions};

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = {json.dumps(index, indent=2, ensure_ascii=False)};
"""
    OUT_INDEX_TS.write_text(ts_content, encoding="utf-8")
    print(f"Done! Imported {len(index)} companies, {total_questions} cleanly formatted Q&As.")


if __name__ == "__main__":
    run()
