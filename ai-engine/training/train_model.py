# ai-engine/training/train_model.py
"""
Training script for the drug detection classifier.
Uses TF-IDF + Logistic Regression with labeled drug message data.
"""

import pandas as pd
import numpy as np
import joblib
import json
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.pipeline import Pipeline
import sys
sys.path.insert(0, str(Path(__file__).parent.parent))
from detector import DrugDetector

# ─── Training Data Generation ───────────────────────
def generate_training_data():
    """Generate synthetic labeled training data"""
    
    drug_messages = [
        # High-risk messages
        ("Got fire kush, dm me for prices", 1),
        ("Fresh pack just landed, 5g minimum order", 1),
        ("Selling white powder, $80/g, cash only, no face", 1),
        ("Anyone need molly for the weekend? Hit me up on telegram @dealer99", 1),
        ("Crystal meth available, pure glass, delivery in 2 hours", 1),
        ("Got percs 30mg blues, 5 for $100, slide thru", 1),
        ("Xans and bars in stock, snap: drugdealer", 1),
        ("Snow available, 8 ball for $250, btc accepted", 1),
        ("Smack on deck, horse is fire rn, contact via wickr", 1),
        ("LSD tabs, 200ug blotter, 10 for $80", 1),
        ("Lean syrup purple drank, pint for $150", 1),
        ("Weed plug, loud kush, $45 oz, DM for menu", 1),
        ("MDMA mandy available, tested pure, 0.1g samples free", 1),
        ("Ice crystal glass, delivery available, first time discount", 1),
        ("Coke available, quality blow, no cop, no front", 1),
        ("माल मिलेगा, सप्लाई आ गई, DM करो", 1),
        ("गांजा मिलेगा भाई, 5 सौ में 5g", 1),
        ("Charlie available bulk discount, secure telegram only", 1),
        ("Heroin gear brown available quality check", 1),
        ("Ecstasy pills rolls for weekend party $20 each", 1),
        
        # Medium risk
        ("Anyone know where to score in downtown?", 1),
        ("Looking for my plug, been dry for a week", 1),
        ("Fire pack if anyone knows 👀", 1),
        ("Need a quarter badly, who's holding?", 1),
        ("420 friendly, anyone nearby with green?", 1),
        
        # Safe messages
        ("Just had the best coffee this morning!", 0),
        ("Anyone want to join our hiking group this weekend?", 0),
        ("The weather is beautiful today, perfect for a walk", 0),
        ("New restaurant opened downtown, the food is amazing", 0),
        ("Looking for a good book recommendation", 0),
        ("Who won the cricket match yesterday?", 0),
        ("Happy birthday! Hope you have a great day", 0),
        ("Anyone need help moving furniture this Saturday?", 0),
        ("Great coding tutorial I found online", 0),
        ("My dog learned a new trick today!", 0),
        ("Work from home life is the best!", 0),
        ("Anyone have good workout routines to share?", 0),
        ("The movie was incredible, highly recommend", 0),
        ("Looking for a roommate, 2BHK apartment", 0),
        ("Selling my old laptop, good condition", 0),
    ]
    
    return pd.DataFrame(drug_messages, columns=['text', 'label'])

def train_model():
    print("Generating training data...")
    df = generate_training_data()
    
    # Try loading real dataset if available
    dataset_path = Path(__file__).parent.parent / 'dataset' / 'drug_messages.csv'
    if dataset_path.exists():
        real_data = pd.read_csv(dataset_path)
        df = pd.concat([df, real_data], ignore_index=True)
        print(f"Loaded real dataset: {len(real_data)} additional samples")

    print(f"Total training samples: {len(df)} (Drug: {df['label'].sum()}, Safe: {(df['label']==0).sum()})")

    X = df['text']
    y = df['label']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # Build pipeline
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            ngram_range=(1, 3),
            max_features=10000,
            sublinear_tf=True,
            strip_accents='unicode',
            analyzer='word',
            min_df=1
        )),
        ('classifier', LogisticRegression(
            C=5.0,
            class_weight='balanced',
            random_state=42,
            max_iter=1000
        ))
    ])

    print("\nTraining model...")
    pipeline.fit(X_train, y_train)

    # Evaluate
    y_pred = pipeline.predict(X_test)
    print("\n── Evaluation Results ──")
    print(classification_report(y_test, y_pred, target_names=['Safe', 'Drug-Related']))

    cv_scores = cross_val_score(pipeline, X, y, cv=5, scoring='f1')
    print(f"Cross-validation F1: {cv_scores.mean():.3f} (+/- {cv_scores.std():.3f})")

    # Save model
    model_dir = Path(__file__).parent.parent / 'model'
    model_dir.mkdir(exist_ok=True)
    model_path = model_dir / 'drug_classifier.joblib'
    
    joblib.dump({'model': pipeline, 'vectorizer': None}, model_path)
    print(f"\n✅ Model saved to {model_path}")

    # Save metadata
    metadata = {
        'version': '2.0.0',
        'training_samples': len(df),
        'f1_score': float(cv_scores.mean()),
        'features': 'tfidf_ngram_1_3',
        'classifier': 'LogisticRegression'
    }
    with open(model_dir / 'metadata.json', 'w') as f:
        json.dump(metadata, f, indent=2)
    
    return pipeline

if __name__ == '__main__':
    train_model()
