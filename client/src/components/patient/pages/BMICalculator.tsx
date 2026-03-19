import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Scale, Heart, Activity, TrendingUp, Info, Users, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BMICalculator = () => {
  const navigate = useNavigate();
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bmi, setBmi] = useState(null);
  const [bmiCategory, setBmiCategory] = useState({ text: '', color: '', description: '' });
  const [idealWeight, setIdealWeight] = useState({ min: 0, max: 0 });
  const [unitSystem, setUnitSystem] = useState('metric');
  const [activeTab, setActiveTab] = useState('calculator');
  const [history, setHistory] = useState([]);

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('bmiHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const calculateBMI = () => {
    if ((unitSystem === 'metric' && height && weight) || 
        (unitSystem === 'imperial' && height && weight)) {
      
      let bmiValue;
      let heightInMeters;
      
      if (unitSystem === 'metric') {
        const heightNum = parseFloat(height);
        const weightNum = parseFloat(weight);
        heightInMeters = heightNum / 100;
        bmiValue = (weightNum / (heightInMeters * heightInMeters)).toFixed(1);
      } else {
        // Imperial: weight in pounds, height in inches
        const heightNum = parseFloat(height);
        const weightNum = parseFloat(weight);
        heightInMeters = heightNum * 0.0254; // Convert inches to meters
        bmiValue = ((weightNum / (heightNum * heightNum)) * 703).toFixed(1);
      }
      
      setBmi(bmiValue);
      determineCategory(bmiValue);
      calculateIdealWeight(heightInMeters);
      
      // Add to history
      const newEntry = {
        bmi: bmiValue,
        height: height,
        weight: weight,
        unit: unitSystem,
        date: new Date().toLocaleDateString(),
        category: bmiCategory.text
      };
      
      const updatedHistory = [newEntry, ...history.slice(0, 9)]; // Keep last 10 entries
      setHistory(updatedHistory);
      localStorage.setItem('bmiHistory', JSON.stringify(updatedHistory));
    }
  };

  const determineCategory = (bmiValue) => {
    const value = parseFloat(bmiValue);
    if (value < 16) {
      setBmiCategory({ 
        text: 'Severely Underweight', 
        color: 'bg-blue-600',
        description: 'Consult with a healthcare provider for guidance on healthy weight gain.'
      });
    } else if (value >= 16 && value < 18.5) {
      setBmiCategory({ 
        text: 'Underweight', 
        color: 'bg-blue-400',
        description: 'Consider incorporating more nutrient-dense foods into your diet.'
      });
    } else if (value >= 18.5 && value < 25) {
      setBmiCategory({ 
        text: 'Normal Weight', 
        color: 'bg-green-500',
        description: 'Maintain your current lifestyle with balanced nutrition and regular exercise.'
      });
    } else if (value >= 25 && value < 30) {
      setBmiCategory({ 
        text: 'Overweight', 
        color: 'bg-yellow-500',
        description: 'Consider increasing physical activity and making healthier food choices.'
      });
    } else if (value >= 30 && value < 35) {
      setBmiCategory({ 
        text: 'Obese Class I', 
        color: 'bg-orange-500',
        description: 'Consult with a healthcare provider for personalized weight management advice.'
      });
    } else if (value >= 35 && value < 40) {
      setBmiCategory({ 
        text: 'Obese Class II', 
        color: 'bg-red-500',
        description: 'Seek professional medical advice for comprehensive weight management.'
      });
    } else {
      setBmiCategory({ 
        text: 'Obese Class III', 
        color: 'bg-red-700',
        description: 'Immediate medical consultation recommended for health assessment.'
      });
    }
  };

  const calculateIdealWeight = (heightInMeters: number) => {
    // Using Devine formula for ideal weight
    const minBMI = 18.5;
    const maxBMI = 24.9;

    // compute numeric weights (kg)
    const minWeightKg = minBMI * heightInMeters * heightInMeters;
    const maxWeightKg = maxBMI * heightInMeters * heightInMeters;

    // convert/round to one decimal and ensure numeric type for state
    const minWeight = unitSystem === 'metric'
      ? parseFloat(minWeightKg.toFixed(1))
      : parseFloat((minWeightKg * 2.20462).toFixed(1));

    const maxWeight = unitSystem === 'metric'
      ? parseFloat(maxWeightKg.toFixed(1))
      : parseFloat((maxWeightKg * 2.20462).toFixed(1));

    setIdealWeight({
      min: minWeight,
      max: maxWeight
    });
  };

  const resetCalculator = () => {
    setHeight('');
    setWeight('');
    setAge('');
    setGender('');
    setBmi(null);
    setBmiCategory({ text: '', color: '', description: '' });
    setIdealWeight({ min: 0, max: 0 });
  };

  const toggleUnitSystem = () => {
    setUnitSystem(unitSystem === 'metric' ? 'imperial' : 'metric');
    resetCalculator();
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('bmiHistory');
  };

  const getWeightToLose = () => {
    // Ensure numeric comparison with bmi and return a number instead of a string
    if (!bmi || Number(bmi) < 25) return 0;
    const currentWeight = parseFloat(weight) || 0;
    const targetBMI = 24.9;
    const heightInMeters = unitSystem === 'metric' ? (parseFloat(height) || 0) / 100 : (parseFloat(height) || 0) * 0.0254;
    const targetWeight = targetBMI * heightInMeters * heightInMeters;
    return parseFloat((currentWeight - targetWeight).toFixed(1));
  };

  const getWeightToGain = () => {
    // Ensure numeric comparison with bmi and return a number instead of a string
    if (!bmi || Number(bmi) >= 18.5) return 0;
    const currentWeight = parseFloat(weight) || 0;
    const targetBMI = 18.5;
    const heightInMeters = unitSystem === 'metric' ? (parseFloat(height) || 0) / 100 : (parseFloat(height) || 0) * 0.0254;
    const targetWeight = targetBMI * heightInMeters * heightInMeters;
    return parseFloat((targetWeight - currentWeight).toFixed(1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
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
                <div className="p-2 bg-indigo-100 rounded-xl">
                  <Scale className="h-8 w-8 text-indigo-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">BMI Calculator</h1>
                  <p className="text-gray-600 text-sm">Track and understand your body mass index</p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={toggleUnitSystem}
                className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg font-medium hover:bg-indigo-200 transition-colors text-sm"
              >
                {unitSystem === 'metric' ? 'Switch to Imperial' : 'Switch to Metric'}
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
            { id: 'calculator', label: 'Calculator', icon: Scale },
            { id: 'history', label: 'History', icon: TrendingUp },
            { id: 'info', label: 'Guide', icon: Info }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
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
                    <Activity className="h-6 w-6 text-indigo-600" />
                    Enter Your Details
                  </h2>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 mb-2 font-medium">
                          Age
                        </label>
                        <input
                          type="number"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          placeholder="Enter your age"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 mb-2 font-medium">
                          Gender
                        </label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        >
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">
                        {unitSystem === 'metric' ? 'Height (cm)' : 'Height (inches)'}
                      </label>
                      <input
                        type="number"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        placeholder={unitSystem === 'metric' ? 'Enter height in cm' : 'Enter height in inches'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2 font-medium">
                        {unitSystem === 'metric' ? 'Weight (kg)' : 'Weight (lbs)'}
                      </label>
                      <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder={unitSystem === 'metric' ? 'Enter weight in kg' : 'Enter weight in lbs'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    
                    <div className="flex space-x-4 pt-4">
                      <button
                        onClick={calculateBMI}
                        className="flex-1 bg-indigo-600 text-white py-4 px-6 rounded-xl hover:bg-indigo-700 transition-all font-medium shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                      >
                        <Scale className="h-5 w-5" />
                        Calculate BMI
                      </button>
                      <button
                        onClick={resetCalculator}
                        className="px-6 bg-gray-200 text-gray-800 py-4 rounded-xl hover:bg-gray-300 transition-all font-medium"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Results Section */}
                <div className="space-y-6">
                  <AnimatePresence>
                    {bmi && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-6"
                      >
                        {/* BMI Result */}
                        <motion.div 
                          className={`p-8 rounded-2xl text-white shadow-xl ${bmiCategory.color}`}
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                        >
                          <div className="text-center">
                            <h3 className="text-2xl font-bold mb-4">Your BMI Result</h3>
                            <div className="text-6xl font-bold my-4">{bmi}</div>
                            <div className="text-xl font-semibold">{bmiCategory.text}</div>
                            <p className="mt-3 text-white/90">{bmiCategory.description}</p>
                          </div>
                        </motion.div>

                        {/* Recommendations */}
                        <motion.div 
                          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Target className="h-5 w-5 text-indigo-600" />
                            Your Health Insights
                          </h3>
                          
                          <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-xl">
                              <span className="font-medium text-blue-800">Ideal Weight Range:</span>
                              <span className="font-bold text-blue-900">
                                {idealWeight.min} - {idealWeight.max} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                              </span>
                            </div>
                            
                            {getWeightToLose() > 0 && (
                              <div className="flex justify-between items-center p-4 bg-orange-50 rounded-xl">
                                <span className="font-medium text-orange-800">Weight to lose for healthy BMI:</span>
                                <span className="font-bold text-orange-900">
                                  {getWeightToLose()} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                                </span>
                              </div>
                            )}
                            
                            {getWeightToGain() > 0 && (
                              <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl">
                                <span className="font-medium text-green-800">Weight to gain for healthy BMI:</span>
                                <span className="font-bold text-green-900">
                                  {getWeightToGain()} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                                </span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* BMI Chart */}
                  {!bmi && (
                    <motion.div 
                      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <h3 className="text-xl font-bold text-gray-900 mb-4">BMI Categories</h3>
                      <div className="space-y-3">
                        {[
                          { range: '16 - 18.4', category: 'Underweight', color: 'bg-blue-400' },
                          { range: '18.5 - 24.9', category: 'Normal Weight', color: 'bg-green-500' },
                          { range: '25 - 29.9', category: 'Overweight', color: 'bg-yellow-500' },
                          { range: '30 - 34.9', category: 'Obese Class I', color: 'bg-orange-500' },
                          { range: '35 - 39.9', category: 'Obese Class II', color: 'bg-red-500' },
                          { range: '40+', category: 'Obese Class III', color: 'bg-red-700' }
                        ].map((item, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded-full ${item.color}`}></div>
                              <span className="font-medium">{item.category}</span>
                            </div>
                            <span className="text-gray-600 font-mono">{item.range}</span>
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
                    <TrendingUp className="h-6 w-6 text-indigo-600" />
                    BMI History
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
                    <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No history yet</h3>
                    <p className="text-gray-500">Your BMI calculations will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.map((entry, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold text-indigo-600">{entry.bmi}</div>
                          <div>
                            <div className="font-medium text-gray-900">{entry.category}</div>
                            <div className="text-sm text-gray-500">
                              {entry.height} {entry.unit === 'metric' ? 'cm' : 'in'} • {entry.weight} {entry.unit === 'metric' ? 'kg' : 'lbs'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">{entry.date}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Info Tab */}
            {activeTab === 'info' && (
              <motion.div
                key="info"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Info className="h-6 w-6 text-indigo-600" />
                  BMI Guide & Information
                </h2>

                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                      <h3 className="font-bold text-blue-900 mb-3 text-lg">What is BMI?</h3>
                      <p className="text-blue-800">
                        Body Mass Index (BMI) is a person's weight in kilograms divided by the square of height in meters. 
                        BMI is an inexpensive and easy screening method for weight category.
                      </p>
                    </div>

                    <div className="bg-green-50 p-6 rounded-xl border border-green-200">
                      <h3 className="font-bold text-green-900 mb-3 text-lg">Limitations</h3>
                      <p className="text-green-800">
                        BMI doesn't account for muscle mass, bone density, overall body composition, and racial and sex differences. 
                        It should be used as a screening tool, not a diagnostic of health.
                      </p>
                    </div>
                  </div>

                  <div className="bg-amber-50 p-6 rounded-xl border border-amber-200">
                    <h3 className="font-bold text-amber-900 mb-4 text-lg">Health Recommendations</h3>
                    <ul className="space-y-2 text-amber-800">
                      <li>• Maintain a balanced diet with plenty of fruits and vegetables</li>
                      <li>• Engage in regular physical activity (150 minutes per week)</li>
                      <li>• Get adequate sleep (7-9 hours per night)</li>
                      <li>• Stay hydrated and limit processed foods</li>
                      <li>• Consult healthcare providers for personalized advice</li>
                    </ul>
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

export default BMICalculator;