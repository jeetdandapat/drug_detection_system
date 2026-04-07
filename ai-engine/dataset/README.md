# ai-engine/dataset/

Place your labeled training CSV files here.

## Expected format: drug_messages.csv

```csv
text,label
"Got fire kush dm me for prices",1
"Fresh pack just landed 5g minimum",1
"Beautiful sunset today loving this weather",0
"Anyone need molly for the weekend hit me up",1
"Just finished my workout feeling great",0
```

- `label = 1` → drug-related message  
- `label = 0` → safe/normal message

## Sources for real training data:
- Manually labeled social media posts (redacted)
- Law enforcement training datasets (restricted)
- Synthetic augmentation via GPT / paraphrase

## Training command:
```bash
cd ai-engine
python training/train_model.py
```

The trained model is saved to `ai-engine/model/drug_classifier.joblib`.
