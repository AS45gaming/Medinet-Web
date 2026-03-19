import natural from 'natural';
const { WordTokenizer } = natural;
const tokenizer = new WordTokenizer();

// Comprehensive symptom keywords
const SYMPTOM_KEYWORDS = [
  'fever', 'headache', 'cough', 'sore throat', 'runny nose', 'sneezing',
  'fatigue', 'nausea', 'vomiting', 'diarrhea', 'body ache', 'chills',
  'shortness of breath', 'chest pain', 'abdominal pain', 'dizziness',
  'rash', 'itching', 'swelling', 'pain', 'bleeding', 'fainting',
  'weight loss', 'weight gain', 'loss of appetite', 'insomnia',
  'muscle pain', 'joint pain', 'back pain', 'neck pain',
  'congestion', 'phlegm', 'wheezing', 'sweating', 'weakness',
  'blurred vision', 'eye pain', 'ear pain', 'toothache',
  'constipation', 'indigestion', 'heartburn', 'bloating'
];

// Disease patterns with symptoms
const DISEASE_PATTERNS = {
  influenza: ['fever', 'cough', 'sore throat', 'runny nose', 'body ache', 'fatigue', 'chills'],
  covid: ['fever', 'cough', 'shortness of breath', 'fatigue', 'loss of taste', 'loss of smell', 'body ache'],
  common_cold: ['runny nose', 'sneezing', 'sore throat', 'cough', 'congestion'],
  gastroenteritis: ['nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'fever'],
  migraine: ['headache', 'nausea', 'sensitivity to light', 'dizziness'],
  allergy: ['sneezing', 'itching', 'runny nose', 'rash', 'congestion'],
  asthma: ['shortness of breath', 'wheezing', 'cough', 'chest pain'],
  arthritis: ['joint pain', 'swelling', 'pain', 'stiffness'],
  hypertension: ['headache', 'dizziness', 'chest pain', 'shortness of breath']
};

class SymptomExtractor {
  extractSymptoms(message) {
    const lowerMessage = message.toLowerCase();
    const foundSymptoms = [];

    SYMPTOM_KEYWORDS.forEach(symptom => {
      if (lowerMessage.includes(symptom.toLowerCase())) {
        foundSymptoms.push(symptom);
      }
    });

    return [...new Set(foundSymptoms)]; // Remove duplicates
  }

  predictPossibleConditions(symptoms) {
    const conditions = [];
    
    Object.entries(DISEASE_PATTERNS).forEach(([disease, patternSymptoms]) => {
      const matchingSymptoms = symptoms.filter(symptom => 
        patternSymptoms.includes(symptom)
      );
      
      if (matchingSymptoms.length > 0) {
        const confidence = matchingSymptoms.length / patternSymptoms.length;
        conditions.push({
          condition: this.formatDiseaseName(disease),
          confidence: Math.round(confidence * 100) / 100,
          matchingSymptoms: matchingSymptoms.length,
          totalSymptoms: patternSymptoms.length
        });
      }
    });

    return conditions.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
  }

  formatDiseaseName(disease) {
    const names = {
      influenza: 'Influenza (Flu)',
      covid: 'COVID-19',
      common_cold: 'Common Cold',
      gastroenteritis: 'Stomach Flu',
      migraine: 'Migraine',
      allergy: 'Allergy',
      asthma: 'Asthma',
      arthritis: 'Arthritis',
      hypertension: 'High Blood Pressure'
    };
    return names[disease] || disease;
  }
}

export default new SymptomExtractor();