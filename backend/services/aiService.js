// backend/services/aiService.js
const axios = require('axios');
const logger = require('../utils/logger');

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000';

const aiClient = axios.create({
  baseURL: AI_ENGINE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json', 'X-API-Key': process.env.AI_ENGINE_API_KEY || 'internal' }
});

exports.analyzeText = async (text, platform = 'unknown') => {
  try {
    const response = await aiClient.post('/analyze', { text, platform });
    return response.data;
  } catch (error) {
    logger.error('AI Engine error:', error.message);
    // Fallback keyword-based detection
    return fallbackDetection(text, platform);
  }
};

exports.batchAnalyze = async (messages) => {
  try {
    const response = await aiClient.post('/batch-analyze', { messages });
    return response.data;
  } catch (error) {
    logger.error('AI Engine batch error:', error.message);
    return messages.map(m => fallbackDetection(m.text, m.platform));
  }
};

exports.getSuspectRiskScore = async (suspectData) => {
  try {
    const response = await aiClient.post('/risk-score', suspectData);
    return response.data;
  } catch (error) {
    logger.error('AI risk score error:', error.message);
    return { riskScore: 50, confidence: 0.3 };
  }
};

// Fallback rule-based detection when AI engine is offline
const DRUG_KEYWORDS = [
  'molly', 'meth', 'smack', 'snow', 'blow', 'crack', 'horse', 'gear', 'charlie',
  'white', 'powder', 'score', 'plug', 'pack', 'gram', 'oz', 'eight ball',
  'bd', 'weed', 'ganja', 'mary jane', 'loud', 'kush', '420', 'dope',
  'xan', 'bars', 'percs', 'blues', 'lean', 'syrup', 'ice', 'crystal',
  'delivery', 'drop', 'pickup', 'cash only', 'dm me', 'hit me up',
  'सप्लाई', 'माल', 'चरस', 'गांजा', 'अफीम', 'स्मैक'
];

const fallbackDetection = (text, platform) => {
  const lowerText = text.toLowerCase();
  const foundKeywords = DRUG_KEYWORDS.filter(kw => lowerText.includes(kw.toLowerCase()));
  const riskScore = Math.min(100, foundKeywords.length * 20 + (foundKeywords.length > 3 ? 20 : 0));
  return {
    riskScore,
    isDrugRelated: riskScore > 30,
    keywords: foundKeywords,
    confidence: 0.6,
    sentiment: 'neutral',
    isEncoded: false,
    model: 'fallback-keyword'
  };
};
