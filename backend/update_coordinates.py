"""
Update all school coordinates in MongoDB.
Strategy:
1. Geocode unique areas via Nominatim (reliable for Chennai neighborhoods)
2. Assign each school its area's center coordinate + a unique spiral offset
3. Update MongoDB in bulk
"""
import os, sys, math, time, json, requests
sys.path.insert(0, os.path.dirname(__file__))
from dotenv import load_dotenv
from pathlib import Path
from pymongo import MongoClient
from school_data import RAW_SCHOOLS

load_dotenv(Path(__file__).parent / '.env')

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {"User-Agent": "ChennaiSchoolIntelligence/2.0 (research@example.com)"}

# Hardcoded area coordinates as fallback (accurate center points for Chennai neighborhoods)
AREA_COORDS = {
    "Mylapore": (13.033, 80.270),
    "Adyar": (13.003, 80.256),
    "Sholinganallur": (12.900, 80.228),
    "Avadi": (13.115, 80.097),
    "Perambur": (13.112, 80.245),
    "Anna Nagar": (13.085, 80.210),
    "Velachery": (12.980, 80.220),
    "Porur": (13.035, 80.158),
    "Kilpauk": (13.078, 80.240),
    "Tambaram": (12.925, 80.118),
    "Poonamallee": (13.048, 80.100),
    "Nungambakkam": (13.058, 80.242),
    "Ambattur": (13.114, 80.160),
    "Madipakkam": (12.963, 80.198),
    "Chromepet": (12.952, 80.142),
    "Kolathur": (13.122, 80.218),
    "Chetpet": (13.073, 80.244),
    "Guindy": (13.008, 80.222),
    "Korattur": (13.118, 80.200),
    "Egmore": (13.072, 80.262),
    "Vepery": (13.090, 80.268),
    "Thiruverkadu": (13.082, 80.108),
    "Kelambakkam": (12.789, 80.218),
    "Mogappair": (13.088, 80.172),
    "Coimbatore (feeder)": (11.017, 76.957),
    "Taramani": (12.990, 80.243),
    "Mogappair East": (13.092, 80.178),
    "Perungudi": (12.958, 80.241),
    "Gopalapuram": (13.060, 80.258),
    "Sriperumbudur": (12.965, 79.941),
    "Saidapet": (13.023, 80.230),
    "Adambakkam": (12.990, 80.205),
    "Selaiyur": (12.912, 80.145),
    "Semmancheri": (12.830, 80.229),
    "Kolapakkam": (12.980, 80.165),
    "Injambakkam": (12.917, 80.250),
    "MRC Nagar": (13.022, 80.280),
    "Ayanambakkam": (13.087, 80.178),
    "Anna Nagar West": (13.085, 80.195),
    "Sowcarpet": (13.094, 80.282),
    "Ashok Nagar": (13.038, 80.210),
    "Gerugambakkam": (13.010, 80.115),
    "Siruseri": (12.825, 80.220),
    "Besant Nagar": (13.000, 80.267),
    "Pallavaram": (12.968, 80.148),
    "Puzhal": (13.140, 80.205),
    "Kattankulathur": (12.818, 80.040),
    "Virugambakkam": (13.050, 80.190),
    "Royapuram": (13.112, 80.293),
    "Pallikaranai": (12.940, 80.210),
    "Chengalpattu": (12.695, 79.985),
    "Near Bangalore": (12.897, 80.127),
    "Mettupalayam (Chennai feeder)": (11.300, 76.940),
    "Thoraipakkam": (12.943, 80.232),
    "Purasaiwakkam": (13.090, 80.260),
    "Medavakkam": (12.920, 80.190),
    "Ooty (Chennai feeder)": (11.410, 76.695),
    "Thiruvanmiyur": (12.979, 80.260),
    "Kotturpuram": (12.987, 80.240),
    "Royapettah": (13.053, 80.267),
    "Nandanam": (13.028, 80.237),
    "Madhavaram": (13.155, 80.232),
    "CIT Nagar": (13.011, 80.237),
    "Kovur": (12.942, 80.108),
    "Perumbakkam": (12.910, 80.198),
    "Maduravoyal": (13.060, 80.170),
    "Karapakkam": (12.928, 80.235),
    "Mugappair": (13.085, 80.174),
    "Fort": (13.083, 80.286),
    "KK Nagar": (13.035, 80.213),
    "Guduvanchery": (12.845, 80.058),
    "Mogappair West": (13.088, 80.168),
    "Pattabiram": (13.118, 80.070),
    "West Tambaram": (12.930, 80.102),
    "Nanganallur": (12.980, 80.195),
    "Perungalathur": (12.900, 80.098),
    "Kancheepuram": (12.834, 79.700),
    "Ponneri": (13.340, 80.194),
    "Pammal": (12.976, 80.135),
    "Uthiramerur": (12.615, 79.755),
    "West Mambalam": (13.042, 80.226),
    "St. Thomas Mount": (13.003, 80.193),
    "Kundrathur": (12.995, 80.095),
    "T. Nagar": (13.040, 80.233),
    "Anna Nagar East": (13.088, 80.218),
    "Mambakkam": (12.878, 80.108),
    "Villivakkam": (13.107, 80.215),
    "Saligramam": (13.052, 80.200),
    "Gudiyatham": (12.530, 78.870),
    "Hosur (feeder)": (12.735, 77.830),
    "Coimbatore": (11.017, 76.957),
    "Pondicherry (feeder)": (11.940, 79.830),
    "Valasaravakkam": (13.040, 80.180),
    "Manali": (13.168, 80.262),
    "Chrompet": (12.952, 80.140),
    "Santhome": (13.034, 80.278),
    "Thousand Lights": (13.058, 80.254),
    "Chennai Central": (13.082, 80.275),
}


def geocode_area(area_name):
    """Try Nominatim for area name, return (lat, lng) or None."""
    query = f"{area_name}, Chennai, Tamil Nadu, India"
    try:
        r = requests.get(NOMINATIM_URL,
            params={"q": query, "format": "json", "limit": 1, "countrycodes": "in"},
            headers=HEADERS, timeout=10)
        data = r.json()
        if data:
            lat, lng = float(data[0]["lat"]), float(data[0]["lon"])
            # Sanity check: should be roughly in Tamil Nadu / South India
            if 10.0 <= lat <= 14.0 and 76.0 <= lng <= 81.0:
                return (lat, lng)
    except Exception as e:
        print(f"  Nominatim error for {area_name}: {e}")
    return None


def spiral_offset(index, total_in_area):
    """Generate a spiral offset so schools in the same area don't stack."""
    if total_in_area <= 1:
        return (0.0, 0.0)
    # Spiral parameters: increasing radius, golden angle
    golden_angle = math.pi * (3.0 - math.sqrt(5.0))
    angle = index * golden_angle
    # Radius increases from 0.001 to 0.004 degrees (~100m to ~400m)
    max_radius = 0.003 + (total_in_area * 0.0003)
    max_radius = min(max_radius, 0.008)  # Cap at ~800m
    radius = 0.001 + (index / max(total_in_area - 1, 1)) * (max_radius - 0.001)
    dlat = radius * math.cos(angle)
    dlng = radius * math.sin(angle)
    return (dlat, dlng)


def main():
    client = MongoClient(os.environ['MONGO_URL'])
    db_obj = client[os.environ['DB_NAME']]

    # Step 1: Geocode unique areas
    unique_areas = list(set(s[2] for s in RAW_SCHOOLS))
    area_coords = dict(AREA_COORDS)

    print(f"=== Step 1: Geocoding {len(unique_areas)} unique areas ===")
    areas_to_geocode = [a for a in unique_areas if a not in area_coords]
    if areas_to_geocode:
        print(f"  {len(areas_to_geocode)} areas need Nominatim lookup")
        for area in areas_to_geocode:
            result = geocode_area(area)
            if result:
                area_coords[area] = result
                print(f"  Nominatim: {area} -> {result[0]:.5f}, {result[1]:.5f}")
            else:
                print(f"  WARNING: Could not geocode area '{area}' - skipping")
            time.sleep(1.1)

    # Also try to improve hardcoded coords with Nominatim for Chennai areas
    chennai_areas = [a for a in unique_areas
                     if a in area_coords
                     and "feeder" not in a.lower()
                     and "bangalore" not in a.lower()
                     and a not in ("Coimbatore", "Gudiyatham", "Kancheepuram", "Uthiramerur")]
    print(f"\n=== Step 1b: Verifying {len(chennai_areas)} Chennai areas with Nominatim ===")
    for area in chennai_areas:
        result = geocode_area(area)
        if result:
            area_coords[area] = result
            print(f"  Updated: {area} -> {result[0]:.5f}, {result[1]:.5f}")
        else:
            print(f"  Keeping hardcoded: {area} -> {area_coords[area][0]:.5f}, {area_coords[area][1]:.5f}")
        time.sleep(1.1)

    # Step 2: Group schools by area
    print(f"\n=== Step 2: Assigning coordinates to {len(RAW_SCHOOLS)} schools ===")
    from collections import defaultdict
    area_groups = defaultdict(list)
    for s in RAW_SCHOOLS:
        area_groups[s[2]].append(s)

    updates = []
    missing_areas = set()
    for area, schools in area_groups.items():
        if area not in area_coords:
            missing_areas.add(area)
            print(f"  SKIP: No coordinates for area '{area}' ({len(schools)} schools)")
            continue

        base_lat, base_lng = area_coords[area]
        for idx, school in enumerate(schools):
            dlat, dlng = spiral_offset(idx, len(schools))
            new_lat = round(base_lat + dlat, 6)
            new_lng = round(base_lng + dlng, 6)
            google_maps = f"https://maps.google.com/?q={new_lat},{new_lng}"
            updates.append({
                "id": school[0],
                "lat": new_lat,
                "lng": new_lng,
                "google_maps": google_maps,
            })

    # Step 3: Update MongoDB
    print(f"\n=== Step 3: Updating {len(updates)} schools in MongoDB ===")
    updated = 0
    for u in updates:
        result = db_obj.schools.update_one(
            {"id": u["id"]},
            {"$set": {"lat": u["lat"], "lng": u["lng"], "google_maps": u["google_maps"]}}
        )
        if result.modified_count > 0:
            updated += 1

    print(f"\n=== DONE ===")
    print(f"Updated: {updated}/{len(updates)} schools")
    if missing_areas:
        print(f"Missing areas (not updated): {missing_areas}")

    # Step 4: Verify - check for duplicate coordinates
    all_schools = list(db_obj.schools.find({}, {"_id": 0, "id": 1, "name": 1, "lat": 1, "lng": 1}))
    from collections import Counter
    coords = Counter([(s["lat"], s["lng"]) for s in all_schools])
    dupes = {k: v for k, v in coords.items() if v > 1}
    print(f"\nVerification:")
    print(f"  Total schools: {len(all_schools)}")
    print(f"  Unique coordinates: {len(coords)}")
    if dupes:
        print(f"  WARNING: {len(dupes)} duplicate coordinates found:")
        for coord, count in sorted(dupes.items(), key=lambda x: -x[1])[:10]:
            print(f"    {coord}: {count} schools")
    else:
        print(f"  All coordinates are unique!")

    # Save area coords for reference
    with open(os.path.join(os.path.dirname(__file__), 'area_coords.json'), 'w') as f:
        json.dump({k: {"lat": v[0], "lng": v[1]} for k, v in area_coords.items()}, f, indent=2)
    print(f"\nSaved area coordinates to area_coords.json")

    client.close()


if __name__ == "__main__":
    main()
