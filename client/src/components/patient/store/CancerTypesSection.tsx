import React, { useState } from 'react';
import { FaHospital, FaHandsHelping, FaUsers } from 'react-icons/fa';

const CancerTypesSection = () => {
  const [expandedCancerType, setExpandedCancerType] = useState<string | null>(null);

  const cancerTypes = [
    {
      name: "Breast Cancer",
      description: "Cancer that forms in the cells of the breasts",
      supportPrograms: [
        "Free mammogram screenings",
        "Post-mastectomy care kits",
        "Emotional support groups"
      ],
      ngos: [
        "Breast Cancer Foundation",
        "Pink Ribbon Alliance",
        "Cancer Care Network"
      ]
    },
    {
      name: "Blood Cancer",
      description: "Cancers of the blood, bone marrow, or lymphatic system",
      supportPrograms: [
        "Stem cell donor registry",
        "Chemotherapy assistance",
        "Blood transfusion support"
      ],
      ngos: [
        "Leukemia & Lymphoma Society",
        "Blood Cancer Foundation",
        "Hematology Support Network"
      ]
    },
    // Add other cancer types similarly
    {
      name: "Lung Cancer",
      description: "Cancer that begins in the lungs",
      supportPrograms: [
        "Smoking cessation programs",
        "Radiation therapy support",
        "Palliative care services"
      ],
      ngos: [
        "Lung Cancer Alliance",
        "Breathe Hope Foundation",
        "Thoracic Oncology Network"
      ]
    }
  ];

  const toggleCancerType = (name: string) => {
    setExpandedCancerType(expandedCancerType === name ? null : name);
  };

  return (
    <div className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Major Types of Cancer & Support Systems
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cancerTypes.map((cancer) => (
            <div 
              key={cancer.name}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <button
                onClick={() => toggleCancerType(cancer.name)}
                className="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none"
              >
                <h3 className="text-xl font-semibold text-blue-600">{cancer.name}</h3>
                <span className="text-gray-500">
                  {expandedCancerType === cancer.name ? '−' : '+'}
                </span>
              </button>
              
              <div className="px-6 pb-2">
                <p className="text-gray-600 mb-4">{cancer.description}</p>
              </div>

              {expandedCancerType === cancer.name && (
                <div className="px-6 pb-6 space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center mb-2">
                      <FaHospital className="text-blue-500 mr-2" />
                      <h4 className="font-medium text-blue-700">Support Programs</h4>
                    </div>
                    <ul className="space-y-2 pl-6">
                      {cancer.supportPrograms.map((program, index) => (
                        <li key={index} className="text-gray-700 list-disc">
                          {program}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center mb-2">
                      <FaHandsHelping className="text-green-500 mr-2" />
                      <h4 className="font-medium text-green-700">NGOs</h4>
                    </div>
                    <ul className="space-y-2 pl-6">
                      {cancer.ngos.map((ngo, index) => (
                        <li key={index} className="text-gray-700 list-disc">
                          {ngo}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center">
                    <FaUsers className="mr-2" />
                    Connect with Support
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CancerTypesSection;