"""
Chennai Property Price Data — curated from market research (2025-2026).
Sources: Housing.com, Magicbricks, NoBroker, MP Developers, Sobha, Brigade Group.
Prices in INR per square foot for residential properties.
"""

# Area → (avg_price_psf, yoy_growth_pct, price_trend, land_cost_psf)
CHENNAI_PROPERTY_PRICES = {
    # Premium Central
    "Nungambakkam": (31800, 6.5, "Stable", 22000),
    "Adyar": (25800, 7.0, "Rising", 18000),
    "Besant Nagar": (28000, 6.0, "Stable", 20000),
    "Mylapore": (22000, 5.5, "Stable", 16000),
    "Kotturpuram": (27000, 6.5, "Rising", 19000),
    "Gopalapuram": (26000, 6.0, "Stable", 18000),
    "Thiruvanmiyur": (18000, 7.5, "Rising", 13000),
    "Thousand Lights": (29000, 5.0, "Stable", 21000),
    # Central Mid
    "Anna Nagar": (19000, 7.0, "Rising", 14000),
    "T. Nagar": (20000, 6.0, "Stable", 15000),
    "Kilpauk": (17000, 6.5, "Rising", 12500),
    "Egmore": (16000, 5.5, "Stable", 12000),
    "Chetpet": (18000, 6.0, "Stable", 13000),
    "Saidapet": (14000, 7.0, "Rising", 10000),
    "Nandanam": (17500, 6.5, "Rising", 12500),
    "Ashok Nagar": (15000, 6.0, "Stable", 11000),
    "West Mambalam": (16000, 5.5, "Stable", 12000),
    "Vepery": (13000, 5.0, "Stable", 9500),
    "Royapettah": (15000, 5.5, "Stable", 11000),
    "Fort": (12000, 4.0, "Stable", 9000),
    "Santhome": (19000, 6.0, "Stable", 14000),
    "Guindy": (15000, 8.0, "Rising", 11000),
    # OMR Corridor (High Growth)
    "Sholinganallur": (12500, 9.0, "Rising Fast", 8500),
    "Perungudi": (13000, 8.5, "Rising Fast", 9000),
    "Taramani": (14000, 8.0, "Rising", 10000),
    "Thoraipakkam": (11500, 10.0, "Rising Fast", 8000),
    "Karapakkam": (9500, 11.0, "Rising Fast", 6500),
    "Medavakkam": (8000, 8.5, "Rising", 5500),
    "Pallikaranai": (8500, 9.0, "Rising", 6000),
    "Perumbakkam": (7000, 12.0, "Rising Fast", 4800),
    "Madipakkam": (10000, 7.0, "Rising", 7000),
    "Velachery": (11000, 6.5, "Rising", 7500),
    "Adambakkam": (11500, 6.5, "Rising", 8000),
    "Nanganallur": (12000, 5.5, "Stable", 8500),
    # South West
    "Chromepet": (8500, 7.0, "Rising", 6000),
    "Pallavaram": (8000, 6.5, "Rising", 5500),
    "Tambaram": (6500, 8.0, "Rising", 4500),
    "Perungalathur": (5500, 10.0, "Rising Fast", 3800),
    "Selaiyur": (6000, 9.0, "Rising", 4200),
    "Pammal": (7500, 6.0, "Stable", 5200),
    "St. Thomas Mount": (12000, 7.5, "Rising", 8500),
    "Kovur": (5000, 8.0, "Rising", 3500),
    "Guduvanchery": (4500, 12.0, "Rising Fast", 3000),
    # West
    "Porur": (11000, 8.0, "Rising", 7500),
    "Virugambakkam": (13000, 6.0, "Stable", 9500),
    "Saligramam": (14000, 5.5, "Stable", 10000),
    "Valasaravakkam": (11000, 7.0, "Rising", 7500),
    "KK Nagar": (13500, 5.5, "Stable", 9500),
    "Maduravoyal": (8500, 8.5, "Rising", 6000),
    "Poonamallee": (6500, 9.0, "Rising", 4500),
    # North
    "Ambattur": (7500, 7.0, "Rising", 5200),
    "Mogappair": (10500, 6.0, "Stable", 7500),
    "Kolathur": (8000, 7.5, "Rising", 5500),
    "Perambur": (9000, 5.0, "Stable", 6500),
    "Villivakkam": (9500, 6.0, "Stable", 6800),
    "Royapuram": (8000, 4.5, "Stable", 5800),
    "Purasaiwakkam": (10000, 5.0, "Stable", 7200),
    "Avadi": (5000, 8.0, "Rising", 3500),
    "Madhavaram": (5500, 9.0, "Rising", 3800),
    "Manali": (4000, 6.0, "Stable", 2800),
    "Puzhal": (5000, 7.0, "Rising", 3500),
    "Sowcarpet": (11000, 4.0, "Stable", 8000),
}


def get_property_prices():
    """Return property price data as list of dicts."""
    return [
        {
            "area": area,
            "avg_price_psf": data[0],
            "yoy_growth_pct": data[1],
            "price_trend": data[2],
            "land_cost_psf": data[3],
        }
        for area, data in CHENNAI_PROPERTY_PRICES.items()
    ]
