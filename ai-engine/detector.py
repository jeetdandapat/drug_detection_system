# ai-engine/detector.py
"""
Drug Trafficking Detection Engine
NLP + ML based detection of drug-related messages, slang, and coded language
"""

import re
import json
import numpy as np
from typing import List, Dict, Optional, Tuple
from pathlib import Path
import joblib
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
import emoji

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('averaged_perceptron_tagger', quiet=True)


# ─────────────────────────────────────────────
# Comprehensive Drug Slang & Coded Language Dictionary
# ─────────────────────────────────────────────
DRUG_SLANG = {
    # Heroin
    "heroin": ["smack", "horse", "dope", "gear", "brown", "h", "junk", "skag", "black tar", "china white", "mud"],
    # Cocaine
    "cocaine": ["coke", "snow", "blow", "charlie", "powder", "white", "nose candy", "yayo", "coca", "flake", "girl"],
    # Methamphetamine
    "meth": ["ice", "crystal", "glass", "tina", "speed", "crank", "tweak", "chalk", "go-fast"],
    # MDMA
    "mdma": ["molly", "ecstasy", "e", "x", "mandy", "pills", "beans", "rolls"],
    # Cannabis
    "cannabis": ["weed", "ganja", "mary jane", "grass", "pot", "herb", "bud", "loud", "kush", "420", "dope", "chronic", "reefer", "trees", "green", "चरस", "गांजा"],
    # LSD
    "lsd": ["acid", "tabs", "blotter", "lucy", "dose", "trips", "paper"],
    # Prescription opioids
    "opioids": ["percs", "blues", "xan", "bars", "oxy", "vikes", "norco", "lean", "syrup", "purple drank"],
    # General coded language
    "coded": ["pack", "plug", "score", "drop", "pickup", "eight ball", "quarter", "half", "sack", "brick", "key"],
    # Hindi/Urdu drug terms
    "hindi": ["माल", "सप्लाई", "अफीम", "भांग", "स्मैक", "नशा", "गोली"],
    # Transaction indicators
    "transaction": ["cash only", "no cop", "clean", "pure", "fire", "legit", "good stuff", "fire pack", "hmu", "slide", "ting"]
}

# Flatten for quick lookup
ALL_DRUG_TERMS = {}
for category, terms in DRUG_SLANG.items():
    for term in terms:
        ALL_DRUG_TERMS[term.lower()] = category

# Suspicious patterns (regex)
SUSPICIOUS_PATTERNS = [
    r'\b\d+\s*g(?:ram)?s?\b',           # Weight mentions: 1g, 5 grams
    r'\b\d+\s*oz\b',                     # Ounces
    r'\$\d+\s*(?:per|/|a)\s*\w+',       # Pricing: $50 per gram
    r'\bdm\s*(?:me|for|to)\b',           # DM requests
    r'\bhit\s*me\s*up\b',               # Contact requests
    r'\btel(?:egram)?\s*[:@]\s*\w+',    # Telegram handles
    r'\bsnap(?:chat)?\s*[:@]\s*\w+',    # Snapchat handles
    r'\b(?:2[0-4]\d|25[0-5]|[01]?\d\d?)\.\d+\s*(?:btc|eth|usdt)\b',  # Crypto
    r'\bno\s*(?:face|front|meet)\b',    # Anonymous transaction
    r'\b(?:free|trial|sample)\s*(?:pack|bag|sample)\b',  # Free samples
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in SUSPICIOUS_PATTERNS]

# Platform-specific risk multipliers
PLATFORM_RISK = {
    'telegram': 1.3,
    'instagram': 1.1,
    'facebook': 1.0,
    'whatsapp': 1.2,
    'twitter': 0.9,
    'other': 1.0
}

# Emoji drug codes
DRUG_EMOJIS = {
    '🌿': 'cannabis', '🍃': 'cannabis', '💨': 'cannabis/smoking',
    '❄️': 'cocaine/meth', '⛄': 'cocaine', '🤍': 'cocaine',
    '💊': 'pills', '🔮': 'mdma/pills', '🌈': 'lsd',
    '🍄': 'mushrooms', '🐉': 'heroin', '🐎': 'heroin',
    '💉': 'injection drugs', '🧪': 'meth/chemicals',
    '🔥': 'quality indicator', '⚡': 'stimulants',
}


class DrugDetector:
    """Core NLP-based drug detection engine"""

    def __init__(self, model_path: Optional[str] = None):
        self.stemmer = PorterStemmer()
        self.stop_words = set(stopwords.words('english'))
        self.model = None
        self.vectorizer = None
        
        if model_path and Path(model_path).exists():
            self._load_model(model_path)

    def _load_model(self, model_path: str):
        try:
            data = joblib.load(model_path)
            self.model = data.get('model')
            self.vectorizer = data.get('vectorizer')
        except Exception as e:
            print(f"Could not load model: {e}. Using rule-based detection.")

    def preprocess_text(self, text: str) -> str:
        """Clean and normalize text for analysis"""
        # Convert emojis to text descriptions
        text = emoji.demojize(text)
        # Lowercase
        text = text.lower()
        # Remove special characters but keep spaces and basic punctuation
        text = re.sub(r'[^\w\s@#.]', ' ', text)
        # Collapse whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def extract_emojis(self, text: str) -> List[str]:
        """Extract drug-related emojis from text"""
        found = []
        for char in text:
            if char in DRUG_EMOJIS:
                found.append(f"{char} ({DRUG_EMOJIS[char]})")
        return found

    def find_drug_keywords(self, text: str) -> Dict[str, List[str]]:
        """Find drug-related keywords by category"""
        found = {}
        text_lower = text.lower()
        
        for term, category in ALL_DRUG_TERMS.items():
            # Use word boundary matching for short terms
            pattern = r'\b' + re.escape(term) + r'\b' if len(term) > 2 else re.escape(term)
            if re.search(pattern, text_lower):
                if category not in found:
                    found[category] = []
                found[category].append(term)
        
        return found

    def find_suspicious_patterns(self, text: str) -> List[str]:
        """Find suspicious transaction patterns"""
        matches = []
        for pattern in COMPILED_PATTERNS:
            m = pattern.search(text)
            if m:
                matches.append(m.group(0))
        return matches

    def calculate_risk_score(
        self,
        text: str,
        platform: str = 'unknown',
        found_keywords: Dict = None,
        found_patterns: List = None,
        found_emojis: List = None
    ) -> Tuple[int, float]:
        """
        Calculate risk score 0-100 and confidence 0-1
        """
        score = 0.0

        # Keyword scoring
        if found_keywords:
            total_terms = sum(len(v) for v in found_keywords.values())
            category_count = len(found_keywords)
            
            # Base score from keywords
            score += min(40, total_terms * 8)
            
            # Bonus for multiple drug categories (cross-substance dealing)
            if category_count >= 2:
                score += 15
            
            # High-risk categories get bonus
            high_risk_cats = {'heroin', 'cocaine', 'meth', 'coded', 'transaction'}
            if any(c in high_risk_cats for c in found_keywords.keys()):
                score += 10

        # Pattern matching scoring
        if found_patterns:
            score += min(30, len(found_patterns) * 12)

        # Emoji scoring
        if found_emojis:
            score += min(15, len(found_emojis) * 5)

        # Length penalty (very short messages with keywords = higher suspicion)
        word_count = len(text.split())
        if word_count < 10 and score > 20:
            score *= 1.2

        # Platform multiplier
        platform_mult = PLATFORM_RISK.get(platform.lower(), 1.0)
        score *= platform_mult

        # Cap at 100
        final_score = min(100, int(score))

        # Confidence
        confidence = min(1.0, 0.4 + (final_score / 100) * 0.6)
        if self.model:
            confidence = min(1.0, confidence + 0.2)  # ML model boosts confidence

        return final_score, confidence

    def detect_encoding(self, text: str) -> Tuple[bool, Optional[str]]:
        """Detect if message uses coded language"""
        is_coded = False
        decoded = None
        
        # Check for leet speak
        leet_pattern = r'[3|$|@|0|1|4|7]'
        if re.search(leet_pattern, text) and len(text) > 5:
            is_coded = True
        
        # Check for number substitutions
        if re.search(r'\b\d+\s*\w+\s*\d+\b', text):
            is_coded = True
        
        # Common coded phrases
        coded_phrases = {
            'going shopping': 'buying drugs',
            'lunch delivery': 'drug delivery',
            'calling my guy': 'contacting dealer',
            'party supplies': 'drugs',
            'vitamins': 'pills/drugs'
        }
        
        text_lower = text.lower()
        for coded, meaning in coded_phrases.items():
            if coded in text_lower:
                is_coded = True
                decoded = f"Possible meaning: '{meaning}'"
                break

        return is_coded, decoded

    def analyze(self, text: str, platform: str = 'unknown') -> Dict:
        """Full analysis pipeline"""
        if not text or len(text.strip()) < 2:
            return {'riskScore': 0, 'isDrugRelated': False, 'keywords': [], 'confidence': 0}

        processed = self.preprocess_text(text)
        
        found_keywords = self.find_drug_keywords(processed)
        found_patterns = self.find_suspicious_patterns(text)
        found_emojis = self.extract_emojis(text)
        is_encoded, decoded_content = self.detect_encoding(text)

        risk_score, confidence = self.calculate_risk_score(
            processed, platform, found_keywords, found_patterns, found_emojis
        )

        # Flatten keywords for response
        all_keywords = []
        for cat_terms in found_keywords.values():
            all_keywords.extend(cat_terms)

        return {
            'riskScore': risk_score,
            'isDrugRelated': risk_score > 25,
            'riskLevel': 'critical' if risk_score >= 80 else 'high' if risk_score >= 60 else 'medium' if risk_score >= 40 else 'low',
            'keywords': all_keywords,
            'keywordCategories': found_keywords,
            'suspiciousPatterns': found_patterns,
            'drugEmojis': found_emojis,
            'isEncoded': is_encoded,
            'decodedContent': decoded_content,
            'confidence': round(confidence, 3),
            'platform': platform,
            'model': 'drug-nlp-v2'
        }

    def batch_analyze(self, messages: List[Dict]) -> List[Dict]:
        """Analyze multiple messages"""
        results = []
        for msg in messages:
            result = self.analyze(msg.get('text', ''), msg.get('platform', 'unknown'))
            result['messageId'] = msg.get('id')
            results.append(result)
        return results


# Singleton instance
detector = DrugDetector(model_path='model/drug_classifier.joblib')
