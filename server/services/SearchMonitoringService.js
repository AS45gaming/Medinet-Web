import SearchTracking from '../models/SearchTracking.js';
import OutbreakAlert from '../models/OutbreakAlert.js';

class SearchMonitoringService {
  constructor() {
    // Disease keywords to monitor
    this.diseaseKeywords = [
      'dengue', 'malaria', 'covid', 'coronavirus', 'flu', 'influenza',
      'cholera', 'typhoid', 'tuberculosis', 'tb', 'hepatitis',
      'fever', 'chikungunya', 'swine flu', 'h1n1', 'japanese encephalitis',
      'pneumonia', 'diarrhea', 'dysentery', 'measles', 'mumps',
      'chickenpox', 'rubella', 'whooping cough', 'pertussis',
      'leptospirosis', 'scrub typhus', 'zika', 'ebola'
    ];

    // Thresholds for alert triggering
    this.thresholds = {
      low: 3,      // 3+ searches trigger low alert
      medium: 5,   // 5+ searches trigger medium alert
      high: 10,    // 10+ searches trigger high alert
      critical: 20 // 20+ searches trigger critical alert
    };

    // Time window for counting searches (in hours)
    this.timeWindow = 24;
  }

  /**
   * Extract disease keywords from search query
   */
  extractDiseaseKeywords(query) {
    const lowerQuery = query.toLowerCase();
    const found = [];

    this.diseaseKeywords.forEach(keyword => {
      if (lowerQuery.includes(keyword)) {
        found.push({
          keyword: keyword,
          confidence: 1.0
        });
      }
    });

    return found;
  }

  /**
   * Track a user search and check for outbreaks
   */
  async trackSearch(searchData) {
    const { userId, searchQuery, location, ipAddress, userAgent, source = 'search_bar' } = searchData;

    // Extract disease keywords
    const diseaseKeywords = this.extractDiseaseKeywords(searchQuery);

    // Determine search type
    const searchType = diseaseKeywords.length > 0 ? 'disease' : 'general';

    // Save search tracking
    const searchTracking = new SearchTracking({
      userId,
      searchQuery,
      searchType,
      diseaseKeywords,
      location,
      ipAddress,
      userAgent,
      source,
      timestamp: new Date()
    });

    await searchTracking.save();
    console.log(`🔍 Tracked search: "${searchQuery}" from ${location?.area || 'Unknown Area'}`);

    // If disease keywords found, check for outbreak
    let alerts = [];
    if (diseaseKeywords.length > 0) {
      for (const { keyword } of diseaseKeywords) {
        const alert = await this.checkForOutbreak(keyword, location, userId);
        if (alert) {
          alerts.push(alert);
        }
      }
    }

    return {
      tracked: true,
      searchType,
      diseaseKeywords,
      alertsTriggered: alerts.length > 0,
      alerts
    };
  }

  /**
   * Check if searches exceed threshold and trigger alert
   */
  async checkForOutbreak(diseaseKeyword, location, userId) {
    const area = location?.area || `${location?.city}, ${location?.region}`;
    
    if (!area || area === ', ') {
      console.log('⚠️ No valid area for outbreak detection');
      return null;
    }

    // Count searches in the last 24 hours for this disease in this area
    const timeWindowStart = new Date(Date.now() - this.timeWindow * 60 * 60 * 1000);

    const recentSearches = await SearchTracking.find({
      'diseaseKeywords.keyword': diseaseKeyword,
      'location.area': area,
      timestamp: { $gte: timeWindowStart }
    });

    const searchCount = recentSearches.length;
    const uniqueUsers = [...new Set(recentSearches.map(s => s.userId))];
    const userCount = uniqueUsers.length;

    console.log(`📊 ${diseaseKeyword} in ${area}: ${searchCount} searches by ${userCount} users (last ${this.timeWindow}h)`);

    // Determine severity based on search count
    let severity = 'low';
    let shouldTriggerAlert = false;

    if (searchCount >= this.thresholds.critical) {
      severity = 'critical';
      shouldTriggerAlert = true;
    } else if (searchCount >= this.thresholds.high) {
      severity = 'high';
      shouldTriggerAlert = true;
    } else if (searchCount >= this.thresholds.medium) {
      severity = 'medium';
      shouldTriggerAlert = true;
    } else if (searchCount >= this.thresholds.low) {
      severity = 'low';
      shouldTriggerAlert = true;
    }

    if (!shouldTriggerAlert) {
      return null;
    }

    // Check if alert already exists
    let alert = await OutbreakAlert.findOne({
      diseaseKeyword,
      'location.area': area,
      status: { $in: ['active', 'investigating'] }
    });

    if (alert) {
      // Update existing alert
      alert.searchCount = searchCount;
      alert.affectedUsers = uniqueUsers;
      alert.severity = severity;
      alert.lastUpdated = new Date();
      alert.desc = this.generateAlertDescription(diseaseKeyword, area, searchCount, userCount);
      
      await alert.save();
      console.log(`📈 Updated alert: ${diseaseKeyword} in ${area} (${searchCount} searches)`);
      
      return alert;
    } else {
      // Create new alert
      alert = new OutbreakAlert({
        alertId: this.generateAlertId(diseaseKeyword, area),
        title: this.generateAlertTitle(diseaseKeyword, area),
        diseaseKeyword,
        severity,
        location: {
          area,
          city: location?.city,
          region: location?.region,
          district: location?.district,
          state: location?.region,
          country: location?.country,
          coordinates: location?.coordinates
        },
        searchCount,
        affectedUsers: uniqueUsers,
        threshold: this.thresholds[severity],
        timeWindow: this.timeWindow,
        status: 'active',
        type: 'health',
        desc: this.generateAlertDescription(diseaseKeyword, area, searchCount, userCount),
        recommendations: this.generateRecommendations(diseaseKeyword, severity),
        source: 'Search Monitoring System',
        riskLevel: severity.charAt(0).toUpperCase() + severity.slice(1),
        firstDetected: new Date(),
        lastUpdated: new Date()
      });

      await alert.save();
      console.log(`🚨 NEW OUTBREAK ALERT: ${diseaseKeyword} in ${area} (${searchCount} searches)`);
      
      return alert;
    }
  }

  /**
   * Generate alert ID
   */
  generateAlertId(disease, area) {
    const timestamp = Date.now();
    const hash = `${disease}-${area}-${timestamp}`.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
    return hash.substring(0, 50);
  }

  /**
   * Generate alert title
   */
  generateAlertTitle(disease, area) {
    const diseaseName = disease.charAt(0).toUpperCase() + disease.slice(1);
    return `Potential ${diseaseName} Outbreak in ${area}`;
  }

  /**
   * Generate alert description
   */
  generateAlertDescription(disease, area, searchCount, userCount) {
    return `Unusual spike in ${disease}-related searches detected in ${area}. ${searchCount} searches by ${userCount} unique users in the last ${this.timeWindow} hours. This may indicate a potential outbreak. Immediate investigation recommended.`;
  }

  /**
   * Generate recommendations based on disease and severity
   */
  generateRecommendations(disease, severity) {
    const commonRecommendations = [
      'Monitor the situation closely',
      'Verify through local health authorities',
      'Prepare medical facilities for potential cases'
    ];

    const severityRecommendations = {
      critical: [
        'Declare health emergency',
        'Deploy rapid response teams immediately',
        'Activate emergency response protocol',
        'Coordinate with national health authorities'
      ],
      high: [
        'Increase surveillance in affected area',
        'Alert local hospitals and clinics',
        'Prepare isolation facilities',
        'Issue public health advisory'
      ],
      medium: [
        'Conduct epidemiological investigation',
        'Increase testing capacity',
        'Distribute awareness materials'
      ],
      low: [
        'Continue monitoring',
        'Track symptom reports',
        'Prepare preventive measures'
      ]
    };

    const diseaseSpecific = {
      dengue: ['Emergency fogging drives', 'Remove stagnant water sources', 'Distribute mosquito nets'],
      malaria: ['Vector control measures', 'Distribute anti-malarial drugs', 'Bed net distribution'],
      covid: ['Testing capacity expansion', 'Vaccination drive', 'Mask mandates if necessary'],
      cholera: ['Water quality testing', 'Oral rehydration centers', 'Sanitation drive'],
      typhoid: ['Water supply inspection', 'Food safety checks', 'Vaccination campaigns']
    };

    return [
      ...commonRecommendations,
      ...(severityRecommendations[severity] || []),
      ...(diseaseSpecific[disease.toLowerCase()] || [])
    ];
  }

  /**
   * Get all active alerts
   */
  async getActiveAlerts() {
    return await OutbreakAlert.find({ 
      status: { $in: ['active', 'investigating'] },
      dismissed: false
    })
    .sort({ severity: -1, lastUpdated: -1 })
    .limit(100);
  }

  /**
   * Get alert statistics
   */
  async getAlertStatistics() {
    const activeAlerts = await OutbreakAlert.find({ 
      status: { $in: ['active', 'investigating'] },
      dismissed: false
    });

    const stats = {
      total: activeAlerts.length,
      critical: activeAlerts.filter(a => a.severity === 'critical').length,
      high: activeAlerts.filter(a => a.severity === 'high').length,
      medium: activeAlerts.filter(a => a.severity === 'medium').length,
      low: activeAlerts.filter(a => a.severity === 'low').length,
      byDisease: {}
    };

    // Count by disease
    activeAlerts.forEach(alert => {
      const disease = alert.diseaseKeyword;
      stats.byDisease[disease] = (stats.byDisease[disease] || 0) + 1;
    });

    return stats;
  }

  /**
   * Dismiss an alert
   */
  async dismissAlert(alertId) {
    return await OutbreakAlert.findOneAndUpdate(
      { alertId },
      { dismissed: true, lastUpdated: new Date() },
      { new: true }
    );
  }

  /**
   * Resolve an alert
   */
  async resolveAlert(alertId, resolvedBy = 'admin') {
    return await OutbreakAlert.findOneAndUpdate(
      { alertId },
      { 
        status: 'resolved',
        resolved: true,
        resolvedAt: new Date(),
        resolvedBy,
        lastUpdated: new Date()
      },
      { new: true }
    );
  }

  /**
   * Get search trends for a specific area
   */
  async getSearchTrends(area, hours = 24) {
    const timeWindowStart = new Date(Date.now() - hours * 60 * 60 * 1000);

    const trends = await SearchTracking.aggregate([
      {
        $match: {
          'location.area': area,
          timestamp: { $gte: timeWindowStart },
          searchType: 'disease'
        }
      },
      {
        $unwind: '$diseaseKeywords'
      },
      {
        $group: {
          _id: '$diseaseKeywords.keyword',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
          firstSeen: { $min: '$timestamp' },
          lastSeen: { $max: '$timestamp' }
        }
      },
      {
        $project: {
          keyword: '$_id',
          count: 1,
          uniqueUserCount: { $size: '$uniqueUsers' },
          firstSeen: 1,
          lastSeen: 1,
          _id: 0
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    return trends;
  }
}

export default new SearchMonitoringService();





