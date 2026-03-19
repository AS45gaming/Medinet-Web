import React from 'react';

const ChildrenHealthPage = () => {
  return (
    <div className="min-h-screen bg-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-800 mb-2">Children's Health</h1>
          <p className="text-blue-600">Essential information for parents and caregivers</p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          {/* Growth and Development */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-700 mb-3">Growth & Development Milestones</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>0-3 months: Smiling, lifting head</li>
              <li>4-6 months: Rolling over, babbling</li>
              <li>7-12 months: Crawling, first words</li>
              <li>1-2 years: Walking, simple sentences</li>
            </ul>
          </div>
          
          {/* Vaccinations */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-700 mb-3">Vaccination Schedule</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Birth: Hepatitis B</li>
              <li>2 months: DTaP, Hib, PCV, Polio, Rotavirus</li>
              <li>12 months: MMR, Varicella</li>
              <li>4-6 years: Booster shots</li>
            </ul>
          </div>
          
          {/* Nutrition */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-700 mb-3">Nutrition Guidelines</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>0-6 months: Exclusive breastfeeding</li>
              <li>6-12 months: Introduce solids gradually</li>
              <li>1-3 years: Balanced diet with whole foods</li>
              <li>4+ years: Encourage variety, limit processed foods</li>
            </ul>
          </div>
          
          {/* Safety Tips */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-700 mb-3">Safety Tips</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Baby-proof your home (outlet covers, gates)</li>
              <li>Always use car seats properly</li>
              <li>Supervise around water</li>
              <li>Keep small objects out of reach</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-blue-700 mb-3">When to Seek Medical Attention</h2>
          <p className="text-gray-700 mb-4">Contact your pediatrician if your child:</p>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>Has a fever over 100.4°F (under 3 months) or 104°F (any age)</li>
            <li>Shows signs of dehydration</li>
            <li>Has difficulty breathing</li>
            <li>Is unusually lethargic or irritable</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChildrenHealthPage;