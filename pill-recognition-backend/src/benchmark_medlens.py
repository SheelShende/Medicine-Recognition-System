import csv
import io
import json
import statistics
import time
from pathlib import Path
from PIL import Image
import requests

API_URL = "http://localhost:8000/scan-pill/"

BACKEND_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = BACKEND_ROOT / "test_dataset"
GROUND_TRUTH_FILE = DATASET_DIR / "ground_truth.json"
OUTPUT_CSV = BACKEND_ROOT / "benchmark_results.csv"

REFUSAL_PHRASES = (
    "unknown",
    "none",
    "unidentified",
    "cannot identify",
    "unable to identify",
    "no visible",
)


def compress_like_browser(image_path: Path, max_dim: int = 1024, quality: int = 82) -> bytes:
    """Mirrors browser-image-compression (maxWidthOrHeight: 1024, maxSizeMB: 0.5)."""
    with Image.open(image_path) as img:
        img = img.convert("RGB")
        img.thumbnail((max_dim, max_dim))
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=quality, optimize=True)
        return buf.getvalue()


def normalize(text: str) -> str:
    return " ".join((text or "").strip().lower().split())


def is_match(predicted: str, expected: str) -> bool:
    pred_n = normalize(predicted)
    exp_n = normalize(expected)
    if exp_n == "unknown":
        return pred_n == "" or any(phrase in pred_n for phrase in REFUSAL_PHRASES)
    return exp_n in pred_n or pred_n in exp_n


def load_valid_cases():
    if not GROUND_TRUTH_FILE.exists():
        print(f"Missing {GROUND_TRUTH_FILE}. Run: python src\\build_dataset.py")
        return []

    cases = json.loads(GROUND_TRUTH_FILE.read_text(encoding="utf-8"))
    return [c for c in cases if (DATASET_DIR / c["file"]).exists()]


def run_benchmark():
    cases = load_valid_cases()
    if not cases:
        return

    latencies_ms = []
    results = []

    # 1. Non-fatal warm-up request
    first_img = DATASET_DIR / cases[0]["file"]
    try:
        print("Sending warm-up request...")
        requests.post(
            API_URL,
            files={"file": ("warmup.jpg", compress_like_browser(first_img), "image/jpeg")},
            timeout=20,
        )
    except Exception as exc:
        print(f"[WARN] Warm-up request failed ({exc}); continuing benchmark...\n")

    # 2. Evaluate all test cases
    for case in cases:
        img_path = DATASET_DIR / case["file"]
        payload = compress_like_browser(img_path)

        start = time.perf_counter()
        try:
            resp = requests.post(
                API_URL,
                files={"file": (case["file"], payload, "image/jpeg")},
                timeout=30,
            )
            elapsed_ms = (time.perf_counter() - start) * 1000
            data = resp.json()
            predicted = data.get("error") or data.get("identified_drug") or data.get("drug_name") or "Unknown"
            status = resp.status_code
        except Exception as exc:
            elapsed_ms = (time.perf_counter() - start) * 1000
            predicted = f"ERROR: {exc}"
            status = 500

        matched = is_match(predicted, case["expected"])
        latencies_ms.append(elapsed_ms)
        results.append({
            "file": case["file"],
            "category": case.get("category", "general"),
            "expected": case["expected"],
            "predicted": predicted,
            "match": matched,
            "latency_ms": round(elapsed_ms, 1),
            "status": status,
        })
        mark = "PASS" if matched else "FAIL"
        print(f"[{mark}] {case['file']:28s} | {elapsed_ms:6.0f} ms | Pred: {predicted} (Exp: {case['expected']})")

    # 3. Compute summary metrics
    total = len(results)
    correct = sum(1 for r in results if r["match"])
    neg_cases = [r for r in results if normalize(r["expected"]) == "unknown"]
    hallucinations = sum(1 for r in neg_cases if not r["match"])

    sorted_lat = sorted(latencies_ms)
    p50 = statistics.median(sorted_lat)
    p95 = sorted_lat[max(0, int(len(sorted_lat) * 0.95) - 1)]

    print("\n--- MEDLENS PRE-DEPLOYMENT SUMMARY ---")
    print(f"Overall Accuracy  : {correct}/{total} ({(correct / total) * 100:.1f}%)")
    if neg_cases:
        print(f"Hallucination Rate: {hallucinations}/{len(neg_cases)} on negative controls")
    print(f"Mean Latency      : {statistics.mean(sorted_lat):.0f} ms")
    print(f"p50 (Median)      : {p50:.0f} ms")
    print(f"p95 (Tail)        : {p95:.0f} ms")

    with open(OUTPUT_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=results[0].keys())
        writer.writeheader()
        writer.writerows(results)
    print(f"Saved per-image breakdown to: {OUTPUT_CSV}")


if __name__ == "__main__":
    run_benchmark()