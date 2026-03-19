import React, { useState } from 'react';

const WomenHealthPage = () => {
  const [activeSection, setActiveSection] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAge, setSelectedAge] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);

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
      id: 'reproductive',
      title: 'Reproductive Health',
      icon: '🌸',
      ages: ['teens', '20s', '30s', '40s'],
      content: [
        'Menstrual health and disorders',
        'Contraception options',
        'Fertility awareness',
        'STI prevention',
        'PCOS and endometriosis',
        'Pelvic health'
      ],
      resources: [
        { type: 'article', title: 'Understanding Your Cycle', link: '#' },
        { type: 'video', title: 'Contraception Methods Explained', link: '#' },
        { type: 'tool', title: 'Symptom Tracker', link: '#' }
      ]
    },
    {
      id: 'breast',
      title: 'Breast Health',
      icon: '💗',
      ages: ['20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Self-examination techniques',
        'Mammogram guidelines',
        'Common breast conditions',
        'Lactation support',
        'Genetic screening options'
      ],
      resources: [
        { type: 'guide', title: 'Breast Self-Exam Guide', link: '#' },
        { type: 'article', title: 'Mammogram FAQs', link: '#' }
      ]
    },
    {
      id: 'pregnancy',
      title: 'Pregnancy & Postpartum',
      icon: '🤰',
      ages: ['20s', '30s', '40s'],
      content: [
        'Prenatal care timeline',
        'Nutrition during pregnancy',
        'Postpartum recovery',
        'Postpartum depression awareness',
        'Breastfeeding support'
      ],
      resources: [
        { type: 'checklist', title: 'Pregnancy Checklist', link: '#' },
        { type: 'article', title: 'Postpartum Recovery Tips', link: '#' }
      ]
    },
    {
      id: 'menopause',
      title: 'Menopause Management',
      icon: '🌺',
      ages: ['40s', '50s', '60plus'],
      content: [
        'Symptom relief strategies',
        'Hormone therapy options',
        'Bone health considerations',
        'Cardiovascular changes',
        'Mental health during transition'
      ],
      resources: [
        { type: 'article', title: 'Managing Hot Flashes', link: '#' },
        { type: 'tool', title: 'Symptom Diary', link: '#' }
      ]
    },
    {
      id: 'preventive',
      title: 'Preventive Screenings',
      icon: '🩺',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Pap smears (21-65 years)',
        'Mammograms (40+ years)',
        'Bone density (65+ years)',
        'Cholesterol checks (20+ years)',
        'Diabetes screening'
      ],
      resources: [
        { type: 'tool', title: 'Screening Schedule', link: '#' },
        { type: 'guide', title: 'Preventive Care Guide', link: '#' }
      ]
    },
    {
      id: 'mental',
      title: 'Mental Wellness',
      icon: '🧠',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Anxiety and depression screening',
        'Stress management techniques',
        'Work-life balance strategies',
        'Mindfulness practices',
        'Therapy options'
      ],
      resources: [
        { type: 'tool', title: 'Mental Health Assessment', link: '#' },
        { type: 'article', title: 'Self-Care Strategies', link: '#' }
      ]
    },
    {
      id: 'nutrition',
      title: 'Nutrition & Fitness',
      icon: '🥗',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Balanced diet for different life stages',
        'Exercise recommendations',
        'Bone health nutrition',
        'Heart-healthy eating',
        'Weight management'
      ],
      resources: [
        { type: 'recipe', title: 'Healthy Recipes', link: '#' },
        { type: 'plan', title: 'Fitness Plan', link: '#' }
      ]
    },
    {
      id: 'sexual',
      title: 'Sexual Health',
      icon: '💝',
      ages: ['teens', '20s', '30s', '40s', '50s', '60plus'],
      content: [
        'Healthy relationships',
        'Consent and boundaries',
        'Sexual function concerns',
        'Intimacy after menopause',
        'Communication skills'
      ],
      resources: [
        { type: 'article', title: 'Healthy Relationships Guide', link: '#' },
        { type: 'video', title: 'Communication Skills', link: '#' }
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

  // Appointment Modal Component
  const AppointmentModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <h3 className="text-xl font-bold text-pink-700 mb-4">Schedule an Appointment</h3>
        <form className="space-y-4">
          <input type="text" placeholder="Full Name" className="w-full p-3 border rounded-lg" />
          <input type="email" placeholder="Email" className="w-full p-3 border rounded-lg" />
          <input type="tel" placeholder="Phone Number" className="w-full p-3 border rounded-lg" />
          <select className="w-full p-3 border rounded-lg">
            <option>Select Specialty</option>
            <option>Gynecology</option>
            <option>Obstetrics</option>
            <option>Mental Health</option>
            <option>Nutrition</option>
          </select>
          <div className="flex space-x-3">
            <button type="button" onClick={() => setShowAppointmentModal(false)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg">
              Cancel
            </button>
            <button type="submit" className="flex-1 bg-pink-600 text-white py-2 rounded-lg">
              Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
  <div className="max-w-7xl mx-auto">
    
    {/* Header Section */}
    <div className="text-center mb-10 relative">
      {/* Back Button */}
      <div className="absolute left-0 top-0">
        <button 
          onClick={() => window.location.href = '/home'}
          className="flex items-center text-pink-600 hover:text-pink-700 transition-colors"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Home
        </button>
      </div>
      
      <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-700 to-purple-700 mb-3">
        Women's Health & Wellness
      </h1>
      <p className="text-lg text-gray-600 max-w-2xl mx-auto">
        Comprehensive care, resources, and support for every stage of a woman's life journey
      </p>
      
      {/* Search and Filter Bar */}
      <div className="mt-6 max-w-4xl mx-auto space-y-4 md:space-y-0 md:flex md:space-x-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search health topics..."
            className="w-full p-3 pl-10 rounded-full border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="absolute left-3 top-3 text-gray-400">🔍</span>
        </div>
        
        <select 
          className="p-3 rounded-full border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm bg-white"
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
            <div className="text-2xl font-bold text-pink-600">50+</div>
            <div className="text-sm text-gray-600">Health Topics</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-purple-600">24/7</div>
            <div className="text-sm text-gray-600">Support Available</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">100+</div>
            <div className="text-sm text-gray-600">Experts</div>
          </div>
          <div className="bg-white p-4 rounded-xl text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">1M+</div>
            <div className="text-sm text-gray-600">Women Helped</div>
          </div>
        </div>
        
        {/* Health Topics Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTopics.map((topic) => (
            <div 
              key={topic.id}
              className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 ${
                activeSection === topic.id ? 'ring-2 ring-pink-500 scale-105' : 'hover:shadow-xl'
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
                        <span key={age} className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded-full">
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
                      <span className="text-pink-500 mr-2">•</span>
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
                  <button className="text-sm bg-pink-100 text-pink-700 hover:bg-pink-200 px-3 py-1 rounded-full transition-colors flex-1">
                    Learn More
                  </button>
                  <button className="text-sm bg-purple-100 text-purple-700 hover:bg-purple-200 px-3 py-1 rounded-full transition-colors flex-1">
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
              <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📚</span>
              </div>
              <h3 className="font-semibold text-gray-800">Educational Materials</h3>
              <p className="text-sm text-gray-600 mt-2">Downloadable guides and articles</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">👩‍⚕️</span>
              </div>
              <h3 className="font-semibold text-gray-800">Find a Specialist</h3>
              <p className="text-sm text-gray-600 mt-2">Connect with healthcare providers</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="font-semibold text-gray-800">Support Communities</h3>
              <p className="text-sm text-gray-600 mt-2">Join discussions with other women</p>
            </div>
            
            <div className="text-center p-4">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="font-semibold text-gray-800">Mobile App</h3>
              <p className="text-sm text-gray-600 mt-2">Track your health on the go</p>
            </div>
          </div>
        </div>
        
        {/* Newsletter Signup */}
        <div className="mt-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl p-6 text-white text-center">
          <h3 className="text-xl font-bold mb-2">Stay Informed</h3>
          <p className="mb-4 opacity-90">Get the latest women's health updates and tips</p>
          <div className="flex max-w-md mx-auto">
            <input type="email" placeholder="Your email" className="flex-1 p-3 rounded-l-lg text-gray-800" />
            <button className="bg-white text-pink-600 px-6 rounded-r-lg font-semibold">Subscribe</button>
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
      </div>

     
    </div>
  );
};

export default WomenHealthPage;