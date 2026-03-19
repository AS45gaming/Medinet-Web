import { useState, useEffect } from 'react';
import { Calendar, Clock, HeartPulse, ArrowLeft, Moon, TrendingUp, RotateCcw, Bell, Download, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const MenstrualCycleCalculator = () => {
  const navigate = useNavigate();
  const [lastPeriodDate, setLastPeriodDate] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [predictions, setPredictions] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('calculator');
  const [notifications, setNotifications] = useState(true);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('cycleHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const calculateCycle = () => {
    if (!lastPeriodDate) return;

    const lastPeriod = new Date(lastPeriodDate);
    const nextPeriod = new Date(lastPeriod);
    nextPeriod.setDate(nextPeriod.getDate() + cycleLength);

    const ovulationDate = new Date(lastPeriod);
    ovulationDate.setDate(ovulationDate.getDate() + Math.floor(cycleLength / 2) - 1);

    const fertileStart = new Date(ovulationDate);
    fertileStart.setDate(fertileStart.getDate() - 3);

    const fertileEnd = new Date(ovulationDate);
    fertileEnd.setDate(fertileEnd.getDate() + 1);

    const pmsStart = new Date(nextPeriod);
    pmsStart.setDate(pmsStart.getDate() - 7);

    const periodEnd = new Date(lastPeriod);
    periodEnd.setDate(periodEnd.getDate() + periodLength);

    const today = new Date();
    const cycleDay = Math.floor((today.getTime() - lastPeriod.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const result = {
      nextPeriod: nextPeriod.toLocaleDateString(),
      ovulation: ovulationDate.toLocaleDateString(),
      fertileWindow: {
        start: fertileStart.toLocaleDateString(),
        end: fertileEnd.toLocaleDateString()
      },
      pmsStart: pmsStart.toLocaleDateString(),
      periodEnd: periodEnd.toLocaleDateString(),
      currentCycleDay: cycleDay > cycleLength ? cycleLength : cycleDay,
      cyclePhase: getCyclePhase(cycleDay, cycleLength)
    };

    setPredictions(result);

    // Save to history
    const newEntry = {
      lastPeriod: lastPeriodDate,
      cycleLength,
      periodLength,
      predictions: result,
      calculatedDate: new Date().toLocaleDateString()
    };

    const updatedHistory = [newEntry, ...history.slice(0, 9)];
    setHistory(updatedHistory);
    localStorage.setItem('cycleHistory', JSON.stringify(updatedHistory));
  };

  const getCyclePhase = (cycleDay, totalCycleLength) => {
    if (cycleDay <= 7) return { name: 'Menstrual', description: 'Period phase', color: 'bg-pink-500' };
    if (cycleDay <= 14) return { name: 'Follicular', description: 'Pre-ovulation', color: 'bg-blue-500' };
    if (cycleDay <= 17) return { name: 'Ovulation', description: 'Fertile window', color: 'bg-green-500' };
    if (cycleDay <= totalCycleLength - 7) return { name: 'Luteal', description: 'Post-ovulation', color: 'bg-purple-500' };
    return { name: 'PMS', description: 'Pre-menstrual', color: 'bg-orange-500' };
  };

  const resetCalculator = () => {
    setLastPeriodDate('');
    setPredictions(null);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('cycleHistory');
  };

  const exportData = () => {
    const data = {
      predictions,
      history,
      exportDate: new Date().toLocaleDateString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `menstrual-cycle-data-${new Date().getTime()}.json`;
    link.click();
  };

  const shareResults = () => {
    if (navigator.share && predictions) {
      navigator.share({
        title: 'My Menstrual Cycle Predictions',
        text: `Next period: ${predictions.nextPeriod}, Ovulation: ${predictions.ovulation}`,
        url: window.location.href
      });
    }
  };

  const getPhaseInsights = (phaseName) => {
    const insights = {
      Menstrual: {
        tips: ['Rest and hydrate well', 'Use heating pad for cramps', 'Eat iron-rich foods'],
        symptoms: ['Cramps', 'Fatigue', 'Bloating']
      },
      Follicular: {
        tips: ['Great time for exercise', 'Focus on protein intake', 'Plan creative projects'],
        symptoms: ['Increasing energy', 'Clear skin', 'Positive mood']
      },
      Ovulation: {
        tips: ['Ideal time for conception', 'Stay hydrated', 'Monitor cervical mucus'],
        symptoms: ['Increased libido', 'Mittelschmerz', 'Clear discharge']
      },
      Luteal: {
        tips: ['Reduce caffeine', 'Practice stress management', 'Get enough sleep'],
        symptoms: ['Breast tenderness', 'Mood swings', 'Food cravings']
      },
      PMS: {
        tips: ['Reduce salt intake', 'Gentle exercise', 'Warm baths'],
        symptoms: ['Irritability', 'Bloating', 'Headaches']
      }
    };
    return insights[phaseName] || { tips: [], symptoms: [] };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="h-6 w-6 text-gray-700" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-pink-100 rounded-xl">
                  <Moon className="h-8 w-8 text-pink-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Cycle Tracker</h1>
                  <p className="text-gray-600 text-sm">Track and predict your menstrual cycle</p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={shareResults}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Share results"
              >
                <Share2 className="h-5 w-5" />
              </button>
              <button
                onClick={exportData}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Export data"
              >
                <Download className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex space-x-1 bg-white/80 backdrop-blur-sm rounded-2xl p-2 mb-8 max-w-md mx-auto border border-gray-200"
        >
          {[
            { id: 'calculator', label: 'Calculator', icon: Calendar },
            { id: 'history', label: 'History', icon: TrendingUp },
            { id: 'insights', label: 'Insights', icon: HeartPulse }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {/* Calculator Tab */}
            {activeTab === 'calculator' && (
              <motion.div
                key="calculator"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid lg:grid-cols-2 gap-8"
              >
                {/* Input Section */}
                <motion.div 
                  className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200"
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <Calendar className="h-6 w-6 text-pink-600" />
                    Cycle Information
                  </h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">
                        First day of last period
                      </label>
                      <input
                        type="date"
                        value={lastPeriodDate}
                        onChange={(e) => setLastPeriodDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">
                        Cycle length (days)
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="21"
                          max="35"
                          value={cycleLength}
                          onChange={(e) => setCycleLength(parseInt(e.target.value))}
                          className="flex-1"
                        />
                        <span className="text-lg font-bold text-pink-600 w-12 text-center">
                          {cycleLength}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>21 days</span>
                        <span>Average: 28</span>
                        <span>35 days</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">
                        Period length (days)
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="3"
                          max="7"
                          value={periodLength}
                          onChange={(e) => setPeriodLength(parseInt(e.target.value))}
                          className="flex-1"
                        />
                        <span className="text-lg font-bold text-pink-600 w-12 text-center">
                          {periodLength}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>3 days</span>
                        <span>Average: 5</span>
                        <span>7 days</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
                      <input
                        type="checkbox"
                        id="notifications"
                        checked={notifications}
                        onChange={(e) => setNotifications(e.target.checked)}
                        className="rounded text-pink-600 focus:ring-pink-500"
                      />
                      <label htmlFor="notifications" className="flex items-center space-x-2 text-gray-700">
                        <Bell className="h-4 w-4" />
                        <span>Enable cycle reminders</span>
                      </label>
                    </div>
                    
                    <div className="flex space-x-4 pt-4">
                      <button
                        onClick={calculateCycle}
                        className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all font-medium shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                      >
                        <Moon className="h-5 w-5" />
                        Calculate Cycle
                      </button>
                      <button
                        onClick={resetCalculator}
                        className="px-6 bg-gray-200 text-gray-800 py-4 rounded-xl hover:bg-gray-300 transition-all font-medium"
                      >
                        <RotateCcw className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Results Section */}
                <div className="space-y-6">
                  <AnimatePresence>
                    {predictions && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-6"
                      >
                        {/* Current Phase */}
                        <motion.div 
                          className={`p-6 rounded-2xl text-white shadow-xl ${predictions.cyclePhase.color}`}
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                        >
                          <div className="text-center">
                            <h3 className="text-xl font-bold mb-2">Current Phase</h3>
                            <div className="text-3xl font-bold my-2">{predictions.cyclePhase.name}</div>
                            <div className="text-lg opacity-90">{predictions.cyclePhase.description}</div>
                            <div className="mt-3 text-sm">Day {predictions.currentCycleDay} of {cycleLength}</div>
                          </div>
                        </motion.div>

                        {/* Key Dates */}
                        <motion.div 
                          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="h-5 w-5 text-pink-600" />
                            Key Dates
                          </h3>
                          
                          <div className="space-y-3">
                            {[
                              { label: 'Next Period', date: predictions.nextPeriod, color: 'bg-pink-100 text-pink-700' },
                              { label: 'Ovulation', date: predictions.ovulation, color: 'bg-green-100 text-green-700' },
                              { label: 'Fertile Window', date: `${predictions.fertileWindow.start} - ${predictions.fertileWindow.end}`, color: 'bg-blue-100 text-blue-700' },
                              { label: 'PMS Starts', date: predictions.pmsStart, color: 'bg-orange-100 text-orange-700' }
                            ].map((item, index) => (
                              <div key={index} className="flex justify-between items-center p-3 rounded-xl border border-gray-100">
                                <span className="font-medium text-gray-700">{item.label}</span>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.color}`}>
                                  {item.date}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>

                        {/* Phase Insights */}
                        <motion.div 
                          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <HeartPulse className="h-5 w-5 text-pink-600" />
                            Phase Insights
                          </h3>
                          
                          {(() => {
                            const insights = getPhaseInsights(predictions.cyclePhase.name);
                            return (
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-2">Tips</h4>
                                  <ul className="space-y-2">
                                    {insights.tips.map((tip, index) => (
                                      <li key={index} className="flex items-start text-sm text-gray-600">
                                        <span className="text-pink-500 mr-2">•</span>
                                        {tip}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-2">Common Symptoms</h4>
                                  <ul className="space-y-2">
                                    {insights.symptoms.map((symptom, index) => (
                                      <li key={index} className="flex items-start text-sm text-gray-600">
                                        <span className="text-purple-500 mr-2">•</span>
                                        {symptom}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            );
                          })()}
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Cycle Info */}
                  {!predictions && (
                    <motion.div 
                      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Understanding Your Cycle</h3>
                      <div className="space-y-4">
                        {[
                          { phase: 'Menstrual', days: '1-7', description: 'Period phase with bleeding' },
                          { phase: 'Follicular', days: '8-14', description: 'Egg development phase' },
                          { phase: 'Ovulation', days: '15-17', description: 'Fertile window for conception' },
                          { phase: 'Luteal', days: '18-28', description: 'Post-ovulation phase' }
                        ].map((item, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded-full ${
                                item.phase === 'Menstrual' ? 'bg-pink-500' :
                                item.phase === 'Follicular' ? 'bg-blue-500' :
                                item.phase === 'Ovulation' ? 'bg-green-500' : 'bg-purple-500'
                              }`}></div>
                              <span className="font-medium">{item.phase}</span>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-600">{item.days}</div>
                              <div className="text-xs text-gray-500">{item.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <TrendingUp className="h-6 w-6 text-pink-600" />
                    Calculation History
                  </h2>
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      Clear History
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No history yet</h3>
                    <p className="text-gray-500">Your cycle calculations will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.map((entry, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 bg-gray-50 rounded-xl border border-gray-200"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="font-semibold text-gray-900">
                              Last Period: {new Date(entry.lastPeriod).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-gray-500">
                              Cycle: {entry.cycleLength} days • Period: {entry.periodLength} days
                            </div>
                          </div>
                          <div className="text-right text-sm text-gray-500">
                            {entry.calculatedDate}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-gray-600">Next Period</div>
                            <div className="font-medium text-pink-600">{entry.predictions.nextPeriod}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Ovulation</div>
                            <div className="font-medium text-green-600">{entry.predictions.ovulation}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Fertile Window</div>
                            <div className="font-medium text-blue-600">{entry.predictions.fertileWindow.start}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Phase</div>
                            <div className="font-medium text-purple-600">{entry.predictions.cyclePhase.name}</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Insights Tab */}
            {activeTab === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid md:grid-cols-2 gap-8"
              >
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <HeartPulse className="h-5 w-5 text-pink-600" />
                    Cycle Health Tips
                  </h3>
                  <div className="space-y-4">
                    {[
                      "Track your cycle consistently for better predictions",
                      "Stay hydrated throughout all cycle phases",
                      "Adjust exercise intensity based on your energy levels",
                      "Maintain a balanced diet rich in iron and calcium",
                      "Practice stress management techniques",
                      "Get adequate sleep (7-9 hours per night)",
                      "Monitor unusual symptoms and consult a doctor if concerned"
                    ].map((tip, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                        <div className="w-2 h-2 bg-pink-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-gray-700">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Moon className="h-5 w-5 text-pink-600" />
                    Understanding Your Cycle
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                      <h4 className="font-semibold text-pink-800 mb-2">Why Track Your Cycle?</h4>
                      <p className="text-pink-700 text-sm">
                        Understanding your menstrual cycle helps you predict periods, identify fertile windows, 
                        manage symptoms, and maintain overall reproductive health.
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-800 mb-2">When to Consult a Doctor</h4>
                      <p className="text-purple-700 text-sm">
                        If you experience severe pain, irregular cycles, heavy bleeding, or other concerning symptoms, 
                        consult a healthcare provider for proper evaluation.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MenstrualCycleCalculator;