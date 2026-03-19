import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus, FiTrash2, FiEdit2, FiInfo, FiClock, FiHeart, FiDroplet } from 'react-icons/fi';
import { BsEgg, BsWater, BsArrowRight } from 'react-icons/bs';
import { GiFruitBowl, GiMeal, GiFallingLeaf } from 'react-icons/gi';
import { Layout } from '../pages/Layout';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

const DietPlanner = () => {
  const [activeDay, setActiveDay] = useState('Monday');
  const [meals, setMeals] = useState({
    Monday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Tuesday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Wednesday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Thursday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Friday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Saturday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
    Sunday: { breakfast: [], lunch: [], dinner: [], snacks: [] },
  });
  const [nutritionSummary, setNutritionSummary] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });
  const [waterIntake, setWaterIntake] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMealModal, setShowMealModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sample food database
  const foodDatabase = [
    { id: 1, name: 'Grilled Chicken', calories: 165, protein: 31, carbs: 0, fat: 3.6, serving: '100g', category: 'protein' },
    { id: 2, name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fat: 0.9, serving: '100g', category: 'carbs' },
    { id: 3, name: 'Avocado', calories: 160, protein: 2, carbs: 9, fat: 15, serving: '100g', category: 'fats' },
    { id: 4, name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, serving: '100g', category: 'protein' },
    { id: 5, name: 'Oatmeal', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, serving: '100g', category: 'carbs' },
    { id: 6, name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, serving: '100g', category: 'protein' },
    { id: 7, name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, serving: '100g', category: 'vegetables' },
    { id: 8, name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, serving: '100g', category: 'fruits' },
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  const cardVariants: Variants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    },
    hover: {
      scale: 1.05,
      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    },
    tap: {
      scale: 0.95
    }
  };

  const waterGlassVariants = {
    empty: { scale: 1, backgroundColor: "#dbeafe" },
    filled: { 
      scale: [1, 1.1, 1],
      backgroundColor: "#60a5fa",
      transition: {
        backgroundColor: { duration: 0.3 },
        scale: { duration: 0.5 }
      }
    }
  };

  const dayButtonVariants: Variants = {
    inactive: { 
      scale: 1,
      color: "#6b7280",
      borderBottom: "2px solid transparent"
    },
    active: { 
      scale: 1.05,
      color: "#0d9488",
      borderBottom: "2px solid #0d9488",
      transition: {
        type: "spring",
        stiffness: 300
      }
    },
    hover: {
      scale: 1.1,
      color: "#0d9488",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  const addMeal = (day, mealType, food) => {
    const updatedMeals = { ...meals };
    updatedMeals[day][mealType].push(food);
    setMeals(updatedMeals);
    calculateNutrition();
  };

  const removeMeal = (day, mealType, index) => {
    const updatedMeals = { ...meals };
    updatedMeals[day][mealType].splice(index, 1);
    setMeals(updatedMeals);
    calculateNutrition();
  };

  const calculateNutrition = () => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    Object.values(meals).forEach(day => {
      Object.values(day).forEach(meal => {
        meal.forEach(food => {
          totalCalories += food.calories;
          totalProtein += food.protein;
          totalCarbs += food.carbs;
          totalFat += food.fat;
        });
      });
    });

    setNutritionSummary({
      calories: totalCalories,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat
    });
  };

  const filteredFoods = foodDatabase.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="text-center"
          >
            <motion.div
              animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1]
              }}
              transition={{ 
                rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                scale: { duration: 1, repeat: Infinity }
              }}
              className="w-16 h-16 bg-gradient-to-r from-green-400 to-teal-500 rounded-full mx-auto mb-4 flex items-center justify-center"
            >
              <GiFallingLeaf className="text-white text-2xl" />
            </motion.div>
            <h2 className="text-xl font-semibold text-gray-700">Preparing Your Diet Plan</h2>
            <p className="text-gray-500 mt-2">Loading healthy options...</p>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
        {/* Spacer between navbar and header */}
        <div className="h-12" />
        
        {/* Header */}
        <motion.header 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="bg-gradient-to-r from-green-400 to-teal-500 text-white py-8 shadow-lg relative overflow-hidden"
        >
          <div className="absolute inset-0 overflow-hidden">
            <motion.div 
              animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 10, repeat: Infinity }
              }}
              className="absolute -top-20 -right-20 w-40 h-40 bg-white bg-opacity-10 rounded-full"
            />
            <motion.div 
              animate={{ 
                rotate: -360,
                scale: [1.2, 1, 1.2]
              }}
              transition={{ 
                rotate: { duration: 25, repeat: Infinity, ease: "linear" },
                scale: { duration: 8, repeat: Infinity }
              }}
              className="absolute -bottom-16 -left-16 w-32 h-32 bg-white bg-opacity-10 rounded-full"
            />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.h1 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
              className="text-4xl font-bold mb-2"
            >
              Your Diet Planner
            </motion.h1>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg opacity-90 max-w-2xl"
            >
              Plan your meals for optimal health and nutrition with our beautiful, interactive planner
            </motion.p>
          </div>
        </motion.header>

        <main className="container mx-auto px-4 py-8">
          {/* Nutrition Summary Cards */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            {[
              { key: 'calories', label: 'Calories', value: nutritionSummary.calories, unit: 'kcal', icon: FiHeart, color: 'red' },
              { key: 'protein', label: 'Protein', value: nutritionSummary.protein, unit: 'g', icon: BsEgg, color: 'blue' },
              { key: 'carbs', label: 'Carbs', value: nutritionSummary.carbs, unit: 'g', icon: GiFruitBowl, color: 'yellow' },
              { key: 'fat', label: 'Fat', value: nutritionSummary.fat, unit: 'g', icon: GiMeal, color: 'purple' },
            ].map((item, index) => (
              <motion.div
                key={item.key}
                variants={cardVariants}
                whileHover="hover"
                whileTap="tap"
                className="bg-white rounded-2xl shadow-lg p-6 flex items-center border border-white hover:border-green-100 transition-colors"
              >
                <motion.div 
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  className={`bg-${item.color}-100 p-4 rounded-2xl mr-4`}
                >
                  <item.icon className={`text-${item.color}-500 text-2xl`} />
                </motion.div>
                <div>
                  <p className="text-gray-500 text-sm">{item.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{item.value} {item.unit}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Meal Planning */}
            <div className="lg:w-2/3">
              {/* Day Selector */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex overflow-x-auto mb-8 bg-white rounded-2xl shadow-lg p-2"
              >
                {daysOfWeek.map(day => (
                  <motion.button
                    key={day}
                    variants={dayButtonVariants}
                    initial="inactive"
                    animate={activeDay === day ? "active" : "inactive"}
                    whileHover="hover"
                    className={`px-6 py-3 font-medium whitespace-nowrap rounded-xl mx-1 ${activeDay === day ? 'text-teal-600' : 'text-gray-500'}`}
                    onClick={() => setActiveDay(day)}
                  >
                    {day}
                  </motion.button>
                ))}
              </motion.div>

              {/* Meal Sections */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDay}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {['breakfast', 'lunch', 'dinner', 'snacks'].map(mealType => (
                    <motion.div 
                      key={mealType} 
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      whileHover="hover"
                      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-white hover:border-green-100 transition-colors"
                    >
                      <div className="bg-gradient-to-r from-green-50 to-teal-50 px-6 py-4 border-b flex justify-between items-center">
                        <h3 className="font-semibold text-lg capitalize text-gray-800">{mealType}</h3>
                        <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="text-teal-600 hover:text-teal-800 flex items-center bg-white px-4 py-2 rounded-xl shadow-sm"
                          onClick={() => {
                            setSelectedMeal({ day: activeDay, mealType });
                            setShowMealModal(true);
                          }}
                        >
                          <FiPlus className="mr-2" /> Add Food
                        </motion.button>
                      </div>
                      <div className="p-6">
                        {meals[activeDay][mealType].length === 0 ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-8 text-gray-400"
                          >
                            <GiMeal className="text-4xl mx-auto mb-2 opacity-50" />
                            <p className="italic">No foods added yet. Start by adding some healthy options!</p>
                          </motion.div>
                        ) : (
                          <motion.ul className="divide-y divide-gray-100">
                            <AnimatePresence>
                              {meals[activeDay][mealType].map((food, index) => (
                                <motion.li 
                                  key={index}
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="py-4 flex justify-between items-center group hover:bg-green-50 px-2 rounded-lg"
                                >
                                  <div className="flex items-center">
                                    <motion.div 
                                      whileHover={{ rotate: 15 }}
                                      className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-4"
                                    >
                                      <GiMeal className="text-green-500" />
                                    </motion.div>
                                    <div>
                                      <p className="font-medium text-gray-800">{food.name}</p>
                                      <p className="text-sm text-gray-500">{food.serving}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="text-right mr-4">
                                      <p className="font-medium text-gray-800">{food.calories} kcal</p>
                                      <div className="flex gap-2 text-xs text-gray-500">
                                        <span>P: {food.protein}g</span>
                                        <span>C: {food.carbs}g</span>
                                        <span>F: {food.fat}g</span>
                                      </div>
                                    </div>
                                    <motion.button 
                                      whileHover={{ scale: 1.1, color: "#ef4444" }}
                                      whileTap={{ scale: 0.9 }}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500 p-2"
                                      onClick={() => removeMeal(activeDay, mealType, index)}
                                    >
                                      <FiTrash2 />
                                    </motion.button>
                                  </div>
                                </motion.li>
                              ))}
                            </AnimatePresence>
                          </motion.ul>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Column - Water Tracker and Food Search */}
            <div className="lg:w-1/3 space-y-8">
              {/* Water Tracker */}
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                className="bg-white rounded-2xl shadow-lg overflow-hidden border border-white hover:border-blue-100 transition-colors"
              >
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4 border-b">
                  <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                    <FiDroplet className="text-blue-400 mr-2" /> Water Intake
                  </h3>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-center mb-6">
                    <motion.div
                      animate={{ 
                        y: [0, -5, 0],
                      }}
                      transition={{ 
                        y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      }}
                    >
                      <BsWater className="text-blue-400 text-5xl mr-4" />
                    </motion.div>
                    <div className="text-center">
                      <p className="text-4xl font-bold text-gray-800">{waterIntake}</p>
                      <p className="text-gray-500">glasses today</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-3">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(glass => (
                      <motion.button
                        key={glass}
                        variants={waterGlassVariants}
                        initial="empty"
                        animate={waterIntake >= glass ? "filled" : "empty"}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="h-12 rounded-xl border-2 border-blue-200 flex items-center justify-center text-white font-bold"
                        onClick={() => setWaterIntake(glass)}
                      >
                        {waterIntake >= glass ? '💧' : '+'}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Quick Add Foods */}
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                className="bg-white rounded-2xl shadow-lg overflow-hidden border border-white hover:border-green-100 transition-colors"
              >
                <div className="bg-gradient-to-r from-green-50 to-teal-50 px-6 py-4 border-b">
                  <h3 className="font-semibold text-lg text-gray-800">Quick Add Foods</h3>
                </div>
                <div className="p-6">
                  <div className="relative mb-4">
                    <motion.input
                      whileFocus={{ scale: 1.02 }}
                      type="text"
                      placeholder="Search foods..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {filteredFoods.map(food => (
                      <motion.div 
                        key={food.id} 
                        whileHover={{ x: 5, backgroundColor: "rgba(240, 253, 244, 0.5)" }}
                        className="flex justify-between items-center p-3 rounded-xl hover:bg-green-50 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedMeal({ day: activeDay, mealType: 'lunch' });
                          addMeal(activeDay, 'lunch', food);
                        }}
                      >
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full mr-3 ${
                            food.category === 'protein' ? 'bg-blue-100' : 
                            food.category === 'carbs' ? 'bg-yellow-100' : 
                            food.category === 'fats' ? 'bg-purple-100' : 
                            'bg-green-100'
                          }`}></div>
                          <div>
                            <p className="font-medium text-gray-800">{food.name}</p>
                            <p className="text-sm text-gray-500">{food.serving}</p>
                          </div>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                          className="text-teal-600 hover:text-teal-800 bg-teal-50 p-2 rounded-lg"
                        >
                          <FiPlus />
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Meal Suggestions */}
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                className="bg-white rounded-2xl shadow-lg overflow-hidden border border-white hover:border-green-100 transition-colors"
              >
                <div className="bg-gradient-to-r from-green-50 to-teal-50 px-6 py-4 border-b">
                  <h3 className="font-semibold text-lg text-gray-800">Healthy Suggestions</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-5">
                    {[
                      { name: "Mediterranean Salad", calories: 320, protein: 12, carbs: 24, fat: 18, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&h=100&q=80" },
                      { name: "Berry Smoothie Bowl", calories: 280, protein: 8, carbs: 45, fat: 7, image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&h=100&q=80" },
                    ].map((meal, index) => (
                      <motion.div 
                        key={index}
                        whileHover={{ y: -5 }}
                        className="flex items-start bg-gray-50 p-4 rounded-xl"
                      >
                        <motion.img 
                          whileHover={{ rotate: 5, scale: 1.05 }}
                          src={meal.image} 
                          alt={meal.name} 
                          className="w-16 h-16 rounded-xl object-cover mr-4 shadow-sm"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800">{meal.name}</h4>
                          <p className="text-sm text-gray-500 mb-2">{meal.calories} kcal | P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fat}g</p>
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="text-teal-600 text-sm flex items-center font-medium"
                          >
                            <FiPlus className="mr-1" /> Add to plan
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </main>

        {/* Add Meal Modal */}
        <AnimatePresence>
          {showMealModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              >
                <div className="bg-gradient-to-r from-green-50 to-teal-50 px-6 py-4 border-b flex justify-between items-center">
                  <h3 className="font-semibold text-lg text-gray-800">Add Food to {selectedMeal?.mealType}</h3>
                  <motion.button 
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowMealModal(false)} 
                    className="text-gray-400 hover:text-gray-600 text-xl"
                  >
                    ✕
                  </motion.button>
                </div>
                <div className="p-6">
                  <div className="relative mb-4">
                    <motion.input
                      whileFocus={{ scale: 1.02 }}
                      type="text"
                      placeholder="Search foods..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto mb-4 pr-2">
                    {filteredFoods.map(food => (
                      <motion.div 
                        key={food.id}
                        whileHover={{ x: 5, backgroundColor: "rgba(240, 253, 244, 0.5)" }}
                        className="flex justify-between items-center p-3 rounded-xl hover:bg-green-50 cursor-pointer"
                        onClick={() => {
                          addMeal(selectedMeal.day, selectedMeal.mealType, food);
                          setShowMealModal(false);
                        }}
                      >
                        <div>
                          <p className="font-medium text-gray-800">{food.name}</p>
                          <p className="text-sm text-gray-500">{food.serving} • {food.calories} kcal</p>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                          className="text-teal-600 hover:text-teal-800 bg-teal-50 p-2 rounded-lg"
                        >
                          <FiPlus />
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowMealModal(false)}
                      className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium"
                    >
                      Cancel
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default DietPlanner;