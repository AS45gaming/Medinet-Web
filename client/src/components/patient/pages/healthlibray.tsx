import React from 'react';
import { Layout } from "./Layout";

const HealthLibrary = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Health Library</h1>
        <p className="text-gray-600">Comprehensive health information and resources.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-3">Conditions</h2>
            <p className="text-gray-600">Information about common medical conditions.</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-3">Medications</h2>
            <p className="text-gray-600">Learn about medications and their uses.</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-3">Wellness</h2>
            <p className="text-gray-600">Tips for maintaining good health.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HealthLibrary;
