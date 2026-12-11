import time
import httpx
import requests

OPENFDA_LABEL_URL = "https://api.fda.gov/drug/label.json"
CACHE_TTL_SECONDS = 86400  # 24 hours
MAX_FIELD_CHARS = 2500

_FDA_CACHE: dict[str, tuple[float, dict]] = {}


def _extract_label_fields(label: dict) -> dict:
    def safe_get(key: str) -> str:
        val = label.get(key)
        if isinstance(val, list) and len(val) > 0:
            return str(val[0])[:MAX_FIELD_CHARS]
        if isinstance(val, str) and val.strip():
            return val[:MAX_FIELD_CHARS]
        return "Not listed in official FDA record."

    return {
        "indications": safe_get("indications_and_usage"),
        "warnings": safe_get("warnings"),
        "boxed_warnings": safe_get("boxed_warning"),
        "contraindications": safe_get("contraindications"),
        "side_effects": safe_get("adverse_reactions"),
        "dosage": safe_get("dosage_and_administration"),
    }


def _build_search_queries(drug_name: str) -> list[str]:
    clean = drug_name.replace('"', "").strip()
    return [
        f'openfda.brand_name:"{clean}"',
        f'openfda.generic_name:"{clean}"',
        f'"{clean}"',
    ]


async def get_fda_label_async(drug_name: str) -> dict:
    cleaned = (drug_name or "").strip()
    if not cleaned or cleaned.lower() == "unknown":
        return {"error": "No FDA data found."}

    cache_key = cleaned.lower()
    now = time.time()

    cached = _FDA_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    queries = _build_search_queries(cleaned)

    async with httpx.AsyncClient(timeout=3.5) as client:
        for query in queries:
            try:
                response = await client.get(
                    OPENFDA_LABEL_URL,
                    params={"search": query, "limit": 1},
                )
                if response.status_code == 200:
                    data = response.json()
                    results = data.get("results") or []
                    if results:
                        parsed = _extract_label_fields(results[0])
                        _FDA_CACHE[cache_key] = (now, parsed)
                        return parsed
            except (httpx.TimeoutException, httpx.RequestError) as exc:
                print(f"Async openFDA attempt failed, trying next route... Error: {exc}")
                continue

    return {"error": "No FDA data found."}


def get_fda_label(drug_name: str) -> dict:
    """Synchronous fallback retained for compatibility."""
    cleaned = (drug_name or "").strip()
    if not cleaned or cleaned.lower() == "unknown":
        return {"error": "No FDA data found."}

    cache_key = cleaned.lower()
    now = time.time()

    cached = _FDA_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    for query in _build_search_queries(cleaned):
        try:
            response = requests.get(
                OPENFDA_LABEL_URL,
                params={"search": query, "limit": 1},
                timeout=3.5,
            )
            if response.status_code == 200:
                data = response.json()
                results = data.get("results") or []
                if results:
                    parsed = _extract_label_fields(results[0])
                    _FDA_CACHE[cache_key] = (now, parsed)
                    return parsed
        except Exception as exc:
            print(f"openFDA attempt failed, trying next route... Error: {exc}")
            continue

    return {"error": "No FDA data found."}