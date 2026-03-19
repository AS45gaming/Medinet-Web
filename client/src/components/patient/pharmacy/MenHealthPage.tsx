import React, { useState } from 'react';

const MenHealthPage = () => {
  const [activeSection, setActiveSection] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAge, setSelectedAge] = useState('all');

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  // Age groups for filtering
  const ageGroups = [
    { value: 'all', label: 'All Ages' },
    { value: 'teens', label: 'Teens (13-19)' },
    { value: '20s', label: '20s' },
    { value: '30s', label: '30s' },
    { value: '40s', label: '40s' },
    { value: '50s', label: '50s' },
    { value: '60plus', label: '60+' }
  ];

  // Health topics with age relevance
  const healthTopics = [
    {
      id: 'heart',
      title: 'Heart Disease Prevention',
      icon: '❤️',
      ages: ['20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Blood pressure monitoring',
        'Cholesterol management',
        'Exercise recommendations',
        'Smoking cessation',
        'Stress management techniques',
        'Heart-healthy diet plans'
      ],
      resources: [
        { type: 'tool', title: 'Heart Age Calculator', link: '#' },
        { type: 'article', title: 'Cardio Workout Plans', link: '#' }
      ]
    },
    {
      id: 'prostate',
      title: 'Prostate Health',
      icon: '🔬',
      ages: ['40s', '50s', '60plus'],
      content: [
        'PSA testing guidelines',
        'Benign prostatic hyperplasia',
        'Prostate cancer screening',
        'Dietary considerations',
        'Symptom recognition',
        'Treatment options'
      ],
      resources: [
        { type: 'guide', title: 'Screening Schedule', link: '#' },
        { type: 'article', title: 'Diet for Prostate Health', link: '#' }
      ]
    },
    {
      id: 'testosterone',
      title: 'Testosterone & Aging',
      icon: '💪',
      ages: ['30s', '40s', '50s', '60plus'],
      content: [
        'Signs of low testosterone',
        'Treatment options',
        'Natural boosting strategies',
        'Impact on mental health',
        'Hormone therapy risks/benefits',
        'Lifestyle factors'
      ],
      resources: [
        { type: 'tool', title: 'Symptom Checker', link: '#' },
        { type: 'article', title: 'Natural Boosters Guide', link: '#' }
      ]
    },
    {
      id: 'cancer',
      title: 'Cancer Screenings',
      icon: '🎗️',
      ages: ['20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Colonoscopy (45+ years)',
        'Skin cancer checks',
        'Lung cancer screening (smokers)',
        'Testicular self-exams',
        'Oral cancer screening',
        'Family history assessment'
      ],
      resources: [
        { type: 'guide', title: 'Self-Exam Tutorials', link: '#' },
        { type: 'tool', title: 'Screening Timeline', link: '#' }
      ]
    },
    {
      id: 'mental',
      title: 'Mental Health & Wellness',
      icon: '🧠',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Recognizing depression',
        'Seeking help is strength',
        'Workplace stress management',
        'Anxiety coping strategies',
        'Mindfulness practices',
        'Therapy options'
      ],
      resources: [
        { type: 'tool', title: 'Mental Health Assessment', link: '#' },
        { type: 'article', title: 'Stress Management Guide', link: '#' }
      ]
    },
    {
      id: 'fitness',
      title: 'Fitness & Nutrition',
      icon: '🏋️',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Strength training benefits',
        'Protein requirements',
        'Heart-healthy diets',
        'Weight management',
        'Injury prevention',
        'Age-appropriate exercise'
      ],
      resources: [
        { type: 'plan', title: 'Workout Plans', link: '#' },
        { type: 'recipe', title: 'Healthy Recipes', link: '#' }
      ]
    },
    {
      id: 'sexual',
      title: 'Sexual Health',
      icon: '💑',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'ED causes and treatments',
        'STI prevention',
        'Sexual function concerns',
        'Communication skills',
        'Healthy relationships',
        'Libido changes with age'
      ],
      resources: [
        { type: 'article', title: 'ED Treatment Options', link: '#' },
        { type: 'guide', title: 'Sexual Health FAQ', link: '#' }
      ]
    },
    {
      id: 'preventive',
      title: 'Preventive Care',
      icon: '🩺',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Annual physical exams',
        'Vaccination schedules',
        'Dental health',
        'Vision and hearing tests',
        'Bone density screening',
        'Diabetes risk assessment'
      ],
      resources: [
        { type: 'tool', title: 'Preventive Checklist', link: '#' },
        { type: 'guide', title: 'Annual Health Planner', link: '#' }
      ]
    }
  ];

  // Filter topics based on search and age selection
  const filteredTopics = healthTopics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.content.some(item => item.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesAge = selectedAge === 'all' || topic.ages.includes(selectedAge);
    
    return matchesSearch && matchesAge;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section with Back Button */}
        <div className="text-center mb-10 relative">
          {/* Back Button */}
          <div className="absolute left-0 top-0">
            <button 
              onClick={() => window.location.href = '/home'}
              className="flex items-center bg-white px-4 py-2 rounded-full shadow-sm border border-green-200 text-green-600 hover:text-green-700 hover:bg-green-50 transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Home
            </button>
          </div>
          
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-blue-700 mb-3">
            Men's Health & Wellness
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Proactive care, resources, and support for every stage of a man's life journey
          </p>
          
          {/* Search and Filter Bar */}
          <div className="mt-6 max-w-4xl mx-auto space-y-4 md:space-y-0 md:flex md:space-x-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search health topics..."
                className="w-full p-3 pl-10 rounded-full border border-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="absolute left-3 top-3 text-gray-400">🔍</span>
            </div>
            
            <select 
              className="p-3 rounded-full border border-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm bg-white"
              value={selectedAge}
              onChange={(e) => setSelectedAge(e.target.value)}
            >
              {ageGroups.map(age => (
                <option key={age.value} value={age.value}>{age.label}</option>
              ))}
            </select>
            
            
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">40%</div>
            <div className="text-sm text-gray-600">Lower Risk with Screening</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">10+</div>
            <div className="text-sm text-gray-600">Years Life Expectancy Gain</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">85%</div>
            <div className="text-sm text-gray-600">Preventable Heart Disease</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">24/7</div>
            <div className="text-sm text-gray-600">Mental Health Support</div>
          </div>
        </div>
        
        {/* Health Topics Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTopics.map((topic) => (
            <div 
              key={topic.id}
              className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 ${
                activeSection === topic.id ? 'ring-2 ring-green-500 scale-105' : 'hover:shadow-xl'
              }`}
            >
              <div 
                className="p-5 cursor-pointer flex justify-between items-center"
                onClick={() => toggleSection(topic.id)}
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{topic.icon}</span>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">{topic.title}</h2>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {topic.ages.map(age => (
                        <span key={age} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          {ageGroups.find(a => a.value === age)?.label.split(' ')[0]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <span className={`transform transition-transform ${activeSection === topic.id ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </div>
              
              <div className={`px-5 overflow-hidden transition-all duration-300 ${
                activeSection === topic.id ? 'max-h-96 pb-5' : 'max-h-0'
              }`}>
                <ul className="space-y-2 mb-4">
                  {topic.content.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
                
                {/* Resources */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-800 mb-2">Resources:</h4>
                  <div className="flex flex-wrap gap-2">
                    {topic.resources.map((resource, index) => (
                      <a key={index} href={resource.link} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200">
                        {resource.title}
                      </a>
                    ))}
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button className="text-sm bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1 rounded-full transition-colors flex-1">
                    Learn More
                  </button>
                  <button className="text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-full transition-colors flex-1">
                    Find Resources
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results Message */}
        {filteredTopics.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700">No topics found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
        
        {/* Additional Resources Section */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Additional Resources</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center p-4">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📚</span>
              </div>
              <h3 className="font-semibold text-gray-800">Health Guides</h3>
              <p className="text-sm text-gray-600 mt-2">Comprehensive men's health information</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">👨‍⚕️</span>
              </div>
              <h3 className="font-semibold text-gray-800">Specialist Directory</h3>
              <p className="text-sm text-gray-600 mt-2">Find men's health experts</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="font-semibold text-gray-800">Support Groups</h3>
              <p className="text-sm text-gray-600 mt-2">Connect with other men</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="font-semibold text-gray-800">Health Tracker</h3>
              <p className="text-sm text-gray-600 mt-2">Monitor your health metrics</p>
            </div>
          </div>
        </div>
        
        {/* Emergency Section */}
        <div className="mt-8 bg-red-50 border border-red-200 rounded-xl p-5 text-center">
          <h3 className="font-bold text-red-700 text-lg">Need Immediate Help?</h3>
          <p className="text-red-600 mt-1">If you're experiencing a medical emergency, call 911 or your local emergency number</p>
          <div className="mt-3 flex justify-center space-x-4">
            <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
              Emergency Contacts
            </button>
            <button className="bg-white text-red-600 border border-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors">
              Crisis Resources
            </button>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="mt-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white text-center">
          <h3 className="text-xl font-bold mb-2">Stay Proactive About Your Health</h3>
          <p className="mb-4 opacity-90">Get men's health tips and updates delivered to your inbox</p>
          <div className="flex max-w-md mx-auto">
            <input type="email" placeholder="Your email" className="flex-1 p-3 rounded-l-lg text-gray-800" />
            <button className="bg-white text-green-600 px-6 rounded-r-lg font-semibold">Subscribe</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenHealthPage;