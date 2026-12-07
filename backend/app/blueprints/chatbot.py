from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.utils.validators import clean_str

chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/api/chatbot")

KNOWLEDGE_BASE = [
    {
        "keywords": ["blight", "leaf", "spot", "rust", "disease", "fungus", "पत्ती", "रोग", "झुलसा", "धब्बा"],
        "en": (
            "For leaf spots or blight, remove heavily infected leaves first and avoid overhead watering. "
            "You can upload a clear photo of the leaf in the Crop Disease section for a detailed check, "
            "or spray Copper Oxychloride (2.5 g/litre) as a general preventive if fungal spots are spreading."
        ),
        "hi": (
            "पत्ती पर धब्बे या झुलसा दिखने पर पहले संक्रमित पत्तियों को हटा दें और ऊपर से सिंचाई न करें। "
            "सटीक जांच के लिए 'फसल रोग जांच' पेज पर पत्ती की साफ फोटो अपलोड करें। "
            "फफूंद फैलने पर कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर पानी) का छिड़काव मददगार होता है।"
        ),
    },
    {
        "keywords": ["pm-kisan", "kisan", "scheme", "subsidy", "kcc", "loan", "insurance", "योजना", "किसान", "बीमा", "कर्ज"],
        "en": (
            "Under PM-KISAN, eligible landholding farmers receive ₹6,000/year in three installments. "
            "For crop insurance, check PMFBY before sowing deadlines, and for low-interest credit (4% p.a. with prompt repayment), "
            "apply for a Kisan Credit Card (KCC) at your nearest bank or CSC. Visit the Govt Schemes page for all 16+ schemes."
        ),
        "hi": (
            "पीएम-किसान योजना में पात्र किसानों को सालाना ₹6,000 तीन किस्तों में मिलते हैं। "
            "फसल बीमा के लिए बुवाई से पहले PMFBY देखें, और कम ब्याज (समय पर चुकाने पर 4%) पर कर्ज के लिए "
            "नजदीकी बैंक या CSC से किसान क्रेडिट कार्ड (KCC) बनवाएं। सभी योजनाओं की जानकारी 'सरकारी योजनाएं' पेज पर देखें।"
        ),
    },
    {
        "keywords": ["cow", "buffalo", "goat", "milk", "fever", "mastitis", "livestock", "गाय", "भैंस", "बकरी", "पशु", "दूध", "बुखार"],
        "en": (
            "If your cattle or goat has fever, reduced milk, or swelling, isolate the animal and keep clean drinking water nearby. "
            "Use the Livestock Care tool to select the exact symptoms for a preliminary assessment, and contact your block veterinary officer if fever persists."
        ),
        "hi": (
            "यदि गाय, भैंस या बकरी को बुखार है, दूध कम हो गया है या थन में सूजन है, तो पशु को अलग रखें और साफ पानी दें। "
            "प्राथमिक जांच के लिए 'पशु स्वास्थ्य' पेज पर लक्षण चुनें और बुखार बना रहने पर नजदीकी पशु चिकित्सक से संपर्क करें।"
        ),
    },
    {
        "keywords": ["soil", "fertilizer", "urea", "dap", "npk", "मिट्टी", "खाद", "यूरिया"],
        "en": (
            "Always test your soil every 2 years under the Soil Health Card scheme before applying heavy urea or DAP. "
            "Adding well-decomposed farmyard manure (FYM) or vermicompost improves water retention and reduces fertilizer cost."
        ),
        "hi": (
            "ज्यादा यूरिया या डीएपी डालने से पहले हर 2 साल में 'मृदा स्वास्थ्य कार्ड' योजना के तहत मिट्टी की जांच जरूर कराएं। "
            "सड़ी हुई गोबर की खाद या वर्मीकम्पोस्ट डालने से मिट्टी की नमी बनी रहती है और खाद का खर्च घटता है।"
        ),
    },
    {
        "keywords": ["sell", "price", "mandi", "buyer", "market", "बेचना", "मंडी", "भाव", "खरीदार"],
        "en": (
            "You can list your harvest directly on the Marketplace with your district and mandi reference price. "
            "Buyers can send quantity inquiries, and you can accept or reject orders from your dashboard."
        ),
        "hi": (
            "आप अपनी फसल सीधे 'बाज़ार (Marketplace)' पेज पर अपने जिले और मंडी भाव के साथ सूचीबद्ध कर सकते हैं। "
            "खरीदार सीधे ऑर्डर भेज सकते हैं, जिन्हें आप अपनी सुविधा अनुसार स्वीकार या अस्वीकार कर सकते हैं।"
        ),
    },
]


@chatbot_bp.post("/ask")
@jwt_required()
def ask_chatbot():
    data = request.get_json(silent=True) or {}
    message = clean_str(data.get("message"), 500).lower()
    lang = clean_str(data.get("lang") or "en", 10).lower()
    if lang not in {"en", "hi"}:
        lang = "en"

    if not message:
        return jsonify({"error": "Please enter a question."}), 400

    for entry in KNOWLEDGE_BASE:
        if any(kw in message for kw in entry["keywords"]):
            return jsonify({"reply": entry[lang], "lang": lang}), 200

    fallback = {
        "en": (
            "I can help with crop diseases, livestock symptoms, soil & fertilizer advice, "
            "government schemes (like PM-KISAN, PMFBY, KCC), and selling on the marketplace. "
            "Try asking about a specific crop, symptom, or scheme."
        ),
        "hi": (
            "मैं फसल रोग, पशु स्वास्थ्य, मिट्टी व खाद, सरकारी योजनाओं (जैसे पीएम-किसान, PMFBY, KCC) "
            "और मंडी/बाज़ार से जुड़े सवालों में मदद कर सकता हूँ। कृपया किसी फसल, लक्षण या योजना के बारे में पूछें।"
        ),
    }
    return jsonify({"reply": fallback[lang], "lang": lang}), 200
