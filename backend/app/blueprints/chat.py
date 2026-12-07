import json
import os
import time
import requests
from flask import Blueprint, Response, jsonify, request, stream_with_context
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.blueprints.dashboard import fetch_weather
from app.extensions import db
from app.models import ChatMessage, DiseaseDiagnosis, RecommendationLog, User
from app.utils.validators import clean_str

chat_bp = Blueprint("chat", __name__, url_prefix="/api/chat")

# Simple in-memory rate limiter: max 20 messages per minute per user
_RATE_BUCKETS = {}

LANG_NAMES = {
    "en": "English",
    "hi": "Hindi (हिन्दी)",
    "mr": "Marathi (मराठी)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
}

TOPIC_RESPONSES = [
    {
        "keywords": ["yellow", "tomato", "leaf", "leaves", "blight", "spot", "पत्ती", "पीली", "टमाटर", "पाने", "पिवळी", "இலை", "மஞ்சள்", "ఆకు", "పసుపు"],
        "en": "Yellowing tomato leaves usually happen due to:\n1. Overwatering or poor drainage — check soil before watering.\n2. Nitrogen deficiency — apply a light top-dressing of urea or vermicompost.\n3. Early Blight (if brown spots appear) — remove lower infected leaves and spray Mancozeb (2.5 g/litre).",
        "hi": "टमाटर की पत्तियाँ पीली होने के 3 मुख्य कारण हैं:\n1. ज्यादा पानी या जलभराव — मिट्टी सूखने पर ही सिंचाई करें।\n2. नाइट्रोजन की कमी — हल्की मात्रा में यूरिया या वर्मीकम्पोस्ट डालें।\n3. अगेती झुलसा (भूरे धब्बे दिखें तो) — नीचे की खराब पत्तियाँ हटाएं और मैंकोजेब (2.5 ग्राम/लीटर) का छिड़काव करें।",
        "mr": "टोमॅटोची पाने पिवळी पडण्याची ३ मुख्य कारणे:\n1. जास्त पाणी — माती सुकल्यावरच पाणी द्या.\n2. नत्राची कमतरता — थोडे युरिया किंवा गांडूळ खत द्या.\n3. करपा रोग (तपकिरी डाग असल्यास) — खालची खराब पाने काढा आणि मॅन्कोझेब (2.5 ग्रॅम/लिटर) फवारणी करा.",
        "ta": "தக்காளி இலைகள் மஞ்சளாக மாற 3 காரணங்கள்:\n1. அதிக நீர் — மண் காய்ந்த பிறகே நீர் பாய்ச்சவும்.\n2. நைட்ரஜன் குறைபாடு — சிறிது யூரியா அல்லது மண்புழு உரம் இடவும்.\n3. இலைப்புள்ளி நோய் — பாதிக்கப்பட்ட கீழ் இலைகளை அகற்றி மேன்கோசெப் (2.5 கிராம்/லிட்டர்) தெளிக்கவும்.",
        "te": "టమోటా ఆకులు పసుపు రంగులోకి మారడానికి 3 కారణాలు:\n1. ఎక్కువ నీరు — నేల ఆరిన తర్వాతే నీరు పెట్టండి.\n2. నత్రజని లోపం — కొద్దిగా యూరియా లేదా వర్మీకంపోస్ట్ వేయండి.\n3. ఆకు మచ్చ తెగులు — కింది పాడైన ఆకులను తీసి మాంకోజెబ్ (2.5 గ్రా/లీటర్) పిచికారీ చేయండి.",
    },
    {
        "keywords": ["pm-kisan", "kisan", "scheme", "kcc", "pmfby", "apply", "पीएम-किसान", "योजना", "आवेदन", "अर्ज", "விண்ணப்ப", "దరఖాస్తు"],
        "en": "How to apply for PM-KISAN (₹6,000/year):\n1. Keep your Aadhaar card, bank passbook, and land record (Khatauni) ready.\n2. Visit pmkisan.gov.in (New Farmer Registration) or your nearest CSC.\n3. Complete e-KYC with Aadhaar OTP to receive ₹2,000 every 4 months.",
        "hi": "पीएम-किसान (₹6,000/साल) के लिए आवेदन कैसे करें:\n1. आधार कार्ड, बैंक पासबुक और जमीन के कागज (खतौनी) तैयार रखें।\n2. pmkisan.gov.in पर जाएं या नजदीकी CSC केंद्र में रजिस्ट्रेशन कराएं।\n3. आधार OTP से e-KYC पूरा करें ताकि हर 4 महीने में ₹2,000 सीधे खाते में आएं।",
        "mr": "पीएम-किसान (₹6,000/वर्ष) साठी अर्ज:\n1. आधार कार्ड, बँक पासबुक आणि ७/१२ उतारा तयार ठेवा.\n2. pmkisan.gov.in वर किंवा जवळच्या CSC केंद्रात नोंदणी करा.\n3. आधार OTP ने e-KYC पूर्ण करा.",
        "ta": "PM-KISAN (ஆண்டுக்கு ₹6,000) விண்ணப்பிக்க:\n1. ஆதார் அட்டை, வங்கி கணக்கு மற்றும் நில ஆவணங்களை தயாராக வைக்கவும்.\n2. pmkisan.gov.in அல்லது அருகிலுள்ள CSC மையத்தில் பதிவு செய்யவும்.\n3. ஆதார் OTP மூலம் e-KYC முடிக்கவும்.",
        "te": "PM-KISAN (సంవత్సరానికి ₹6,000) కోసం దరఖాస్తు:\n1. ఆధార్ కార్డు, బ్యాంక్ పాస్‌బుక్, భూమి పత్రాలు సిద్ధంగా ఉంచండి.\n2. pmkisan.gov.in లో లేదా సమీప CSC లో నమోదు చేసుకోండి.\n3. ఆధార్ OTP తో e-KYC పూర్తి చేయండి.",
    },
    {
        "keywords": ["fertilizer", "wheat", "urea", "dap", "npk", "खाद", "गेहूँ", "यूरिया", "खत", "गहू", "உரம்", "கோதுமை", "ఎరువు", "గోధుమ"],
        "en": "Best fertilizer schedule for Wheat (per acre):\n1. At sowing (basal): 50 kg DAP + 20 kg MOP.\n2. First irrigation (21 days): 45 kg Urea.\n3. Second irrigation (45 days): 45 kg Urea.\nTip: Check your Soil Health Card before adding extra urea.",
        "hi": "गेहूँ के लिए सही खाद (प्रति एकड़):\n1. बुवाई के समय: 50 किलो DAP + 20 किलो पोटाश (MOP)।\n2. पहली सिंचाई (21 दिन पर): 45 किलो यूरिया।\n3. दूसरी सिंचाई (45 दिन पर): 45 किलो यूरिया।\nसलाह: अतिरिक्त यूरिया डालने से पहले मृदा स्वास्थ्य कार्ड जरूर देखें।",
        "mr": "गव्हासाठी खत व्यवस्थापन (प्रति एकर):\n1. पेरणीवेळी: 50 किलो DAP + 20 किलो पोटाश.\n2. पहिल्या पाण्यावेळी (21 दिवस): 45 किलो युरिया.\n3. दुसऱ्या पाण्यावेळी (45 दिवस): 45 किलो युरिया.",
        "ta": "கோதுமைக்கு உர அட்டவணை (ஏக்கருக்கு):\n1. விதைக்கும்போது: 50 கிலோ DAP + 20 கிலோ பொட்டாஷ்.\n2. முதல் நீர்ப்பாசனம் (21 நாள்): 45 கிலோ யூரியா.\n3. இரண்டாவது நீர்ப்பாசனம் (45 நாள்): 45 கிலோ யூரியா.",
        "te": "గోధుమకు ఎరువుల షెడ్యూల్ (ఎకరాకు):\n1. విత్తే సమయంలో: 50 కిలోల DAP + 20 కిలోల పొటాష్.\n2. మొదటి నీటి తడి (21 రోజులు): 45 కిలోల యూరియా.\n3. రెండో నీటి తడి (45 రోజులు): 45 కిలోల యూరియా.",
    },
]

FAQ_FALLBACK = {
    "en": "I can help with crop diseases, wheat/soybean fertilizers, PM-KISAN & KCC schemes, livestock health, and mandi prices. Ask a specific question or tap a quick chip above.",
    "hi": "मैं फसल रोग, खाद, पीएम-किसान व KCC योजना, पशु स्वास्थ्य और मंडी भाव में मदद कर सकता हूँ। कृपया अपना सवाल पूछें या ऊपर दिए बटन दबाएं।",
    "mr": "मी पीक रोग, खते, पीएम-किसान आणि KCC योजना, पशु आरोग्य आणि बाजारभावाबद्दल मदत करू शकतो.",
    "ta": "பயிர் நோய்கள், உரங்கள், PM-KISAN திட்டம், கால்நடை நலம் மற்றும் சந்தை விலை பற்றி கேளுங்கள்.",
    "te": "పంట వ్యాధులు, ఎరువులు, PM-KISAN పథకం, పశువుల ఆరోగ్యం మరియు మార్కెట్ ధరల గురించి అడగండి.",
}


def smart_local_reply(message, lang):
    lower = message.lower()
    for topic in TOPIC_RESPONSES:
        if any(kw in lower for kw in topic["keywords"]):
            return topic.get(lang, topic["en"])
    return FAQ_FALLBACK.get(lang, FAQ_FALLBACK["en"])


def check_rate_limit(user_id):
    now = time.time()
    bucket = [t for t in _RATE_BUCKETS.get(user_id, []) if now - t < 60]
    if len(bucket) >= 20:
        return False
    bucket.append(now)
    _RATE_BUCKETS[user_id] = bucket
    return True


def build_farmer_context(user):
    latest_leaf = (
        DiseaseDiagnosis.query.filter_by(user_id=user.id)
        .order_by(DiseaseDiagnosis.created_at.desc())
        .first()
    )
    latest_plan = (
        RecommendationLog.query.filter_by(user_id=user.id)
        .order_by(RecommendationLog.created_at.desc())
        .first()
    )
    weather = fetch_weather(user.district or user.state or "Indore")
    parts = [
        f"Farmer: {user.name}, Location: {user.district or ''}, {user.state or ''}.",
        f"Main crops: {user.crops or 'Wheat, Soybean'}.",
        f"Current weather: {weather.get('temp_c')}°C, {weather.get('condition')}.",
    ]
    if latest_leaf:
        parts.append(
            f"Latest leaf check: {latest_leaf.predicted_disease} ({latest_leaf.confidence}% confidence) on {latest_leaf.crop_type}."
        )
    if latest_plan:
        parts.append(
            f"Latest crop plan: {latest_plan.season}, {latest_plan.soil_type} soil, {latest_plan.land_size_acres} acres."
        )
    return " ".join(parts)


@chat_bp.get("/history")
@jwt_required()
def get_history():
    user_id = int(get_jwt_identity())
    rows = (
        ChatMessage.query.filter_by(user_id=user_id)
        .order_by(ChatMessage.created_at.asc())
        .limit(50)
        .all()
    )
    return jsonify({"messages": [r.to_dict() for r in rows]}), 200


@chat_bp.delete("/history")
@jwt_required()
def clear_history():
    user_id = int(get_jwt_identity())
    ChatMessage.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({"message": "Chat cleared."}), 200


@chat_bp.post("")
@jwt_required()
def chat():
    user_id = int(get_jwt_identity())
    if not check_rate_limit(user_id):
        return jsonify({"error": "Too many messages. Please wait a minute."}), 429

    user = User.query.get_or_404(user_id)
    data = request.get_json(silent=True) or {}
    message = clean_str(data.get("message"), 800)
    lang = clean_str(data.get("lang") or user.preferred_lang or "en", 10).lower()
    if lang not in LANG_NAMES:
        lang = "en"

    if not message:
        return jsonify({"error": "Please enter a question."}), 400

    db.session.add(ChatMessage(user_id=user_id, role="user", content=message, lang=lang))
    db.session.commit()

    api_key = os.getenv("ANTHROPIC_API_KEY", "").strip()
    context_str = build_farmer_context(user)

    def generate():
        full_reply = ""
        used_fallback = False

        if api_key and not api_key.startswith("your_"):
            system_prompt = (
                f"You are KisanMitra Sahayak, a patient, respectful agriculture helper for Indian farmers. "
                f"Answer ONLY in {LANG_NAMES[lang]}. Use short, simple sentences, step-by-step, with no jargon. "
                f"Never guess dangerous pesticide dosages. If an animal is in severe distress or there is poisoning, "
                f"tell the farmer to contact a local vet or Krishi Vigyan Kendra (KVK) immediately. "
                f"Farmer context: {context_str}"
            )
            try:
                resp = requests.post(
                    "https://api.anthropic.com/v1/messages",
                    headers={
                        "x-api-key": api_key,
                        "anthropic-version": "2023-06-01",
                        "content-type": "application/json",
                    },
                    json={
                        "model": "claude-3-5-haiku-latest",
                        "max_tokens": 450,
                        "stream": True,
                        "system": system_prompt,
                        "messages": [{"role": "user", "content": message}],
                    },
                    stream=True,
                    timeout=20,
                )
                if resp.status_code == 200:
                    for line in resp.iter_lines(decode_unicode=True):
                        if not line or not line.startswith("data: "):
                            continue
                        payload_str = line[6:]
                        if payload_str == "[DONE]":
                            break
                        try:
                            evt = json.loads(payload_str)
                            if evt.get("type") == "content_block_delta":
                                chunk = evt.get("delta", {}).get("text", "")
                                if chunk:
                                    full_reply += chunk
                                    yield f"data: {json.dumps({'text': chunk})}\n\n"
                        except json.JSONDecodeError:
                            continue
                else:
                    used_fallback = True
            except requests.RequestException:
                used_fallback = True
        else:
            used_fallback = True

        if used_fallback or not full_reply:
            full_reply = smart_local_reply(message, lang)
            yield f"data: {json.dumps({'text': full_reply, 'fallback': True})}\n\n"

        db.session.add(ChatMessage(user_id=user_id, role="assistant", content=full_reply, lang=lang))
        db.session.commit()
        yield f"data: {json.dumps({'done': True})}\n\n"

    return Response(stream_with_context(generate()), mimetype="text/event-stream")
