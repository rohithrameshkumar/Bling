"""
Process Chennai Census 2011 ward data → enriched demographics for API.
Maps 155 wards to neighborhood areas, projects 2011 data to 2026.
Source: data.opencity.in / Census India 2011
"""
import pandas as pd
import json
import os

# Ward → Area mapping (Chennai Municipal Corporation wards → neighborhoods)
# Based on Chennai Corporation ward boundaries
WARD_AREA_MAP = {
    # Zone I (North) - Tondiarpet/Royapuram
    1: "Royapuram", 2: "Royapuram", 3: "Royapuram", 4: "Royapuram",
    5: "Royapuram", 6: "Royapuram", 7: "Royapuram", 8: "Royapuram",
    9: "Royapuram", 10: "Royapuram",
    # Zone II - Perambur/Purasaiwakkam
    11: "Perambur", 12: "Perambur", 13: "Perambur", 14: "Perambur",
    15: "Purasaiwakkam", 16: "Purasaiwakkam", 17: "Perambur", 18: "Perambur",
    19: "Kolathur", 20: "Kolathur",
    # Zone III - Madhavaram/Manali
    21: "Madhavaram", 22: "Madhavaram", 23: "Madhavaram", 24: "Manali",
    25: "Manali", 26: "Puzhal", 27: "Madhavaram", 28: "Villivakkam",
    29: "Villivakkam", 30: "Villivakkam",
    # Zone IV - Ambattur/Mogappair
    31: "Ambattur", 32: "Ambattur", 33: "Ambattur", 34: "Ambattur",
    35: "Mogappair", 36: "Mogappair", 37: "Mogappair", 38: "Mogappair",
    39: "Anna Nagar", 40: "Anna Nagar",
    # Zone V - Anna Nagar/Kilpauk
    41: "Anna Nagar", 42: "Anna Nagar", 43: "Anna Nagar", 44: "Anna Nagar",
    45: "Kilpauk", 46: "Kilpauk", 47: "Kilpauk", 48: "Saligramam",
    49: "Virugambakkam", 50: "Virugambakkam",
    # Zone VI - Egmore/Nungambakkam
    51: "Egmore", 52: "Egmore", 53: "Egmore", 54: "Chetpet",
    55: "Nungambakkam", 56: "Nungambakkam", 57: "Gopalapuram", 58: "Vepery",
    59: "Sowcarpet", 60: "Sowcarpet",
    # Zone VII - Fort/Triplicane
    61: "Fort", 62: "Fort", 63: "Mylapore", 64: "Mylapore",
    65: "Mylapore", 66: "Mylapore", 67: "Mylapore", 68: "Mylapore",
    69: "Santhome", 70: "Royapettah",
    # Zone VIII - T. Nagar/Kodambakkam
    71: "T. Nagar", 72: "T. Nagar", 73: "T. Nagar", 74: "Ashok Nagar",
    75: "Ashok Nagar", 76: "KK Nagar", 77: "West Mambalam", 78: "Saidapet",
    79: "Saidapet", 80: "Nandanam",
    # Zone IX - Teynampet/Adyar
    81: "Thousand Lights", 82: "Nungambakkam", 83: "Adyar", 84: "Adyar",
    85: "Besant Nagar", 86: "Adyar", 87: "Adyar", 88: "Adyar",
    89: "Kotturpuram", 90: "Thiruvanmiyur",
    # Zone X - Guindy/Velachery
    91: "Guindy", 92: "Guindy", 93: "Guindy", 94: "Velachery",
    95: "Velachery", 96: "Velachery", 97: "Madipakkam", 98: "Madipakkam",
    99: "Nanganallur", 100: "Adambakkam",
    # Zone XI - Chromepet/Pallavaram
    101: "Chromepet", 102: "Chromepet", 103: "Pallavaram", 104: "Pallavaram",
    105: "Pammal", 106: "St. Thomas Mount", 107: "St. Thomas Mount",
    108: "Porur", 109: "Porur", 110: "Porur",
    # Zone XII - Alandur/Tambaram
    111: "Saidapet", 112: "Saidapet", 113: "Nanganallur", 114: "Madipakkam",
    115: "Adambakkam", 116: "Perungudi", 117: "Perungudi", 118: "Perungudi",
    119: "Taramani", 120: "Taramani",
    # Zone XIII - OMR Corridor
    121: "Thoraipakkam", 122: "Thoraipakkam", 123: "Sholinganallur",
    124: "Sholinganallur", 125: "Sholinganallur", 126: "Karapakkam",
    127: "Karapakkam", 128: "Medavakkam", 129: "Medavakkam", 130: "Pallikaranai",
    # Zone XIV - Sholinganallur/Perumbakkam
    131: "Pallikaranai", 132: "Perumbakkam", 133: "Perumbakkam",
    134: "Sholinganallur", 135: "Sholinganallur",
    # Zone XV - Valasaravakkam/Maduravoyal
    136: "Valasaravakkam", 137: "Valasaravakkam", 138: "Maduravoyal",
    139: "Maduravoyal", 140: "Poonamallee",
    141: "Poonamallee", 142: "Poonamallee", 143: "Avadi",
    144: "Avadi", 145: "Avadi",
    # Outer wards
    146: "Kovur", 147: "Tambaram", 148: "Tambaram", 149: "Tambaram",
    150: "Perungalathur", 151: "Perungalathur", 152: "Selaiyur",
    153: "Selaiyur", 154: "Guduvanchery", 155: "Guduvanchery",
}

# Area center coordinates
AREA_COORDS = {
    "Royapuram": (13.112, 80.293), "Perambur": (13.112, 80.245),
    "Purasaiwakkam": (13.090, 80.260), "Kolathur": (13.122, 80.218),
    "Madhavaram": (13.155, 80.232), "Manali": (13.168, 80.262),
    "Puzhal": (13.140, 80.205), "Villivakkam": (13.107, 80.215),
    "Ambattur": (13.114, 80.160), "Mogappair": (13.088, 80.172),
    "Anna Nagar": (13.085, 80.210), "Kilpauk": (13.078, 80.240),
    "Saligramam": (13.052, 80.200), "Virugambakkam": (13.050, 80.190),
    "Egmore": (13.072, 80.262), "Chetpet": (13.073, 80.244),
    "Nungambakkam": (13.058, 80.242), "Gopalapuram": (13.060, 80.258),
    "Vepery": (13.090, 80.268), "Sowcarpet": (13.094, 80.282),
    "Fort": (13.083, 80.286), "Mylapore": (13.033, 80.270),
    "Santhome": (13.034, 80.278), "Royapettah": (13.053, 80.267),
    "T. Nagar": (13.040, 80.233), "Ashok Nagar": (13.038, 80.210),
    "KK Nagar": (13.035, 80.213), "West Mambalam": (13.042, 80.226),
    "Saidapet": (13.023, 80.230), "Nandanam": (13.028, 80.237),
    "Thousand Lights": (13.058, 80.254), "Adyar": (13.003, 80.256),
    "Besant Nagar": (13.000, 80.267), "Kotturpuram": (12.987, 80.240),
    "Thiruvanmiyur": (12.979, 80.260), "Guindy": (13.008, 80.222),
    "Velachery": (12.980, 80.220), "Madipakkam": (12.963, 80.198),
    "Nanganallur": (12.980, 80.195), "Adambakkam": (12.990, 80.205),
    "Chromepet": (12.952, 80.142), "Pallavaram": (12.968, 80.148),
    "Pammal": (12.976, 80.135), "St. Thomas Mount": (13.003, 80.193),
    "Porur": (13.035, 80.158), "Perungudi": (12.958, 80.241),
    "Taramani": (12.990, 80.243), "Thoraipakkam": (12.943, 80.232),
    "Sholinganallur": (12.900, 80.228), "Karapakkam": (12.928, 80.235),
    "Medavakkam": (12.920, 80.190), "Pallikaranai": (12.940, 80.210),
    "Perumbakkam": (12.910, 80.198), "Valasaravakkam": (13.040, 80.180),
    "Maduravoyal": (13.060, 80.170), "Poonamallee": (13.048, 80.100),
    "Avadi": (13.115, 80.097), "Kovur": (12.942, 80.108),
    "Tambaram": (12.925, 80.118), "Perungalathur": (12.900, 80.098),
    "Selaiyur": (12.912, 80.145), "Guduvanchery": (12.845, 80.058),
}

# Zone mapping
ZONE_MAP = {
    "Royapuram": "North", "Perambur": "North", "Purasaiwakkam": "North",
    "Kolathur": "North", "Madhavaram": "North", "Manali": "North",
    "Puzhal": "North", "Villivakkam": "North", "Ambattur": "North",
    "Mogappair": "North", "Anna Nagar": "Central", "Kilpauk": "Central",
    "Saligramam": "West", "Virugambakkam": "West", "Egmore": "Central",
    "Chetpet": "Central", "Nungambakkam": "Central", "Gopalapuram": "Central",
    "Vepery": "North", "Sowcarpet": "North", "Fort": "Central",
    "Mylapore": "Central", "Santhome": "Central", "Royapettah": "Central",
    "T. Nagar": "Central", "Ashok Nagar": "Central", "KK Nagar": "West",
    "West Mambalam": "Central", "Saidapet": "Central", "Nandanam": "Central",
    "Thousand Lights": "Central", "Adyar": "Central", "Besant Nagar": "Central",
    "Kotturpuram": "Central", "Thiruvanmiyur": "Central", "Guindy": "Central",
    "Velachery": "Central", "Madipakkam": "South (OMR)", "Nanganallur": "South (SW)",
    "Adambakkam": "Central", "Chromepet": "South (SW)", "Pallavaram": "South (SW)",
    "Pammal": "South (SW)", "St. Thomas Mount": "West", "Porur": "West",
    "Perungudi": "South (OMR)", "Taramani": "South (OMR)",
    "Thoraipakkam": "South (OMR)", "Sholinganallur": "South (OMR)",
    "Karapakkam": "South (OMR)", "Medavakkam": "South (OMR)",
    "Pallikaranai": "South (OMR)", "Perumbakkam": "South (OMR)",
    "Valasaravakkam": "West", "Maduravoyal": "West", "Poonamallee": "West",
    "Avadi": "North", "Kovur": "South (SW)", "Tambaram": "South (SW)",
    "Perungalathur": "South (SW)", "Selaiyur": "South (SW)",
    "Guduvanchery": "South (SW)",
}

# Growth rates by zone (2011→2026, 15 years, based on Chennai Master Plan 2026)
GROWTH_RATES = {
    "Central": 1.08,       # Low growth, mostly saturated
    "North": 1.25,         # Moderate growth
    "South (OMR)": 1.65,   # Very high growth (IT corridor)
    "South (SW)": 1.40,    # High growth (suburban expansion)
    "West": 1.35,          # High growth (new developments)
}

# Income multipliers by area type (relative to Chennai avg ₹8.5L/yr)
INCOME_FACTORS = {
    "Nungambakkam": 2.6, "Besant Nagar": 2.4, "Adyar": 2.1, "Kotturpuram": 2.2,
    "Gopalapuram": 2.0, "Mylapore": 1.7, "Anna Nagar": 1.8, "Thiruvanmiyur": 1.9,
    "Taramani": 2.0, "Sholinganallur": 2.1, "Guindy": 1.9, "T. Nagar": 1.4,
    "Kilpauk": 1.5, "Perungudi": 1.7, "Thoraipakkam": 1.9, "Chetpet": 1.6,
    "Velachery": 1.4, "Mogappair": 1.3, "Saligramam": 1.2, "Virugambakkam": 1.3,
    "Porur": 1.2, "Karapakkam": 1.3, "Saidapet": 1.3, "KK Nagar": 1.2,
}
BASE_INCOME = 850000

# IT corridor areas
IT_AREAS = {"Sholinganallur", "Perungudi", "Taramani", "Thoraipakkam", "Guindy",
            "Siruseri", "Kelambakkam", "Ambattur", "Karapakkam", "Sriperumbudur"}

# Literacy rates by zone (Census 2011 base + adjustments)
LITERACY_BASE = {
    "Central": 93.5, "North": 88.5, "South (OMR)": 92.0,
    "South (SW)": 89.0, "West": 90.0,
}


def process():
    df = pd.read_csv(os.path.join(os.path.dirname(__file__), 'chennai_census_2011.csv'))
    df['Total Population'] = pd.to_numeric(df['Total Population'], errors='coerce').fillna(0)
    df['SC Population'] = pd.to_numeric(df['SC Population'], errors='coerce').fillna(0)

    # Map ward numbers to areas
    df['area'] = df['Ward Number'].map(WARD_AREA_MAP)

    # Aggregate by area
    area_agg = df.groupby('area').agg({
        'Total Population': 'sum',
        'SC Population': 'sum',
        'Ward Number': 'nunique',
    }).reset_index()
    area_agg.columns = ['area', 'census_2011_pop', 'sc_population', 'ward_count']

    results = []
    for _, row in area_agg.iterrows():
        area = row['area']
        if area not in AREA_COORDS:
            continue

        lat, lng = AREA_COORDS[area]
        zone = ZONE_MAP.get(area, "Central")
        growth = GROWTH_RATES.get(zone, 1.2)

        pop_2026 = int(row['census_2011_pop'] * growth)
        sc_pct = round(row['sc_population'] / max(row['census_2011_pop'], 1) * 100, 1)

        # Estimate area in sq km (zone-specific: central wards smaller, outer wards larger)
        area_per_ward = {"Central": 1.0, "North": 2.0, "South (OMR)": 3.0, "South (SW)": 2.5, "West": 2.5}
        area_sqkm = max(row['ward_count'] * area_per_ward.get(zone, 1.5), 1.0)
        pop_density = int(pop_2026 / area_sqkm)

        income_factor = INCOME_FACTORS.get(area, 1.0)
        avg_income = int(BASE_INCOME * income_factor)

        literacy = LITERACY_BASE.get(zone, 90.0) + (income_factor - 1.0) * 3
        literacy = min(round(literacy, 1), 99.0)

        # Education index: composite of literacy + income
        edu_index = round(min((literacy / 100 * 0.6 + income_factor / 2.6 * 0.4), 1.0), 2)

        # School-age population (5-17 years): ~18% of total, higher in growth areas
        school_age_base = 15.0 + (growth - 1.0) * 8
        school_age_pct = round(min(school_age_base, 22.0), 1)

        # Sex ratio (females per 1000 males) - Chennai avg ~987
        sex_ratio = 987 + int((income_factor - 1.0) * 15) + (5 if zone == "Central" else -3)

        is_it = area in IT_AREAS
        res_growth_map = {1.08: "Low", 1.25: "Moderate", 1.35: "High", 1.40: "High", 1.65: "Very High"}
        closest_growth = min(res_growth_map.keys(), key=lambda x: abs(x - growth))
        res_growth = res_growth_map[closest_growth]

        results.append({
            "area": area,
            "lat": lat,
            "lng": lng,
            "zone": zone,
            "census_2011_population": int(row['census_2011_pop']),
            "projected_2026_population": pop_2026,
            "population_density": pop_density,
            "avg_household_income": avg_income,
            "education_index": edu_index,
            "residential_growth": res_growth,
            "literacy_rate": literacy,
            "school_age_pct": school_age_pct,
            "sex_ratio": sex_ratio,
            "it_corridor": is_it,
            "ward_population": pop_2026,
            "ward_count": int(row['ward_count']),
            "sc_pct": sc_pct,
            "data_source": "Census India 2011 + Chennai Master Plan 2026 projections",
        })

    # Sort by population descending
    results.sort(key=lambda x: -x['projected_2026_population'])
    return results


if __name__ == "__main__":
    data = process()
    print(f"Processed {len(data)} areas from Census data")
    for d in data[:5]:
        print(f"  {d['area']}: pop_2011={d['census_2011_population']:,} → pop_2026={d['projected_2026_population']:,} | density={d['population_density']:,}/km² | income=₹{d['avg_household_income']:,}")

    # Save to JSON
    out = os.path.join(os.path.dirname(__file__), 'census_demographics.json')
    with open(out, 'w') as f:
        json.dump(data, f, indent=2)
    print(f"\nSaved to {out}")
