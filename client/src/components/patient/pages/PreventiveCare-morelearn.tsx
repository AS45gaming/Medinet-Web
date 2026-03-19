import { CalendarCheck, Stethoscope, ShieldCheck, Activity, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const PreventiveCarePage = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">Preventive Care</h1>
          <p className="text-lg">Regular check-ups and screenings to maintain your health</p>
        </div>
      </section>

      <section className="py-12 container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-6">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">Annual Check-ups</h2>
              <p>Comprehensive physical exams to assess your overall health status.</p>
            </div>

            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-3">Health Screenings</h2>
              <p>Tests for blood pressure, cholesterol, diabetes, and cancer markers.</p>
            </div>

            <div 
              className="bg-blue-50 rounded-lg overflow-hidden cursor-pointer"
              onClick={() => toggleSection('vaccinations')}
            >
              <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Vaccinations</h2>
                <ChevronDown className={`transition-transform ${expandedSection === 'vaccinations' ? 'rotate-180' : ''}`} />
              </div>
              {expandedSection === 'vaccinations' && (
                <div className="px-6 pb-6 pt-0">
                  <ul className="space-y-2">
                    <li>• Flu shots</li>
                    <li>• COVID-19 boosters</li>
                    <li>• Pneumonia vaccines</li>
                    <li>• Travel immunizations</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="text-center mt-8">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg">
                Schedule Your Check-up
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PreventiveCarePage;