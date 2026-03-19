import { HeartPulse, Pill, ChevronDown, Stethoscope, Activity, ClipboardList, Info, Plus, Minus, Phone, Calendar, Users } from 'lucide-react';
import { useState } from 'react';

const ChronicDiseasePage = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [faqExpanded, setFaqExpanded] = useState<number | null>(null);

  const conditions = [
    {
      name: "Diabetes",
      icon: <HeartPulse className="mr-3" />,
      description: "Comprehensive care for all types of diabetes",
      details: {
        types: ["Type 1", "Type 2", "Gestational", "Prediabetes"],
        services: [
          "HbA1c monitoring",
          "Insulin management",
          "Nutrition counseling",
          "Foot care exams",
          "Continuous glucose monitoring"
        ],
        tips: [
          "Check blood sugar regularly",
          "Maintain a balanced diet",
          "Stay physically active",
          "Monitor for complications"
        ]
      }
    },
    {
      name: "Hypertension",
      icon: <Pill className="mr-3" />,
      description: "Personalized blood pressure management",
      details: {
        stages: ["Elevated", "Stage 1", "Stage 2", "Hypertensive Crisis"],
        services: [
          "24-hour BP monitoring",
          "Medication management",
          "Lifestyle modification",
          "Kidney function tests",
          "Cardiac risk assessment"
        ],
        tips: [
          "Limit sodium intake",
          "Maintain healthy weight",
          "Regular aerobic exercise",
          "Stress management techniques"
        ]
      }
    },
    {
      name: "Cardiovascular Disease",
      icon: <Activity className="mr-3" />,
      description: "Prevention and management of heart conditions",
      details: {
        types: ["CAD", "Heart Failure", "Arrhythmias", "Valvular Disease"],
        services: [
          "Lipid management",
          "EKG monitoring",
          "Cardiac rehab",
          "Anticoagulation therapy",
          "Risk factor modification"
        ],
        tips: [
          "Quit smoking",
          "Monitor cholesterol",
          "Know warning signs",
          "Take medications as prescribed"
        ]
      }
    }
  ];

  const faqs = [
    {
      question: "How often should I have check-ups for my chronic condition?",
      answer: "Most chronic conditions require quarterly visits, but your care team will determine the optimal frequency based on your specific needs and condition stability."
    },
    {
      question: "Can chronic diseases be cured?",
      answer: "While most chronic diseases can't be cured, they can be effectively managed with proper treatment, lifestyle changes, and regular monitoring to prevent complications."
    },
    {
      question: "What lifestyle changes help manage chronic diseases?",
      answer: "Key changes include healthy eating, regular physical activity, stress reduction, adequate sleep, and avoiding tobacco/alcohol. Our team will create a personalized plan for you."
    },
    {
      question: "How do I handle medication side effects?",
      answer: "Never stop medications without consulting your provider. Report any side effects immediately so we can adjust your treatment plan while maintaining disease control."
    }
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Chronic Disease Management</h1>
          <p className="text-xl mb-6">Comprehensive, personalized care for long-term health conditions</p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="bg-green-500/30 p-4 rounded-lg flex items-center">
              <Stethoscope className="mr-2" /> Specialized Care Plans
            </div>
            <div className="bg-green-500/30 p-4 rounded-lg flex items-center">
              <Users className="mr-2" /> Multidisciplinary Team
            </div>
            <div className="bg-green-500/30 p-4 rounded-lg flex items-center">
              <ClipboardList className="mr-2" /> Ongoing Monitoring
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 container mx-auto px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Introduction */}
          <div className="bg-green-50 p-6 rounded-lg border-l-4 border-green-500">
            <h2 className="text-2xl font-semibold mb-4">Personalized Chronic Disease Care</h2>
            <p className="mb-4">
              Our chronic disease management program focuses on preventing complications, improving quality of life, 
              and helping you take control of your health through evidence-based treatments and ongoing support.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              {[
                "Individualized treatment plans",
                "Regular health monitoring",
                "Medication management",
                "Lifestyle coaching",
                "Preventive care",
                "Coordination with specialists"
              ].map((item, index) => (
                <div key={index} className="flex items-start">
                  <span className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Conditions Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-center mb-6">Conditions We Manage</h2>
            
            {conditions.map((condition, index) => (
              <div 
                key={index}
                className="bg-green-50 rounded-lg overflow-hidden cursor-pointer border-l-4 border-green-500"
                onClick={() => setExpandedSection(expandedSection === condition.name ? null : condition.name)}
              >
                <div className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold flex items-center">
                      {condition.icon} {condition.name}
                    </h3>
                    <p className="text-sm mt-1">{condition.description}</p>
                  </div>
                  <ChevronDown className={`transition-transform ${expandedSection === condition.name ? 'rotate-180' : ''}`} />
                </div>
                
                {expandedSection === condition.name && (
                  <div className="px-6 pb-6 pt-0 grid md:grid-cols-2 gap-6">
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h4 className="font-medium mb-2 text-green-700">
                        {condition.details.types ? "Types" : "Stages"}
                      </h4>
                      <ul className="space-y-1">
                        {(condition.details.types || condition.details.stages).map((item, i) => (
                          <li key={i}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h4 className="font-medium mb-2 text-green-700">Our Services</h4>
                      <ul className="space-y-1">
                        {condition.details.services.map((service, i) => (
                          <li key={i}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg shadow md:col-span-2">
                      <h4 className="font-medium mb-2 text-green-700">Self-Management Tips</h4>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {condition.details.tips.map((tip, i) => (
                          <div key={i} className="flex items-start">
                            <span className="bg-green-100 text-green-800 rounded-full p-1 mr-3">
                              <Plus size={16} />
                            </span>
                            <p>{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Care Approach */}
          <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-500 mt-8">
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
              <Info className="mr-3" /> Our Care Approach
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: "Team-Based Care",
                  description: "Physicians, nurses, dietitians, and educators working together",
                  icon: <Users className="text-blue-600" size={24} />
                },
                {
                  title: "Patient Education",
                  description: "Resources and training to understand your condition",
                  icon: <ClipboardList className="text-blue-600" size={24} />
                },
                {
                  title: "Preventive Focus",
                  description: "Early intervention to avoid complications",
                  icon: <HeartPulse className="text-blue-600" size={24} />
                }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="bg-blue-100 w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3">
                    {item.icon}
                  </div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-10">
            <h2 className="text-2xl font-semibold mb-6 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div 
                  key={index} 
                  className="border rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => setFaqExpanded(faqExpanded === index ? null : index)}
                >
                  <div className="p-4 flex justify-between items-center bg-gray-50">
                    <h3 className="font-medium">{faq.question}</h3>
                    <ChevronDown className={`transition-transform ${faqExpanded === index ? 'rotate-180' : ''}`} />
                  </div>
                  {faqExpanded === index && (
                    <div className="p-4 bg-white">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-green-50 p-6 rounded-lg text-center mt-10">
            <h2 className="text-2xl font-semibold mb-4">Start Managing Your Health Today</h2>
            <p className="mb-6">Our chronic disease specialists are ready to help you achieve better health outcomes</p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center">
                <Phone className="mr-2" /> Call Now
              </button>
              <button className="bg-white hover:bg-gray-100 text-green-700 border border-green-600 px-6 py-3 rounded-lg flex items-center">
                <Calendar className="mr-2" /> Book Online
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ChronicDiseasePage;