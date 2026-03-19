// src/components/LegalPages/TermsAndConditions.jsx
const TermsAndConditions = () => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">Terms and Conditions</h1>
      
      <div className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl mx-auto">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the Wellify website and services, you agree to be bound by these Terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. User Responsibilities</h2>
          <p>
            You are responsible for maintaining the confidentiality of your account and password and 
            for restricting access to your device.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">3. Service Limitations</h2>
          <p>
            Wellify is not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </section>

        {/* Add more sections as needed */}
      </div>
    </div>
  );
};

export default TermsAndConditions;