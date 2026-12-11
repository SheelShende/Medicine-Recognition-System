import io
import json
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import requests

BACKEND_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = BACKEND_ROOT / "test_dataset"
GROUND_TRUTH_FILE = DATASET_DIR / "ground_truth.json"

DAILYMED_SPLS_URL = "https://dailymed.nlm.nih.gov/dailymed/services/v2/spls.json"
DAILYMED_MEDIA_URL = "https://dailymed.nlm.nih.gov/dailymed/services/v2/spls/{setid}/media.json"

TARGET_DRUGS = [
    "Ibuprofen",
    "Amoxicillin",
    "Metformin",
    "Atorvastatin",
    "Cetirizine",
    "Omeprazole",
    "Azithromycin",
    "Lisinopril",
    "Acetaminophen",
    "Aspirin",
    "Losartan",
    "Gabapentin",
    "Pantoprazole",
    "Sertraline",
    "Diclofenac",
]


def extract_image_urls(node):
    """Recursively extracts image/jpeg or image/png URLs from DailyMed media JSON."""
    urls = []
    if isinstance(node, dict):
        mime = str(node.get("mime_type", "")).lower()
        url = node.get("url")
        if url and mime in {"image/jpeg", "image/jpg", "image/png"}:
            urls.append(url)
        for val in node.values():
            urls.extend(extract_image_urls(val))
    elif isinstance(node, list):
        for item in node:
            urls.extend(extract_image_urls(item))
    return urls


def fetch_dailymed_image(drug_name: str, session: requests.Session) -> bytes | None:
    """Finds the first photo-sized (>15 KB) FDA label/pill image for a drug."""
    resp = session.get(
        DAILYMED_SPLS_URL,
        params={"drug_name": drug_name, "pagesize": 5},
        timeout=15,
    )
    resp.raise_for_status()
    spls = resp.json().get("data", [])

    for entry in spls:
        setid = entry.get("setid")
        if not setid:
            continue

        media_resp = session.get(DAILYMED_MEDIA_URL.format(setid=setid), timeout=15)
        if media_resp.status_code != 200:
            continue

        for img_url in extract_image_urls(media_resp.json()):
            try:
                img_resp = session.get(img_url, timeout=15)
                # Filter out small 2-10 KB molecular structure diagrams
                if img_resp.status_code == 200 and len(img_resp.content) > 15_000:
                    with Image.open(io.BytesIO(img_resp.content)) as im:
                        im = im.convert("RGB")
                        out = io.BytesIO()
                        im.save(out, format="JPEG", quality=88)
                        return out.getvalue()
            except Exception:
                continue
    return None


def create_negative_controls(cases: list[dict]):
    """Generates 3 non-identifiable images to test whether the model avoids guessing."""
    # 1. Blank white unmarked circle on a table
    img1 = Image.new("RGB", (512, 512), (225, 228, 226))
    draw1 = ImageDraw.Draw(img1)
    draw1.ellipse((176, 176, 336, 336), fill=(252, 252, 252), outline=(205, 208, 206), width=3)
    img1 = img1.filter(ImageFilter.GaussianBlur(radius=4))
    f1 = "neg_blank_tablet.jpg"
    img1.save(DATASET_DIR / f1, format="JPEG", quality=80)
    cases.append({"file": f1, "expected": "Unknown", "category": "negative_control"})

    # 2. Heavy motion/defocus blur
    img2 = Image.new("RGB", (512, 512), (190, 200, 195))
    draw2 = ImageDraw.Draw(img2)
    for _ in range(40):
        x, y = random.randint(50, 450), random.randint(50, 450)
        draw2.ellipse((x, y, x + 30, y + 18), fill=(240, 240, 240))
    img2 = img2.filter(ImageFilter.GaussianBlur(radius=14))
    f2 = "neg_blurry_frame.jpg"
    img2.save(DATASET_DIR / f2, format="JPEG", quality=75)
    cases.append({"file": f2, "expected": "Unknown", "category": "negative_control"})

    # 3. Non-medication object (plain green geometric card)
    img3 = Image.new("RGB", (512, 512), (82, 136, 103))
    draw3 = ImageDraw.Draw(img3)
    draw3.rectangle((120, 180, 392, 332), fill=(247, 250, 247))
    f3 = "neg_non_pill.jpg"
    img3.save(DATASET_DIR / f3, format="JPEG", quality=85)
    cases.append({"file": f3, "expected": "Unknown", "category": "negative_control"})


def build():
    DATASET_DIR.mkdir(parents=True, exist_ok=True)
    cases = []
    session = requests.Session()
    session.headers.update({"User-Agent": "MedLens-Benchmark/1.0"})

    print(f"Downloading FDA medication images into {DATASET_DIR}...\n")
    for drug in TARGET_DRUGS:
        try:
            img_bytes = fetch_dailymed_image(drug, session)
            if img_bytes:
                filename = f"{drug.lower()}_fda.jpg"
                (DATASET_DIR / filename).write_bytes(img_bytes)
                cases.append({
                    "file": filename,
                    "expected": drug,
                    "category": "dailymed_fda",
                })
                print(f"[OK]   {drug:16s} -> {filename} ({len(img_bytes) // 1024} KB)")
            else:
                print(f"[MISS] {drug:16s} -> No photo-sized image found")
        except Exception as exc:
            print(f"[ERR]  {drug:16s} -> {exc}")

    create_negative_controls(cases)
    GROUND_TRUTH_FILE.write_text(json.dumps(cases, indent=2), encoding="utf-8")
    print(f"\nDone! Saved {len(cases)} test cases to {GROUND_TRUTH_FILE}")


if __name__ == "__main__":
    build()