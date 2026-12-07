const STATE_TRANSLATIONS = {
  "Andhra Pradesh": { hi: "आंध्र प्रदेश", mr: "आंध्र प्रदेश", ta: "ஆந்திரப் பிரதேசம்", te: "ఆంధ్ర ప్రదేశ్" },
  "Arunachal Pradesh": { hi: "अरुणाचल प्रदेश", mr: "अरुणाचल प्रदेश", ta: "அருணாச்சலப் பிரதேசம்", te: "అరుణాచల్ ప్రదేశ్" },
  "Assam": { hi: "असम", mr: "आसाम", ta: "அசாம்", te: "అసోం" },
  "Bihar": { hi: "बिहार", mr: "बिहार", ta: "பீகார்", te: "బీహార్" },
  "Chhattisgarh": { hi: "छत्तीसगढ़", mr: "छत्तीसगढ", ta: "சத்தீஸ்கர்", te: "ఛత్తీస్‌గఢ్" },
  "Goa": { hi: "गोवा", mr: "गोवा", ta: "கோவா", te: "గోవా" },
  "Gujarat": { hi: "गुजरात", mr: "गुजरात", ta: "குஜராத்", te: "గుజరాత్" },
  "Haryana": { hi: "हरियाणा", mr: "हरियाणा", ta: "ஹரியானா", te: "హర్యానా" },
  "Himachal Pradesh": { hi: "हिमाचल प्रदेश", mr: "हिमाचल प्रदेश", ta: "இமாச்சலப் பிரதேசம்", te: "హిమాచల్ ప్రదేశ్" },
  "Jharkhand": { hi: "झारखंड", mr: "झारखंड", ta: "ஜார்க்கண்ட்", te: "జార్ఖండ్" },
  "Karnataka": { hi: "कर्नाटक", mr: "कर्नाटक", ta: "கர்நாடகா", te: "కర్ణాటక" },
  "Kerala": { hi: "केरल", mr: "केरळ", ta: "கேரளா", te: "కేరళ" },
  "Madhya Pradesh": { hi: "मध्य प्रदेश", mr: "मध्य प्रदेश", ta: "மத்தியப் பிரதேசம்", te: "మధ్య ప్రదేశ్" },
  "Maharashtra": { hi: "महाराष्ट्र", mr: "महाराष्ट्र", ta: "மகாராஷ்டிரா", te: "మహారాష్ట్ర" },
  "Manipur": { hi: "मणिपुर", mr: "मणिपूर", ta: "மணிப்பூர்", te: "మణిపూర్" },
  "Meghalaya": { hi: "मेघालय", mr: "मेघालय", ta: "மேகாலயா", te: "మేఘాలయ" },
  "Mizoram": { hi: "मिज़ोरम", mr: "मिझोराम", ta: "மிசோரம்", te: "మిజోరం" },
  "Nagaland": { hi: "नागालैंड", mr: "नागालँड", ta: "நாகாலாந்து", te: "నాగాలాండ్" },
  "Odisha": { hi: "ओडिशा", mr: "ओडिशा", ta: "ஒடிசா", te: "ఒడిశా" },
  "Punjab": { hi: "पंजाब", mr: "पंजाब", ta: "பஞ்சாப்", te: "పంజాబ్" },
  "Rajasthan": { hi: "राजस्थान", mr: "राजस्थान", ta: "ராஜஸ்தான்", te: "రాజస్థాన్" },
  "Sikkim": { hi: "सिक्किम", mr: "सिक्कीम", ta: "சிக்கிம்", te: "సిక్కిం" },
  "Tamil Nadu": { hi: "तमिलनाडु", mr: "तामिळनाडू", ta: "தமிழ்நாடு", te: "తమిళనాడు" },
  "Telangana": { hi: "तेलंगाना", mr: "तेलंगणा", ta: "தெலுங்கானா", te: "తెలంగాణ" },
  "Tripura": { hi: "त्रिपुरा", mr: "त्रिपुरा", ta: "திரிபுரா", te: "త్రిపుர" },
  "Uttar Pradesh": { hi: "उत्तर प्रदेश", mr: "उत्तर प्रदेश", ta: "உத்தரப் பிரதேசம்", te: "ఉత్తర ప్రదేశ్" },
  "Uttarakhand": { hi: "उत्तराखंड", mr: "उत्तराखंड", ta: "உத்தரகண்ட்", te: "ఉత్తరాఖండ్" },
  "West Bengal": { hi: "पश्चिम बंगाल", mr: "पश्चिम बंगाल", ta: "மேற்கு வங்காளம்", te: "పశ్చిమ బెంగాல்" },
  "Andaman and Nicobar Islands": { hi: "अंडमान और निकोबार", mr: "अंदमान आणि निकोबार", ta: "அந்தமான் நிக்கோபார்", te: "అండమాన్ నికోబార్" },
  "Chandigarh": { hi: "चंडीगढ़", mr: "चंदीगड", ta: "சண்டிகர்", te: "చండీగఢ్" },
  "Dadra and Nagar Haveli and Daman and Diu": { hi: "दादरा और नगर हवेली", mr: "दादरा आणि नगर हवेली", ta: "தாத்ரா நாகர் ஹவேலி", te: "దాద్రా నాగర్ హవేలీ" },
  "Delhi": { hi: "दिल्ली", mr: "दिल्ली", ta: "டெல்லி", te: "ఢిల్లీ" },
  "Jammu and Kashmir": { hi: "जम्मू और कश्मीर", mr: "जम्मू आणि काश्मीर", ta: "ஜம்மு காஷ்மீர்", te: "జమ్మూ కాశ్మీర్" },
  "Ladakh": { hi: "लद्दाख", mr: "लडाख", ta: "லடாக்", te: "లడఖ్" },
  "Lakshadweep": { hi: "लक्षद्वीप", mr: "लक्षद्वीप", ta: "லட்சத்தீவு", te: "లక్షద్వీప్" },
  "Puducherry": { hi: "पुडुचेरी", mr: "पुदुच्चेरी", ta: "புதுச்சேரி", te: "పుదుచ్చేరి" }
};

export function translateState(stateName, lang) {
  if (!lang || lang === "en") return stateName;
  return STATE_TRANSLATIONS[stateName]?.[lang] || stateName;
}

const DISTRICT_TRANSLATIONS = {
  "Lucknow": { hi: "लखनऊ", mr: "लखनौ", ta: "லக்னோ", te: "లక్నో" },
  "Kanpur": { hi: "कानपुर", mr: "कानपूर", ta: "கான்பூர்", te: "కాన్పూర్" },
  "Varanasi": { hi: "वाराणसी", mr: "वाराणसी", ta: "வாரணாசி", te: "వారణాసి" },
  "Agra": { hi: "आगरा", mr: "आग्रा", ta: "ஆக்ரா", te: "ఆగ్రా" },
  "Sehore": { hi: "सीहोर", mr: "सीहोर", ta: "செஹோர்", te: "సెహోర్" },
  "Indore": { hi: "इंदौर", mr: "इंदूर", ta: "இந்தூர்", te: "ఇండోర్" },
  "Bhopal": { hi: "भोपाल", mr: "भोपाळ", ta: "போபால்", te: "భోపాల్" },
  "Pune": { hi: "पुणे", mr: "पुणे", ta: "புனே", te: "పుణె" },
  "Nagpur": { hi: "नागपुर", mr: "नागपूर", ta: "நாக்பூர்", te: "నాగ్‌పూర్" },
  "Nashik": { hi: "नासिक", mr: "नाशिक", ta: "நாசிக்", te: "నాసిక్" },
  "Chennai": { hi: "चेन्नई", mr: "चेन्नई", ta: "சென்னை", te: "చెన్నై" },
  "Coimbatore": { hi: "कोयंबटूर", mr: "कोईम्बतूर", ta: "கோயம்புத்தூர்", te: "కోయంబత్తూరు" },
  "Madurai": { hi: "मदुरै", mr: "मदुराई", ta: "மதுரை", te: "మధురై" },
  "Hyderabad": { hi: "हैदराबाद", mr: "हैदराबाद", ta: "ஹைதராபாத்", te: "హైదరాబాద్" },
  "Warangal": { hi: "वारंगल", mr: "वारंगळ", ta: "வாரங்கல்", te: "వరంగల్" },
  "Jaipur": { hi: "जयपुर", mr: "जयपूर", ta: "ஜெய்ப்பூர்", te: "జైపూర్" },
  "Jodhpur": { hi: "जोधपुर", mr: "जोधपूर", ta: "ஜோத்பூர்", te: "జోధ్‌పూర్" },
  "Ludhiana": { hi: "लुधियाना", mr: "लुधियाना", ta: "லுதியானா", te: "లుధియానా" },
  "Amritsar": { hi: "अमृतसर", mr: "अमृतसर", ta: "அமிர்தசரஸ்", te: "అమృత్‌సర్" },
  "Karnal": { hi: "करनाल", mr: "करनाल", ta: "கர்னால்", te: "కర్నాల్" },
  "Patna": { hi: "पटना", mr: "पाटणा", ta: "பாட்னா", te: "పాట్నా" },
  "Shimla": { hi: "शिमला", mr: "शिमला", ta: "சிம்லா", te: "సిమ్లా" },
  "Kochi": { hi: "कोच्चि", mr: "कोची", ta: "கொச்சி", te: "కొచ్చి" },
  "Ernakulam": { hi: "एर्नाकुलम", mr: "एर्नाकुलम", ta: "எர்ணாகுளம்", te: "ఎర్నాకులం" },
  "Kolkata": { hi: "कोलकाता", mr: "कोलकाता", ta: "கொல்கத்தா", te: "కోల్‌కతా" },
  "Darjeeling": { hi: "दार्जिलिंग", mr: "दार्जिलिंग", ta: "டார்ஜிலிங்", te: "డార్జిలింగ్" },
  "Ahmedabad": { hi: "अहमदाबाद", mr: "अहमदाबाद", ta: "அகமதாபாத்", te: "అహ్మదాబాద్" },
  "Surat": { hi: "सूरत", mr: "सुरत", ta: "சூரத்", te: "సూరత్" },
  "Bengaluru Rural": { hi: "बेंगलुरु ग्रामीण", mr: "बेंगळुरू ग्रामीण", ta: "பெங்களூரு ஊரகம்", te: "బెంగళూరు రూరల్" }
};

const DEVANAGARI_DIGRAPHS = [
  ["sh", "श"], ["ch", "च"], ["th", "थ"], ["dh", "ध"], ["bh", "भ"], ["kh", "ख"],
  ["gh", "घ"], ["jh", "झ"], ["ph", "फ"], ["aa", "आ"], ["ee", "ई"], ["oo", "ऊ"],
  ["ai", "ऐ"], ["au", "औ"]
];
const DEVANAGARI_CHARS = {
  a: "अ", b: "ब", c: "क", d: "द", e: "ए", f: "फ", g: "ग", h: "ह", i: "इ",
  j: "ज", k: "क", l: "ल", m: "म", n: "न", o: "ओ", p: "प", q: "क", r: "र",
  s: "स", t: "त", u: "उ", v: "व", w: "व", x: "क्स", y: "य", z: "ज"
};
const TAMIL_CHARS = {
  a: "அ", b: "ப", c: "ச", d: "த", e: "எ", f: "ப", g: "க", h: "ஹ", i: "இ",
  j: "ஜ", k: "க", l: "ல", m: "ம", n: "ந", o: "ஒ", p: "ப", q: "க", r: "ர",
  s: "ஸ", t: "த", u: "உ", v: "வ", w: "வ", x: "க்ஸ", y: "ய", z: "ஜ"
};
const TELUGU_CHARS = {
  a: "అ", b: "బ", c: "చ", d: "ద", e: "ఎ", f: "ఫ", g: "గ", h: "హ", i: "ఇ",
  j: "జ", k: "క", l: "ల", m: "మ", n: "న", o: "ఒ", p: "ప", q: "క", r: "ర",
  s: "స", t: "త", u: "ఉ", v: "వ", w: "వ", x: "క్స", y: "య", z: "జ"
};

function transliterateWord(word, lang) {
  let w = word.toLowerCase();
  if (lang === "hi" || lang === "mr") {
    for (const [k, v] of DEVANAGARI_DIGRAPHS) w = w.replaceAll(k, v);
    return [...w].map((ch) => DEVANAGARI_CHARS[ch] || ch).join("");
  }
  const map = lang === "ta" ? TAMIL_CHARS : TELUGU_CHARS;
  return [...w].map((ch) => map[ch] || ch).join("");
}

export function translateDistrict(name, lang) {
  if (!lang || lang === "en" || !name) return name;
  if (DISTRICT_TRANSLATIONS[name]?.[lang]) return DISTRICT_TRANSLATIONS[name][lang];
  return name
    .split(" ")
    .map((part) => transliterateWord(part, lang))
    .join(" ");
}
