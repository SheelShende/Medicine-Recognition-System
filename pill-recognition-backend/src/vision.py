import asyncio
import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()

gemini_client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=10_000),
)

HEDGE_DELAY_SECONDS = 4.5

VISION_SYSTEM_PROMPT = """
You are a pharmaceutical pill and packaging identifier.
Examine the image and extract ONLY the active generic ingredient name(s) (e.g., "Ibuprofen", "Metformin", "Acetaminophen and Ibuprofen").
Rules:
1. Normalize brand names to their active generic ingredient (e.g., Advil -> Ibuprofen, Tylenol/Crocin -> Acetaminophen).
2. Read faint debossed tablet imprints, capsule markings, or blister foil text carefully.
3. If the image is blurry, shows an unmarked tablet with no legible imprint, or does not show medication, set identified_drug to exactly "Unknown".
4. Never output full sentences or explanations inside identified_drug.
"""

REFUSAL_MARKERS = (
    "unknown",
    "unidentified",
    "cannot identify",
    "unable to identify",
    "no visible",
    "not a medication",
    "not a pill",
    "blurry",
    "n/a",
    "none",
)


class PillScanResult(BaseModel):
    identified_drug: str = Field(
        description='Active generic drug name (e.g., "Ibuprofen") or "Unknown" if unreadable.'
    )
    confidence: str = Field(
        description='One of: "high", "medium", or "low".'
    )


def sanitize_drug_name(raw_name: str) -> str:
    cleaned = " ".join((raw_name or "").strip().split())
    lowered = cleaned.lower()

    if not cleaned or len(cleaned) > 65:
        return "Unknown"
    if any(marker in lowered for marker in REFUSAL_MARKERS):
        return "Unknown"

    return cleaned


async def _call_model(
    model_name: str,
    image_bytes: bytes,
    mime_type: str,
    thinking_level: types.ThinkingLevel | None = None,
) -> PillScanResult:
    t0 = time.perf_counter()

    config_kwargs = {
        "system_instruction": VISION_SYSTEM_PROMPT,
        "response_mime_type": "application/json",
        "response_schema": PillScanResult,
    }
    if thinking_level is not None:
        config_kwargs["thinking_config"] = types.ThinkingConfig(
            thinking_level=thinking_level
        )

    response = await asyncio.wait_for(
        gemini_client.aio.models.generate_content(
            model=model_name,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                "Identify the active generic medication in this image.",
            ],
            config=types.GenerateContentConfig(**config_kwargs),
        ),
        timeout=10.5,
    )

    result = PillScanResult.model_validate_json(response.text)
    result.identified_drug = sanitize_drug_name(result.identified_drug)
    if result.identified_drug == "Unknown":
        result.confidence = "low"

    print(
        f"  -> {model_name} finished in {(time.perf_counter() - t0) * 1000:.0f} ms "
        f"(pred={result.identified_drug})"
    )
    return result


async def _cancel_quietly(task: asyncio.Task) -> None:
    if not task.done():
        task.cancel()
        try:
            await task
        except BaseException:
            pass


async def identify_pill_with_gemini(
    image_bytes: bytes, mime_type: str = "image/jpeg"
) -> PillScanResult:
    primary_task = asyncio.create_task(
        _call_model(
            model_name="gemini-3.5-flash",
            image_bytes=image_bytes,
            mime_type=mime_type,
            thinking_level=types.ThinkingLevel.MINIMAL,
        )
    )

    # 1. Give primary model 4.5s head start before launching hedged backup
    done, _ = await asyncio.wait({primary_task}, timeout=HEDGE_DELAY_SECONDS)

    if primary_task in done:
        try:
            primary_res = primary_task.result()
            if primary_res.identified_drug != "Unknown":
                return primary_res
        except Exception as exc:
            print(f"  -> gemini-3.5-flash fast-failed: {exc}")

        # Primary failed or returned Unknown quickly; try flash-lite immediately
        return await _call_model(
            model_name="gemini-3.5-flash-lite",
            image_bytes=image_bytes,
            mime_type=mime_type,
        )

    # 2. Primary exceeded 4.5s: race it against flash-lite and take first valid match
    print(f"  -> Primary > {HEDGE_DELAY_SECONDS}s, launching hedged gemini-3.5-flash-lite...")
    backup_task = asyncio.create_task(
        _call_model(
            model_name="gemini-3.5-flash-lite",
            image_bytes=image_bytes,
            mime_type=mime_type,
        )
    )

    tasks = [primary_task, backup_task]
    last_error = None
    unknown_result = None

    try:
        for finished in asyncio.as_completed(tasks):
            try:
                res = await finished
                if res.identified_drug != "Unknown":
                    for other in tasks:
                        if other is not finished:
                            await _cancel_quietly(other)
                    return res
                unknown_result = res
            except Exception as exc:
                last_error = exc
                print(f"  -> Hedged branch error: {exc}")
    finally:
        for t in tasks:
            await _cancel_quietly(t)

    if unknown_result is not None:
        return unknown_result
    raise RuntimeError(str(last_error))


async def predict_pill_async(
    image_bytes: bytes, mime_type: str = "image/jpeg"
) -> str:
    try:
        result = await identify_pill_with_gemini(image_bytes, mime_type)
        return result.identified_drug
    except Exception as exc:
        print(f"Gemini Vision Error: {exc}")
        return f"ERROR: {exc}"