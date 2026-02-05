import json
import asyncio
import aiohttp
from pathlib import Path
from tqdm import tqdm

BASE_DIR = Path(__file__).parent.parent.parent
IMAGES_DIR = BASE_DIR / "public" / "images"
IMAGES_DIR.mkdir(exist_ok=True)

MAX_CONCURRENT_DOWNLOADS = 20  # safe + fast
skipped = 0

def extract_projects(data):
    if "projects" in data:
        return data["projects"]
    if "data" in data:
        d = data["data"]
        if isinstance(d, dict):
            if "projects" in d:
                return d["projects"]
            if "data" in d and "projects" in d["data"]:
                return d["data"]["projects"]
    return []

async def fetch_image(session, sem, url, dest, pbar):
    global skipped
    if not url or dest.exists():
        skipped += 1
        pbar.update(1)
        return

    async with sem:
        try:
            async with session.get(url, timeout=aiohttp.ClientTimeout(total=30)) as resp:
                if resp.status == 200:
                    dest.write_bytes(await resp.read())
        except Exception:
            pass
        finally:
            pbar.update(1)

async def main():
    tasks = []
    sem = asyncio.Semaphore(MAX_CONCURRENT_DOWNLOADS)

    async with aiohttp.ClientSession() as session:
        for json_file in (BASE_DIR / "data" / "json").glob("home_plans_*.json"):
            category = json_file.stem
            out_dir = IMAGES_DIR / category
            out_dir.mkdir(exist_ok=True)

            data = json.loads(json_file.read_text(encoding="utf-8"))
            projects = extract_projects(data)

            print(f"\n[{category}] projects: {len(projects)}")

            images = []
            for p in projects:
                pid = p.get("id")
                if not pid:
                    continue
                images.append((p.get("floor_plan_2d_url"), out_dir / f"{pid}_2d.jpg"))
                images.append((p.get("floor_plan_3d_url"), out_dir / f"{pid}_3d.jpg"))

            with tqdm(total=len(images), desc=category, unit="img") as pbar:
                for url, dest in images:
                    tasks.append(fetch_image(session, sem, url, dest, pbar))

                await asyncio.gather(*tasks)
                tasks.clear()

    print("\n✅ All downloads complete.")
    print(f"⏭ skipped existing files: {skipped}")

if __name__ == "__main__":
    asyncio.run(main())
