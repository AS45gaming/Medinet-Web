import React, { useState } from 'react';

const DoctorCommunityRoom = () => {
  const [activeTab, setActiveTab] = useState('discussion');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [mentorFilter, setMentorFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('All Categories');

  const mockUsers = [
    { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Cardiology', avatar: '👩‍⚕️', isMentor: true, rating: 4.9, mentees: 15 },
    { id: '2', name: 'Dr. Michael Chen', specialty: 'Pediatrics', avatar: '👨‍⚕️', isMentor: true, rating: 4.8, mentees: 12 },
    { id: '3', name: 'Dr. Lisa Rodriguez', specialty: 'Psychiatry', avatar: '👩‍⚕️', isMentor: true, rating: 4.7, mentees: 10 },
    { id: '4', name: 'Dr. James Wilson', specialty: 'Neurology', avatar: '👨‍⚕️', isMentor: true, rating: 4.9, mentees: 18 },
    { id: '5', name: 'Dr. Emily Patel', specialty: 'Oncology', avatar: '👩‍⚕️', isMentor: true, rating: 4.8, mentees: 14 },
    { id: '6', name: 'Dr. Robert Anderson', specialty: 'Surgery', avatar: '👨‍⚕️', isMentor: true, rating: 4.9, mentees: 20 },
    { id: '7', name: 'Dr. Maria Garcia', specialty: 'Dermatology', avatar: '👩‍⚕️', isMentor: true, rating: 4.7, mentees: 11 },
    { id: '8', name: 'Dr. David Kim', specialty: 'Radiology', avatar: '👨‍⚕️', isMentor: true, rating: 4.8, mentees: 13 },
    { id: '9', name: 'Dr. Jennifer Lee', specialty: 'Endocrinology', avatar: '👩‍⚕️', isMentor: true, rating: 4.6, mentees: 9 },
    { id: '10', name: 'Dr. Thomas Brown', specialty: 'Orthopedics', avatar: '👨‍⚕️', isMentor: true, rating: 4.9, mentees: 16 },
    { id: '11', name: 'Dr. Amanda White', specialty: 'Gastroenterology', avatar: '👩‍⚕️', isMentor: true, rating: 4.7, mentees: 12 },
    { id: '12', name: 'Dr. Christopher Davis', specialty: 'Pulmonology', avatar: '👨‍⚕️', isMentor: true, rating: 4.8, mentees: 14 },
    { id: '13', name: 'Dr. Sophia Martinez', specialty: 'Nephrology', avatar: '👩‍⚕️', isMentor: true, rating: 4.6, mentees: 8 },
    { id: '14', name: 'Dr. William Taylor', specialty: 'Rheumatology', avatar: '👨‍⚕️', isMentor: true, rating: 4.9, mentees: 17 },
    { id: '15', name: 'Dr. Olivia Thompson', specialty: 'Hematology', avatar: '👩‍⚕️', isMentor: true, rating: 4.8, mentees: 13 },
    { id: '16', name: 'Dr. Daniel Harris', specialty: 'Urology', avatar: '👨‍⚕️', isMentor: true, rating: 4.7, mentees: 11 },
    { id: '17', name: 'Dr. Isabella Clark', specialty: 'Ophthalmology', avatar: '👩‍⚕️', isMentor: true, rating: 4.9, mentees: 19 },
    { id: '18', name: 'Dr. Matthew Lewis', specialty: 'Otolaryngology', avatar: '👨‍⚕️', isMentor: true, rating: 4.6, mentees: 10 },
    { id: '19', name: 'Dr. Ava Walker', specialty: 'Infectious Disease', avatar: '👩‍⚕️', isMentor: true, rating: 4.8, mentees: 15 },
    { id: '20', name: 'Dr. Ethan Hall', specialty: 'Emergency Medicine', avatar: '👨‍⚕️', isMentor: true, rating: 4.9, mentees: 21 },
  ];

  const mockSpecialties = [
    { id: '1', name: 'Cardiology', icon: '❤️', memberCount: 1245 },
    { id: '2', name: 'Pediatrics', icon: '👶', memberCount: 987 },
    { id: '3', name: 'Psychiatry', icon: '🧠', memberCount: 876 },
  ];

  // Get unique specialties for filter dropdown
  const uniqueSpecialties = [...new Set(mockUsers.map(user => user.specialty))].sort();

  // Filter mentors based on selected filter and limit to 6
  const filteredMentors = (mentorFilter === 'all' 
    ? mockUsers.filter(u => u.isMentor)
    : mockUsers.filter(u => u.isMentor && u.specialty === mentorFilter)
  ).slice(0, 6); // Limit to 6 mentors

  // Handle search functionality
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Here you would typically make an API call or filter data
      // For now, we'll just show an alert with the search details
      alert(`Searching for: "${searchQuery}" in category: ${searchCategory}`);
      // You can implement actual search logic here based on your data structure
    } else {
      alert('Please enter a search term');
    }
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchCategory('All Categories');
  };

  return (
    <div className="min-h-screen bg-blue-50">
      {/* Navigation Tabs */}
      <div className="bg-gray-100 border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex space-x-1 overflow-x-auto">
            {[
              { id: 'discussion', label: 'Discussion', icon: '💬' },
              { id: 'specialties', label: 'Specialties', icon: '🏥' },
              { id: 'resources', label: 'Resources', icon: '📚' },
              { id: 'webinars', label: 'Webinars', icon: '🎓' },
              { id: 'collaboration', label: 'Collaboration', icon: '🤝' },
              { id: 'mentorship', label: 'Mentorship', icon: '👨‍🏫' }
            ].map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center space-x-2 py-3 px-4 font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-500'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Discussion Forum Content */}
        {activeTab === 'discussion' && (
          <div>
            {/* Quick Stats Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-100 rounded-lg shadow-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Posts</p>
                    <p className="text-2xl font-bold text-gray-900">1,234</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-2xl">💬</span>
                  </div>
                </div>
                <p className="text-xs text-green-600 mt-2">↑ 12% from last month</p>
              </div>
              
              <div className="bg-gray-100 rounded-lg shadow-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Members</p>
                    <p className="text-2xl font-bold text-gray-900">5,678</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <span className="text-2xl">👥</span>
                  </div>
                </div>
                <p className="text-xs text-green-600 mt-2">↑ 8% from last month</p>
              </div>
              
              <div className="bg-gray-100 rounded-lg shadow-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Upcoming Events</p>
                    <p className="text-2xl font-bold text-gray-900">12</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-2xl">📅</span>
                  </div>
                </div>
                <p className="text-xs text-blue-600 mt-2">3 this week</p>
              </div>
              
              <div className="bg-gray-100 rounded-lg shadow-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">CME Credits</p>
                    <p className="text-2xl font-bold text-gray-900">24.5</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                    <span className="text-2xl">🏅</span>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-2">Earned this year</p>
              </div>
            </div>

            {/* Enhanced Search Bar */}
            <div className="bg-gray-100 rounded-lg shadow-md p-4 mb-6">
              <form onSubmit={handleSearch} className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search discussions, articles, doctors, specialties..."
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <select 
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>All Categories</option>
                  <option>Discussions</option>
                  <option>Articles</option>
                  <option>Doctors</option>
                  <option>Specialties</option>
                  <option>Events</option>
                  <option>Resources</option>
                </select>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </form>
              
              {/* Search suggestions */}
              {searchQuery && (
                <div className="mt-3 p-3 bg-white border border-gray-200 rounded-md shadow-sm">
                  <p className="text-sm text-gray-600 mb-2">Quick suggestions:</p>
                  <div className="flex flex-wrap gap-2">
                    {['Cardiology', 'Pediatrics', 'Mental Health', 'Surgery', 'Research']
                      .filter(item => item.toLowerCase().includes(searchQuery.toLowerCase()))
                      .slice(0, 3)
                      .map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => setSearchQuery(suggestion)}
                          className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>

           

            {/* Featured Mentors with Filter - Now showing only 6 */}
            <div className="bg-gray-100 rounded-lg shadow-md p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2 md:mb-0">Featured Mentors</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Filter by specialty:</span>
                  <select 
                    value={mentorFilter}
                    onChange={(e) => setMentorFilter(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Specialties</option>
                    {uniqueSpecialties.map(specialty => (
                      <option key={specialty} value={specialty}>{specialty}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              {filteredMentors.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No mentors found for the selected specialty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMentors.map(mentor => (
                    <div key={mentor.id} className="border rounded-lg p-4 hover:shadow-lg transition-shadow bg-white">
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-2xl flex-shrink-0">
                          {mentor.avatar}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{mentor.name}</h4>
                          <p className="text-sm text-gray-600 mb-1">{mentor.specialty}</p>
                          <div className="flex items-center text-sm text-gray-500 mb-2">
                            <span className="text-yellow-500">⭐ {mentor.rating}</span>
                            <span className="mx-2">•</span>
                            <span>{mentor.mentees} mentees</span>
                          </div>
                          <button className="w-full px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                            Connect
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              
              {/* View All Mentors Button */}
              <div className="text-center mt-6">
                <button className="px-6 py-2 border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors">
                  View All Mentors
                </button>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-gray-100 rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Upcoming Events</h3>
                <button className="text-sm text-blue-600 font-medium">View All</button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center p-3 border rounded-lg hover:border-blue-300 bg-white">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex flex-col items-center justify-center mr-4">
                    <span className="text-xs text-blue-600 font-medium">SEP</span>
                    <span className="text-lg font-bold text-blue-600">20</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">Advances in Cardiac Imaging</h4>
                    <p className="text-sm text-gray-600">6:00 PM • 1.5 CME Credits</p>
                  </div>
                  <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md">
                    Register
                  </button>
                </div>
              </div>
            </div>

            {/* Community Polls */}
            <div className="bg-gray-100 rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Community Polls</h3>
              <div className="border rounded-lg p-4 bg-white">
                <h4 className="font-medium text-gray-900 mb-2">Preferred method for continuing education?</h4>
                <div className="space-y-3 mt-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm text-gray-700">Online webinars</label>
                      <span className="text-sm text-gray-600">45%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm text-gray-700">In-person conferences</label>
                      <span className="text-sm text-gray-600">30%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">234 votes • Poll ends in 3 days</p>
              </div>
            </div>

            {/* Resource Library */}
            <div className="bg-gray-100 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Access Resources</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button className="flex flex-col items-center p-4 border rounded-lg hover:border-blue-300 hover:shadow-md bg-white">
                  <span className="text-3xl mb-2">📚</span>
                  <span className="text-sm font-medium text-gray-900">Clinical Guidelines</span>
                </button>
                <button className="flex flex-col items-center p-4 border rounded-lg hover:border-blue-300 hover:shadow-md bg-white">
                  <span className="text-3xl mb-2">📋</span>
                  <span className="text-sm font-medium text-gray-900">Case Templates</span>
                </button>
                <button className="flex flex-col items-center p-4 border rounded-lg hover:border-blue-300 hover:shadow-md bg-white">
                  <span className="text-3xl mb-2">💊</span>
                  <span className="text-sm font-medium text-gray-900">Drug Database</span>
                </button>
                <button className="flex flex-col items-center p-4 border rounded-lg hover:border-blue-300 hover:shadow-md bg-white">
                  <span className="text-3xl mb-2">🔬</span>
                  <span className="text-sm font-medium text-gray-900">Diagnostic Tools</span>
                </button>
              </div>
            </div>
          </div>
        )}


        {/* Specialties Content */}
        {activeTab === 'specialties' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Medical Specialties</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mockSpecialties.map((specialty) => (
                <div key={specialty.id} className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center mb-4">
                    <span className="text-4xl mr-4">{specialty.icon}</span>
                    <h3 className="text-xl font-bold text-gray-900">{specialty.name}</h3>
                  </div>
                  <p className="text-gray-600 mb-4">{specialty.memberCount} members</p>
                  <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                    Join Community
                  </button>
                </div>
              ))}
              <div className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">🧬</span>
                  <h3 className="text-xl font-bold text-gray-900">Genetics</h3>
                </div>
                <p className="text-gray-600 mb-4">432 members</p>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Join Community
                </button>
              </div>
              <div className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">🩺</span>
                  <h3 className="text-xl font-bold text-gray-900">Emergency Medicine</h3>
                </div>
                <p className="text-gray-600 mb-4">821 members</p>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Join Community
                </button>
              </div>
              <div className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">🦴</span>
                  <h3 className="text-xl font-bold text-gray-900">Orthopedics</h3>
                </div>
                <p className="text-gray-600 mb-4">654 members</p>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Join Community
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Resources Content */}
        {activeTab === 'resources' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Latest Medical Research & Articles</h2>
            <div className="space-y-6">
              <div className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-gray-900">Breakthrough in mRNA Vaccines for Cancer</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Oncology
                  </span>
                </div>
                <p className="text-gray-700 mb-4">New study shows promising results in phase II trials for personalized cancer vaccines using mRNA technology.</p>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Nature Medicine</span>
                  <span>Sep 15, 2025</span>
                </div>
                <button className="mt-4 text-sm text-blue-600 font-medium hover:underline">Read Full Article →</button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-gray-900">AI-Assisted Diagnosis in Radiology</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Radiology
                  </span>
                </div>
                <p className="text-gray-700 mb-4">How machine learning algorithms are improving accuracy in detecting early-stage diseases through medical imaging.</p>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Radiology Journal</span>
                  <span>Sep 14, 2025</span>
                </div>
                <button className="mt-4 text-sm text-blue-600 font-medium hover:underline">Read Full Article →</button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-gray-900">Mental Health Impacts of Climate Change</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Psychiatry
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Emerging research on psychological effects of environmental changes and strategies for clinical intervention.</p>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>The Lancet Psychiatry</span>
                  <span>Sep 16, 2025</span>
                </div>
                <button className="mt-4 text-sm text-blue-600 font-medium hover:underline">Read Full Article →</button>
              </div>
            </div>
          </div>
        )}

        {/* Webinars Content */}
        {activeTab === 'webinars' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Webinars & CME</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Advances in Cardiac Imaging</h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    1.5 CME
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Explore the latest techniques in non-invasive cardiac imaging and their impact on patient outcomes.</p>
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👩‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Sarah Johnson</p>
                    <p className="text-xs text-gray-500">Cardiology</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                  <span>📅 Sep 20, 2025 • 6:00 PM</span>
                </div>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Register Now
                </button>
              </div>
              
              <div className="bg-gray-100 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-2 border-red-200">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Pediatric Mental Health First Aid</h3>
                  <div className="flex flex-col items-end space-y-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                      LIVE NOW
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      2.0 CME
                    </span>
                  </div>
                </div>
                <p className="text-gray-700 mb-4">Learn evidence-based approaches to addressing mental health crises in pediatric patients.</p>
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👨‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Michael Chen</p>
                    <p className="text-xs text-gray-500">Pediatrics</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                  <span>📅 Sep 18, 2025 • 5:30 PM</span>
                </div>
                <button className="w-full px-4 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700">
                  Join Live Session
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Oncology: Immunotherapy Advances</h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    1.0 CME
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Discuss recent advances in cancer treatment using immunotherapy and checkpoint inhibitors.</p>
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👩‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Emily Patel</p>
                    <p className="text-xs text-gray-500">Oncology</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                  <span>📅 Sep 22, 2025 • 7:00 PM</span>
                </div>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Register Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collaboration Content */}
        {activeTab === 'collaboration' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Collaboration Hub</h2>
            <p className="text-gray-600 mb-8">Secure communication with specialists & hospitals for complex case consultations.</p>
            
            <div className="space-y-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Cardiology Specialists Group</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    Specialist
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Last message: Discussing new stent technology for complex coronary cases</p>
                <div className="flex items-center mb-4">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-sm">
                      👩‍⚕️
                    </div>
                    <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-sm">
                      👨‍⚕️
                    </div>
                    <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-sm">
                      👩‍⚕️
                    </div>
                  </div>
                  <span className="ml-4 text-sm text-gray-600">3 participants</span>
                </div>
                <div className="text-sm text-gray-500 mb-4">Last active: Sep 20, 2025 • 3:45 PM</div>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Join Chat
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">City General Hospital Coordination</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Hospital
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Last message: Patient transfer details and admission protocols</p>
                <div className="flex items-center mb-4">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-sm">
                      👨‍⚕️
                    </div>
                    <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-sm">
                      👩‍⚕️
                    </div>
                  </div>
                  <span className="ml-4 text-sm text-gray-600">2 participants</span>
                </div>
                <div className="text-sm text-gray-500 mb-4">Last active: Sep 19, 2025 • 2:30 PM</div>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Join Chat
                </button>
              </div>
            </div>
            
            <div className="bg-gray-100 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Start New Collaboration</h3>
              <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                <input 
                  type="text" 
                  placeholder="Room name" 
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Select Type</option>
                  <option>Specialist Group</option>
                  <option>Hospital Network</option>
                </select>
                <button className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Create Room
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mentorship Content */}
        {activeTab === 'mentorship' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Mentorship Programs</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Cardiology Research Mentorship</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Active
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Guidance on designing and publishing clinical research in cardiology</p>
                
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👩‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Sarah Johnson</p>
                    <p className="text-xs text-gray-500">Cardiology</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">Spots available</p>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">2 spots left (3/5 filled)</p>
                </div>
                
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Apply Now
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Early Career Pediatric Practice</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Active
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Transitioning from residency to independent practice in pediatrics</p>
                
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👨‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Michael Chen</p>
                    <p className="text-xs text-gray-500">Pediatrics</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">Spots available</p>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">2 spots left (6/8 filled)</p>
                </div>
                
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Apply Now
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Oncology Patient Care Excellence</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Open
                  </span>
                </div>
                <p className="text-gray-700 mb-4">Best practices for managing complex oncology cases and patient communication</p>
                
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-2">
                    👩‍⚕️
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dr. Emily Patel</p>
                    <p className="text-xs text-gray-500">Oncology</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">Spots available</p>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '50%' }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">2 spots left (2/4 filled)</p>
                </div>
                
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700">
                  Apply Now
                </button>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
              <h3 className="text-xl font-bold mb-2">Become a Mentor</h3>
              <p className="mb-4">Share your expertise and guide the next generation of medical professionals</p>
              <button className="px-6 py-2 bg-white text-indigo-600 rounded-md font-medium hover:bg-gray-100">
                Apply as Mentor
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DoctorCommunityRoom; 