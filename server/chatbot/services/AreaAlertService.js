import Conversation from '../Conversation.js';
import AreaAlert from '../models/AreaAlert.js';

class AreaAlertService {
  constructor() {
    this.ALERT_THRESHOLDS = {
      LOW: 3,
      MEDIUM: 5,
      HIGH: 10
    };
    this.TIME_WINDOW = 24 * 60 * 60 * 1000;
  }

  async checkAreaWiseAlert(conversationData) {
    const { symptoms, location, userId, conversationId } = conversationData;
    if (symptoms.length === 0) return null;
    const areaKey = `${location.city}, ${location.region}`;
    const twentyFourHoursAgo = new Date(Date.now() - this.TIME_WINDOW);
    const similarCases = await Conversation.find({
      symptoms: { $in: symptoms },
      'location.area': areaKey,
      timestamp: { $gte: twentyFourHoursAgo },
      userId: { $ne: userId }
    });
    console.log(`🔍 Found ${similarCases.length} similar cases in ${areaKey}`);
    const similarityScore = this.calculateSymptomSimilarity(symptoms, similarCases);
    const alertLevel = this.determineAlertLevel(similarCases.length, similarityScore);
    if (alertLevel !== 'NONE') {
      return await this.createAreaAlert(symptoms, location, similarCases, userId, conversationId, alertLevel, similarityScore);
    }
    return null;
  }

  calculateSymptomSimilarity(currentSymptoms, similarCases) {
    if (similarCases.length === 0) return 0;
    let totalSimilarity = 0;
    similarCases.forEach(caseData => {
      const commonSymptoms = currentSymptoms.filter(symptom => caseData.symptoms.includes(symptom));
      const similarity = commonSymptoms.length / Math.max(currentSymptoms.length, caseData.symptoms.length);
      totalSimilarity += similarity;
    });
    return totalSimilarity / similarCases.length;
  }

  determineAlertLevel(userCount, similarityScore) {
    if (userCount >= this.ALERT_THRESHOLDS.HIGH && similarityScore >= 0.6) return 'HIGH';
    if (userCount >= this.ALERT_THRESHOLDS.MEDIUM && similarityScore >= 0.5) return 'MEDIUM';
    if (userCount >= this.ALERT_THRESHOLDS.LOW && similarityScore >= 0.4) return 'LOW';
    return 'NONE';
  }

  async createAreaAlert(symptoms, location, similarCases, currentUserId, conversationId, alertLevel, similarityScore) {
    const areaKey = `${location.city}, ${location.region}`;
    const existingAlert = await AreaAlert.findOne({
      area: areaKey,
      status: 'active',
      'primarySymptoms': { $in: symptoms }
    });
    if (existingAlert) {
      existingAlert.userCount += 1;
      existingAlert.lastReported = new Date();
      existingAlert.affectedUsers.push(currentUserId);
      existingAlert.reportCount = similarCases.length + 1;
      existingAlert.similarityScore = Math.max(existingAlert.similarityScore, similarityScore);
      existingAlert.spikeLevel = this.calculateSpikeLevel(existingAlert.reportCount);
      await existingAlert.save();
      console.log(`📈 Updated area alert: ${areaKey} (${existingAlert.reportCount} reports, Level: ${existingAlert.spikeLevel})`);
      return existingAlert;
    } else {
      const alert = new AreaAlert({
        area: areaKey,
        city: location.city,
        region: location.region,
        district: location.district,
        primarySymptoms: symptoms,
        possibleDiseases: this.predictDiseasesFromSymptoms(symptoms),
        location: { coordinates: location.coordinates, city: location.city, region: location.region },
        affectedUsers: [...similarCases.map(c => c.userId), currentUserId],
        userCount: similarCases.length + 1,
        reportCount: similarCases.length + 1,
        alertLevel: alertLevel,
        spikeLevel: this.calculateSpikeLevel(similarCases.length + 1),
        similarityScore: similarityScore,
        status: 'active'
      });
      await alert.save();
      console.log(`🚨 New area alert: ${areaKey} - ${symptoms.join(', ')} (${alert.reportCount} reports, Level: ${alert.spikeLevel})`);
      return alert;
    }
  }

  calculateSpikeLevel(reportCount) {
    if (reportCount >= 10) return 'HIGH_SPIKE';
    if (reportCount >= 5) return 'MEDIUM_SPIKE';
    if (reportCount >= 3) return 'LOW_SPIKE';
    return 'NO_SPIKE';
  }

  predictDiseasesFromSymptoms(symptoms) {
    const diseases = [];
    const diseasePatterns = {
      influenza: ['fever', 'cough', 'sore throat', 'body ache', 'fatigue', 'chills'],
      covid: ['fever', 'cough', 'shortness of breath', 'fatigue', 'loss of taste', 'loss of smell', 'body ache'],
      common_cold: ['runny nose', 'sneezing', 'sore throat', 'cough', 'congestion'],
      gastroenteritis: ['nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'fever'],
      dengue: ['fever', 'headache', 'muscle pain', 'rash', 'nausea'],
      malaria: ['fever', 'chills', 'headache', 'sweating', 'fatigue']
    };
    Object.entries(diseasePatterns).forEach(([disease, pattern]) => {
      const matchCount = symptoms.filter(s => pattern.includes(s)).length;
      const matchPercentage = (matchCount / pattern.length) * 100;
      if (matchPercentage >= 40) {
        diseases.push({
          disease: this.formatDiseaseName(disease),
          confidence: Math.round(matchPercentage),
          matchingSymptoms: matchCount,
          totalSymptoms: pattern.length
        });
      }
    });
    return diseases.length > 0 ? diseases : [{ disease: 'Unknown Respiratory Illness', confidence: 0, matchingSymptoms: 0, totalSymptoms: 0 }];
  }

  formatDiseaseName(disease) {
    const names = {
      influenza: 'Influenza (Flu)',
      covid: 'COVID-19',
      common_cold: 'Common Cold',
      gastroenteritis: 'Stomach Flu',
      dengue: 'Dengue Fever',
      malaria: 'Malaria'
    };
    return names[disease] || disease;
  }

  async getAreaWiseStats() {
    const twentyFourHoursAgo = new Date(Date.now() - this.TIME_WINDOW);
    const areaStats = await Conversation.aggregate([
      { $match: { timestamp: { $gte: twentyFourHoursAgo } } },
      { $group: { _id: '$location.area', totalReports: { $sum: 1 }, uniqueUsers: { $addToSet: '$userId' }, commonSymptoms: { $push: '$symptoms' }, city: { $first: '$location.city' }, region: { $first: '$location.region' } } },
      { $project: { area: '$_id', city: 1, region: 1, totalReports: 1, uniqueUserCount: { $size: '$uniqueUsers' }, spikeLevel: { $switch: { branches: [{ case: { $gte: ['$totalReports', 10] }, then: 'HIGH_SPIKE' }, { case: { $gte: ['$totalReports', 5] }, then: 'MEDIUM_SPIKE' }, { case: { $gte: ['$totalReports', 3] }, then: 'LOW_SPIKE' }], default: 'NO_SPIKE' } } } },
      { $sort: { totalReports: -1 } }
    ]);
    return areaStats;
  }

  async getActiveAreaAlerts() {
    return await AreaAlert.find({ status: 'active' }).sort({ reportCount: -1, lastReported: -1 }).limit(50);
  }

  async resolveAreaAlert(alertId) {
    return await AreaAlert.findByIdAndUpdate(alertId, { status: 'resolved', resolvedAt: new Date() }, { new: true });
  }
}

export default new AreaAlertService();