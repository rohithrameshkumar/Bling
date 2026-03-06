"""
Geocode all 300 Chennai schools using OSM Nominatim API.
Saves results to geocoded_schools.json for review and patching.
Rate-limited to 1 req/sec per Nominatim policy.
"""
import time, json, requests, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from school_data import RAW_SCHOOLS

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {"User-Agent": "ChennaiSchoolIntelligence/2.0 (contact@example.com)"}
CHEN_LAT = (12.60, 13.40)
CHEN_LNG = (79.80, 80.50)
RESULTS_FILE = os.path.join(os.path.dirname(__file__), "geocoded_schools.json")

def in_chennai(lat, lng):
    return CHEN_LAT[0] <= lat <= CHEN_LAT[1] and CHEN_LNG[0] <= lng <= CHEN_LNG[1]

def geocode(query):
    try:
        r = requests.get(NOMINATIM_URL,
            params={"q": query, "format": "json", "limit": 3,
                    "countrycodes": "in", "addressdetails": 1},
            headers=HEADERS, timeout=10)
        data = r.json()
        # Prefer results in Chennai bounding box
        for item in data:
            lat, lng = float(item["lat"]), float(item["lon"])
            if in_chennai(lat, lng):
                return lat, lng, item.get("display_name", "")
        return None
    except Exception as e:
        print(f"  Error: {e}")
        return None

def main():
    # Load existing results
    existing = {}
    if os.path.exists(RESULTS_FILE):
        with open(RESULTS_FILE) as f:
            existing = json.load(f)
    print(f"Resuming from {len(existing)} already done")

    results = dict(existing)
    total = len(RAW_SCHOOLS)

    for i, row in enumerate(RAW_SCHOOLS):
        sid = row[0]
        name = row[1]
        area = row[2]
        address = row[3]
        key = str(sid)

        if key in results:
            print(f"[{i+1}/{total}] SKIP {sid}. {name[:40]}")
            continue

        # Try queries from most to least specific
        queries = [
            f"{name}, {area}, Chennai, Tamil Nadu, India",
            f"{name}, Chennai, Tamil Nadu, India",
            f"{name.split('(')[0].strip()}, {area}, Chennai, India",
        ]

        found = None
        for q in queries:
            found = geocode(q)
            if found:
                break
            time.sleep(0.3)

        if found:
            lat, lng, display = found
            results[key] = {"lat": lat, "lng": lng, "display": display, "status": "found"}
            print(f"[{i+1}/{total}] ✓ {sid}. {name[:40]}: {lat:.5f}, {lng:.5f}")
        else:
            results[key] = {"lat": None, "lng": None, "display": None, "status": "not_found"}
            print(f"[{i+1}/{total}] ✗ {sid}. {name[:40]}: NOT FOUND")

        # Save progress every 20 schools
        if (i + 1) % 20 == 0:
            with open(RESULTS_FILE, "w") as f:
                json.dump(results, f, indent=2)
            print(f"  >>> Saved progress ({len(results)} done)")

        time.sleep(1.1)

    with open(RESULTS_FILE, "w") as f:
        json.dump(results, f, indent=2)

    found_count = sum(1 for v in results.values() if v["status"] == "found")
    print(f"\nDone: {found_count}/{total} schools geocoded successfully")

if __name__ == "__main__":
    main()
