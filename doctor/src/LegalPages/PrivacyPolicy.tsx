// src/components/LegalPages/PrivacyPolicy.jsx
const PrivacyPolicy = () => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">Privacy Policy</h1>
      
      <div className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl mx-auto">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
          <p className="mb-4">
            We collect information you provide directly to us, such as when you create an account, 
            complete a health assessment, or contact us for support.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Personal identification information (name, email, etc.)</li>
            <li>Health and wellness data you choose to provide</li>
            <li>Usage data and preferences</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
          <p>
            We use the information we collect to provide, maintain, and improve our services, 
            to develop new features, and to protect Wellify and our users.
          </p>
        </section>

        {/* Add more sections as needed */}
      </div>
    </div>
  );
};

export default PrivacyPolicy;