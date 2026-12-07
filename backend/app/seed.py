import json
from app.extensions import bcrypt, db
from app.models import (
    DiseaseDiagnosis,
    GovtScheme,
    Listing,
    Order,
    RecommendationLog,
    User,
)

SCHEMES_DATA = [
    {
        "name": "Pradhan Mantri Kisan Samman Nidhi",
        "short_name": "PM-KISAN",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Income Support",
        "eligibility": "All landholding farmer families with cultivable land (subject to exclusion criteria for institutional/high-income holders).",
        "benefits": "₹6,000 per year transferred directly to bank accounts in three equal installments of ₹2,000.",
        "how_to_apply": "Register online at pmkisan.gov.in with Aadhaar, bank account, and land records, or visit your nearest CSC / Patwari.",
        "official_url": "https://pmkisan.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Pradhan Mantri Fasal Bima Yojana",
        "short_name": "PMFBY",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Crop Insurance",
        "eligibility": "All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.",
        "benefits": "Comprehensive crop insurance against natural calamities, pests, and diseases. Farmer premium capped at 2% for Kharif, 1.5% for Rabi, and 5% for horticultural crops.",
        "how_to_apply": "Apply via pmfby.gov.in, your bank branch (for KCC holders), or nearest CSC before the seasonal cutoff date.",
        "official_url": "https://pmfby.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Kisan Credit Card",
        "short_name": "KCC",
        "ministry": "Ministry of Finance / NABARD",
        "category": "Credit & Loans",
        "eligibility": "Individual/joint farmers, tenant farmers, oral lessees, and SHGs engaged in agriculture, dairy, or fisheries.",
        "benefits": "Short-term credit for seeds, fertilizers, and working capital at 7% interest, with 3% interest subvention for prompt repayment (effective 4% p.a.).",
        "how_to_apply": "Submit application with Aadhaar, PAN, and land/crop details at any commercial bank, RRB, or cooperative bank.",
        "official_url": "https://www.nabard.org",
        "state_scope": "All India",
    },
    {
        "name": "Soil Health Card Scheme",
        "short_name": "Soil Health Card",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Soil & Inputs",
        "eligibility": "All farmers across India.",
        "benefits": "Free soil testing every 2 years with crop-wise fertilizer and micronutrient recommendations to cut input costs and boost yield.",
        "how_to_apply": "Contact your local Krishi Vigyan Kendra (KVK) or state agriculture department to submit soil samples.",
        "official_url": "https://soilhealth.dac.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "National Agriculture Market",
        "short_name": "e-NAM",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Market & Mandi",
        "eligibility": "Farmers, FPOs, and licensed traders in participating APMC mandis.",
        "benefits": "Pan-India electronic trading portal linking APMC mandis for transparent price discovery and direct online payment.",
        "how_to_apply": "Register free at enam.gov.in or at your local e-NAM mandi helpdesk with Aadhaar and bank passbook.",
        "official_url": "https://enam.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Pradhan Mantri Krishi Sinchayee Yojana",
        "short_name": "PMKSY",
        "ministry": "Ministry of Jal Shakti & Agriculture",
        "category": "Irrigation",
        "eligibility": "Individual farmers, FPOs, and water user associations.",
        "benefits": "Financial subsidy (up to 55% for small/marginal farmers) on drip and sprinkler micro-irrigation systems under 'Per Drop More Crop'.",
        "how_to_apply": "Apply through your state agriculture/horticulture portal or district agriculture office.",
        "official_url": "https://pmksy.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan",
        "short_name": "PM-KUSUM",
        "ministry": "Ministry of New and Renewable Energy",
        "category": "Solar & Energy",
        "eligibility": "Individual farmers, cooperatives, and panchayats.",
        "benefits": "Up to 60% subsidy (30% Central + 30% State) for standalone solar water pumps and grid-connected solarization.",
        "how_to_apply": "Apply only through your state's official nodal agency portal listed on pmkusum.mnre.gov.in.",
        "official_url": "https://pmkusum.mnre.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Paramparagat Krishi Vikas Yojana",
        "short_name": "PKVY",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Organic Farming",
        "eligibility": "Farmers willing to form clusters of 20+ hectares for organic farming.",
        "benefits": "Financial assistance of ₹31,500 per hectare over 3 years for organic inputs, certification, and marketing.",
        "how_to_apply": "Form a cluster with neighboring farmers and apply through your district agriculture office or pgsindia-ncof.gov.in.",
        "official_url": "https://pgsindia-ncof.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Agriculture Infrastructure Fund",
        "short_name": "AIF",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Credit & Loans",
        "eligibility": "Farmers, FPOs, PACS, agri-entrepreneurs, and startups.",
        "benefits": "3% interest subvention and credit guarantee for loans up to ₹2 crore to build warehouses, cold storage, and sorting units.",
        "how_to_apply": "Submit project proposal online at agriinfra.dac.gov.in.",
        "official_url": "https://agriinfra.dac.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "Sub-Mission on Agricultural Mechanization",
        "short_name": "SMAM",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Machinery",
        "eligibility": "Individual farmers (priority to SC/ST, women, and small/marginal farmers) and Custom Hiring Centres.",
        "benefits": "40% to 50% subsidy on tractors, power tillers, rotavators, and combine harvesters.",
        "how_to_apply": "Register on agrimachinery.nic.in and submit quotation from an approved dealer.",
        "official_url": "https://agrimachinery.nic.in",
        "state_scope": "All India",
    },
    {
        "name": "Mission for Integrated Development of Horticulture",
        "short_name": "MIDH",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Horticulture",
        "eligibility": "Farmers cultivating fruits, vegetables, spices, flowers, or plantation crops.",
        "benefits": "Subsidy for quality planting material, polyhouses, shade nets, and post-harvest packhouses.",
        "how_to_apply": "Apply via your State Horticulture Mission office or midh.gov.in.",
        "official_url": "https://midh.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "National Food Security Mission",
        "short_name": "NFSM",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Soil & Inputs",
        "eligibility": "Farmers in identified NFSM districts growing rice, wheat, pulses, coarse cereals, or millets.",
        "benefits": "Subsidized high-yielding seeds, micronutrients, plant protection chemicals, and farm demonstrations.",
        "how_to_apply": "Contact your Block Agriculture Officer or local KVK.",
        "official_url": "https://www.nfsm.gov.in",
        "state_scope": "All India",
    },
    {
        "name": "National Livestock Mission",
        "short_name": "NLM",
        "ministry": "Ministry of Fisheries, Animal Husbandry & Dairying",
        "category": "Livestock",
        "eligibility": "Individual farmers, FPOs, SHGs, and entrepreneurs in goat, sheep, poultry, or fodder farming.",
        "benefits": "50% capital subsidy (up to ₹50 lakh) for breed development, poultry/goatary units, and fodder production.",
        "how_to_apply": "Apply online through nlm.udyamimitra.in with a viable project report.",
        "official_url": "https://nlm.udyamimitra.in",
        "state_scope": "All India",
    },
    {
        "name": "Rashtriya Gokul Mission",
        "short_name": "RGM",
        "ministry": "Ministry of Fisheries, Animal Husbandry & Dairying",
        "category": "Livestock",
        "eligibility": "Dairy farmers, Gaushalas, and cooperatives.",
        "benefits": "Free/subsidized artificial insemination, sex-sorted semen, and breed multiplication farms for indigenous cattle.",
        "how_to_apply": "Contact your nearest Government Veterinary Hospital or State Livestock Development Board.",
        "official_url": "https://dahd.nic.in",
        "state_scope": "All India",
    },
    {
        "name": "Rashtriya Krishi Vikas Yojana",
        "short_name": "RKVY-RAFTAAR",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Income Support",
        "eligibility": "State-led projects, farmer groups, and agri-startups.",
        "benefits": "Flexible state-level funding for crop diversification, seed production, and agri-business incubation.",
        "how_to_apply": "Apply through your State Agriculture Department or RKVY-RAFTAAR agribusiness incubators.",
        "official_url": "https://rkvy.nic.in",
        "state_scope": "All India",
    },
    {
        "name": "Pradhan Mantri Kisan Maan Dhan Yojana",
        "short_name": "PM-KMY",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "category": "Income Support",
        "eligibility": "Small and marginal farmers aged 18–40 years with up to 2 hectares of cultivable land.",
        "benefits": "Assured monthly pension of ₹3,000 after attaining age 60, with matching government contribution.",
        "how_to_apply": "Enroll at your nearest Common Service Centre (CSC) with Aadhaar and bank account.",
        "official_url": "https://maandhan.in",
        "state_scope": "All India",
    },
]


def seed_database():
    if GovtScheme.query.count() == 0:
        for item in SCHEMES_DATA:
            db.session.add(GovtScheme(**item))
        db.session.commit()

    if User.query.count() > 0:
        return

    pw_farmer = bcrypt.generate_password_hash("farmer123").decode("utf-8")
    pw_buyer = bcrypt.generate_password_hash("buyer123").decode("utf-8")

    ramesh = User(
        name="Ramesh Patidar",
        email="ramesh@agri.in",
        phone="9826012345",
        password_hash=pw_farmer,
        role="farmer",
        state="Madhya Pradesh",
        district="Sehore",
        village="Bilkisganj",
        preferred_lang="hi",
    )
    sunita = User(
        name="Sunita Devi",
        email="sunita@agri.in",
        phone="9812098765",
        password_hash=pw_farmer,
        role="farmer",
        state="Haryana",
        district="Karnal",
        village="Nissing",
        preferred_lang="en",
    )
    vikram = User(
        name="Vikram Mehta",
        email="vikram@mandibuyer.in",
        phone="9820155443",
        password_hash=pw_buyer,
        role="buyer",
        state="Maharashtra",
        district="Pune",
        village="Market Yard",
        preferred_lang="en",
    )
    db.session.add_all([ramesh, sunita, vikram])
    db.session.commit()

    listings = [
        Listing(
            farmer_id=ramesh.id,
            title="Sharbati Wheat — Grade A (Sehore)",
            crop_name="Wheat",
            category="Grains",
            quantity_kg=2400,
            price_per_kg=31.5,
            state="Madhya Pradesh",
            district="Sehore",
            mandi_name="Sehore Krishi Upaj Mandi",
            description="Sun-dried Sharbati wheat harvested in March, low moisture (<11%), packed in 50 kg jute bags.",
        ),
        Listing(
            farmer_id=ramesh.id,
            title="JS-9560 Soybean — Clean Lot",
            crop_name="Soybean",
            category="Oilseeds",
            quantity_kg=1800,
            price_per_kg=46.0,
            state="Madhya Pradesh",
            district="Sehore",
            mandi_name="Ashta Mandi",
            description="Machine-cleaned soybean, 18% oil content, ready for pickup.",
        ),
        Listing(
            farmer_id=sunita.id,
            title="1121 Basmati Paddy — Aged",
            crop_name="Paddy",
            category="Grains",
            quantity_kg=3500,
            price_per_kg=38.0,
            state="Haryana",
            district="Karnal",
            mandi_name="Karnal Anaj Mandi",
            description="Long-grain 1121 Basmati paddy, zero admixture, moisture tested.",
        ),
        Listing(
            farmer_id=sunita.id,
            title="Desi Chana (Chickpea) — Bold Seed",
            crop_name="Chickpea",
            category="Pulses",
            quantity_kg=950,
            price_per_kg=62.0,
            state="Haryana",
            district="Karnal",
            mandi_name="Gharaunda Mandi",
            description="Naturally grown desi chana, ideal for dal mills and retail.",
        ),
    ]
    db.session.add_all(listings)
    db.session.commit()

    order = Order(
        listing_id=listings[0].id,
        buyer_id=vikram.id,
        quantity_kg=500,
        total_price=15750.0,
        message="Need 500 kg delivered to Pune transport nagar by Friday.",
        status="pending",
    )
    db.session.add(order)

    diag = DiseaseDiagnosis(
        user_id=ramesh.id,
        crop_type="Tomato",
        image_path="/uploads/sample_leaf.jpg",
        predicted_disease="Tomato Early Blight",
        confidence=91.4,
        treatment="Spray Mancozeb 75% WP (2.5 g/litre) at 10-day intervals.",
        prevention="Avoid overhead irrigation and remove lower infected leaves.",
    )
    db.session.add(diag)

    rec = RecommendationLog(
        user_id=ramesh.id,
        land_size_acres=4.0,
        budget_inr=60000,
        soil_type="Black",
        water_availability="Medium",
        state="Madhya Pradesh",
        season="Kharif",
        recommended_crops_json=json.dumps(["Soybean", "Maize", "Pigeon Pea (Tur)"]),
        estimated_cost=48000,
        expected_yield="32–36 quintals",
        expected_profit=96000,
    )
    db.session.add(rec)
    db.session.commit()
