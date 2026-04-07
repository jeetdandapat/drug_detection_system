// backend/services/monitorService.js
/**
 * Simulated Real-Time Social Media Monitor
 * In production, replace scanners with actual platform API integrations
 * or scraping services (Telethon for Telegram, Instagram Graph API, etc.)
 */
const Suspect = require('../models/Suspect');
const Alert = require('../models/Alert');
const PoliceStation = require('../models/PoliceStation');
const aiService = require('./aiService');
const emailService = require('./emailService');
const logger = require('../utils/logger');

// Sample simulated posts for demo/testing
const SIMULATED_POSTS = [
  { username: 'user_tg_892', platform: 'telegram', content: 'Fresh pack just landed, fire kush 5g for 2k, DM me' },
  { username: 'ig_dealer_44', platform: 'instagram', content: 'Got white powder available, cash only, 8 ball $250, snap: xyz' },
  { username: 'fb_user_221', platform: 'facebook', content: 'Anyone need molly for the weekend? Rolls available, tested pure' },
  { username: 'wp_contact_7', platform: 'whatsapp', content: 'माल आ गया भाई, सप्लाई ताज़ी है, सिर्फ cash में' },
  { username: 'safe_user_1', platform: 'instagram', content: 'Beautiful sunset today, loving this weather!' },
  { username: 'tg_user_667', platform: 'telegram', content: 'Ice crystal available delivery in 2 hours, no face no front' },
  { username: 'user_fb_33', platform: 'facebook', content: 'Xans bars in stock, 5 for 100, slide thru tonight' },
  { username: 'safe_user_2', platform: 'twitter', content: 'Just finished my workout, feeling great today' },
  { username: 'tg_plug_99', platform: 'telegram', content: 'Smack on deck quality horse gear, wickr: plugman99' },
  { username: 'ig_pills_44', platform: 'instagram', content: 'Blues percs 30mg available, 10 for 150, legit plug' },
];

const STATE_STATION_MAP = {}; // cached mapping

const getRandomStation = async () => {
  if (Object.keys(STATE_STATION_MAP).length === 0) {
    const stations = await PoliceStation.find({ isRegistered: true }).limit(20);
    stations.forEach(s => { STATE_STATION_MAP[s._id.toString()] = s; });
  }
  const ids = Object.keys(STATE_STATION_MAP);
  if (!ids.length) return null;
  return STATE_STATION_MAP[ids[Math.floor(Math.random() * ids.length)]];
};

const processPost = async (post) => {
  try {
    const analysis = await aiService.analyzeText(post.content, post.platform);

    if (!analysis.isDrugRelated || analysis.riskScore < 30) return;

    const station = await getRandomStation();
    if (!station) return;

    // Upsert suspect
    let suspect = await Suspect.findOneAndUpdate(
      { username: post.username, platform: post.platform },
      {
        $set: {
          displayName: post.username,
          platform: post.platform,
          assignedTo: station._id,
          assignedState: station.state,
          lastActivity: new Date(),
        },
        $push: {
          detectedMessages: {
            platform: post.platform,
            content: post.content,
            riskScore: analysis.riskScore,
            keywords: analysis.keywords,
            isEncoded: analysis.isEncoded,
            decodedContent: analysis.decodedContent,
            detectedAt: new Date()
          }
        },
        $addToSet: { keywords: { $each: analysis.keywords } },
        $inc: { totalMessages: 1 }
      },
      { upsert: true, new: true }
    );

    // Recalculate risk score (max of all messages)
    const msgs = suspect.detectedMessages || [];
    const newRisk = Math.min(100, Math.max(analysis.riskScore, suspect.riskScore || 0));
    await Suspect.findByIdAndUpdate(suspect._id, { riskScore: newRisk });

    // Only create alert for medium+ risk
    if (analysis.riskScore >= 50) {
      const severity = analysis.riskScore >= 80 ? 'critical' : analysis.riskScore >= 65 ? 'high' : 'medium';
      const alertType = analysis.riskScore >= 80 ? 'critical_activity' : 'high_risk_message';

      const alert = await Alert.create({
        type: alertType,
        severity,
        title: `${severity.toUpperCase()}: Drug activity detected on ${post.platform}`,
        description: `Suspect @${post.username} posted suspicious content`,
        suspect: suspect._id,
        platform: post.platform,
        messageContent: post.content,
        keywords: analysis.keywords,
        riskScore: analysis.riskScore,
        assignedTo: station._id,
        assignedState: station.state,
        aiConfidence: analysis.confidence,
        detectionModel: analysis.model
      });

      await PoliceStation.findByIdAndUpdate(station._id, {
        $inc: { 'stats.totalAlerts': 1, 'stats.totalSuspects': 1 }
      });

      // Real-time emit
      if (global.io) {
        global.io.to(`station-${station._id}`).emit('new-alert', { alert, severity });
        global.io.emit('hq-alert', { alert, severity });
      }

      // Email for critical
      if (severity === 'critical') {
        await emailService.sendHighRiskAlert({ station, suspect, alert });
      }

      logger.info(`Alert created: ${severity} - @${post.username} on ${post.platform} (score: ${analysis.riskScore})`);
    }
  } catch (err) {
    logger.error('Monitor processPost error:', err.message);
  }
};

let monitorInterval = null;

exports.startMonitoring = () => {
  if (monitorInterval) return;
  logger.info('Real-time monitoring started (simulation mode)');

  // Process a random post every 30 seconds (demo)
  monitorInterval = setInterval(async () => {
    const post = SIMULATED_POSTS[Math.floor(Math.random() * SIMULATED_POSTS.length)];
    // Add slight variation to username to generate new suspects
    const variedPost = { ...post, username: `${post.username}_${Math.floor(Math.random() * 100)}` };
    await processPost(variedPost);
  }, 30000);
};

exports.stopMonitoring = () => {
  if (monitorInterval) {
    clearInterval(monitorInterval);
    monitorInterval = null;
    logger.info('Monitoring stopped');
  }
};

exports.processPost = processPost;
