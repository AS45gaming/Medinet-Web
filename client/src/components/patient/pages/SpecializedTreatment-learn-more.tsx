import { Brain, Bone, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const SpecializedTreatmentPage = () => {
  const [expandedSpecialty, setExpandedSpecialty] = useState<string | null>(null);

  const specialties = [
    {
      id: 'neurology',
      icon: <Brain className="mr-2" />,
      title: "Neurology",
      description: "Treatment for brain and nervous system disorders",
      details: "Including migraines, epilepsy, and Parkinson's disease"
    },
    {
      id: 'orthopedics',
      icon: <Bone className="mr-2" />,
      title: "Orthopedics",
      description: "Care for musculoskeletal issues",
      details: "Joint replacements, sports injuries, and arthritis treatment"
    }
  ];

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-purple-600 to-purple-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">Specialized Treatment</h1>
          <p className="text-lg">Expert care for specific medical conditions</p>
        </div>
      </section>

      <section className="py-12 container mx-auto px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {specialties.map((specialty) => (
            <div 
              key={specialty.id}
              className="bg-purple-50 rounded-lg overflow-hidden cursor-pointer"
              onClick={() => setExpandedSpecialty(expandedSpecialty === specialty.id ? null : specialty.id)}
            >
              <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold flex items-center">
                  {specialty.icon} {specialty.title}
                </h2>
                <ChevronDown className={`transition-transform ${expandedSpecialty === specialty.id ? 'rotate-180' : ''}`} />
              </div>
              {expandedSpecialty === specialty.id && (
                <div className="px-6 pb-6 pt-0">
                  <p>{specialty.description}</p>
                  <p className="mt-2">{specialty.details}</p>
                </div>
              )}
            </div>
          ))}

          <div className="text-center mt-8">
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg">
              Find a Specialist
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SpecializedTreatmentPage;