import Conversation from '../Conversation.js';
import DiseaseAlert from '../DiseaseAlert.js';

class AlertService {
  async checkForOutbreak(conversationData) {
    const { symptoms, location, userId } = conversationData;

    if (symptoms.length === 0) return null;

    // Find similar conversations in same area (last 24 hours)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const similarCases = await Conversation.find({
      symptoms: { $in: symptoms },
      'location.city': location.city,
      timestamp: { $gte: twentyFourHoursAgo },
      userId: { $ne: userId }
    });

    console.log(`🔍 Found ${similarCases.length} similar cases in ${location.city}`);

    // Alert threshold: 2+ users with same symptoms in same city
    if (similarCases.length >= 2) {
      return await this.createDiseaseAlert(symptoms, location, similarCases, userId);
    }

    return null;
  }

  async createDiseaseAlert(symptoms, location, similarCases, currentUserId) {
    // Check for existing active alert
    const existingAlert = await DiseaseAlert.findOne({
      symptoms: { $all: symptoms },
      status: 'active',
      'location.city': location.city
    });

    if (existingAlert) {
      // Update existing alert
      existingAlert.userCount += 1;
      existingAlert.lastReported = new Date();
      existingAlert.affectedUsers.push(currentUserId);

      // Update severity
      if (existingAlert.userCount >= 10) existingAlert.severity = 'critical';
      else if (existingAlert.userCount >= 5) existingAlert.severity = 'high';
      else if (existingAlert.userCount >= 3) existingAlert.severity = 'medium';

      await existingAlert.save();
      console.log(`📈 Updated alert: ${existingAlert.possibleDiseases[0]} in ${location.city} (${existingAlert.userCount} users)`);
      return existingAlert;
    } else {
      // Create new alert
      const alert = new DiseaseAlert({
        symptoms,
        possibleDiseases: this.predictDiseasesFromSymptoms(symptoms),
        location,
        affectedUsers: [...similarCases.map(c => c.userId), currentUserId],
        userCount: similarCases.length + 1,
        severity: similarCases.length + 1 >= 3 ? 'medium' : 'low'
      });

      await alert.save();
      console.log(`🚨 New alert: ${alert.possibleDiseases[0]} in ${location.city} (${alert.userCount} users)`);
      return alert;
    }
  }

  predictDiseasesFromSymptoms(symptoms) {
    const diseases = [];
    const diseasePatterns = {
      influenza: ['fever', 'cough', 'sore throat', 'body ache'],
      covid: ['fever', 'cough', 'shortness of breath', 'fatigue'],
      common_cold: ['runny nose', 'sneezing', 'sore throat'],
      gastroenteritis: ['nausea', 'vomiting', 'diarrhea', 'abdominal pain'],
      allergy: ['sneezing', 'itching', 'runny nose']
    };

    Object.entries(diseasePatterns).forEach(([disease, pattern]) => {
      const matchCount = symptoms.filter(s => pattern.includes(s)).length;
      if (matchCount >= 2) {
        diseases.push(this.formatDiseaseName(disease));
      }
    });

    return diseases.length > 0 ? diseases : ['Unknown Respiratory Illness'];
  }

  formatDiseaseName(disease) {
    const names = {
      influenza: 'Influenza (Flu)',
      covid: 'COVID-19',
      common_cold: 'Common Cold',
      gastroenteritis: 'Stomach Flu',
      allergy: 'Allergy'
    };
    return names[disease] || disease;
  }

  async getActiveAlerts() {
    return await DiseaseAlert.find({ status: 'active' })
      .sort({ userCount: -1, lastReported: -1 })
      .limit(50);
  }

  async resolveAlert(alertId) {
    return await DiseaseAlert.findByIdAndUpdate(
      alertId,
      { status: 'resolved' },
      { new: true }
    );
  }
}

export default new AlertService();