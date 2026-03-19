import React from 'react';

const SeniorHealthPage = () => {
  return (
    <div className="min-h-screen bg-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-800 mb-2">Senior Health</h1>
          <p className="text-purple-600">Supporting health and independence in later years</p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          {/* Chronic Conditions */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-purple-700 mb-3">Managing Chronic Conditions</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Diabetes management</li>
              <li>Arthritis pain relief</li>
              <li>Hypertension control</li>
              <li>COPD care strategies</li>
            </ul>
          </div>
          
          {/* Mobility */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-purple-700 mb-3">Mobility & Fall Prevention</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Balance exercises</li>
              <li>Home safety modifications</li>
              <li>Assistive devices</li>
              <li>Bone-strengthening activities</li>
            </ul>
          </div>
          
          {/* Cognitive Health */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-purple-700 mb-3">Cognitive Health</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Memory exercises</li>
              <li>Early dementia signs</li>
              <li>Brain-healthy nutrition</li>
              <li>Social engagement benefits</li>
            </ul>
          </div>
          
          {/* Medication */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-purple-700 mb-3">Medication Management</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Organizing multiple medications</li>
              <li>Understanding side effects</li>
              <li>Preventing interactions</li>
              <li>Medication reminder systems</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-purple-700 mb-3">Planning for the Future</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-medium text-purple-600">Healthcare Navigation</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700 mt-2">
                <li>Medicare options</li>
                <li>Long-term care planning</li>
                <li>Advance directives</li>
                <li>Finding geriatric specialists</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-purple-600">End-of-Life Planning</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700 mt-2">
                <li>Living wills</li>
                <li>Hospice care information</li>
                <li>Palliative care options</li>
                <li>Family communication</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeniorHealthPage;