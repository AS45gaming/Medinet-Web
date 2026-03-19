import { FaHeartbeat, FaUserMd, FaMobileAlt, FaShieldAlt, FaChartLine, FaChevronRight } from 'react-icons/fa';
import { GiHealthNormal } from 'react-icons/gi';
import { MdHealthAndSafety, MdEmergency, MdOutlinePrecisionManufacturing } from 'react-icons/md';
import { motion } from 'framer-motion';
import Head from 'next/head';

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } }
};

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
};

const AboutPage = () => {
  return (
    <div className="bg-white">
      <Head>
        <title>About Medinet+ | Revolutionizing Digital Healthcare</title>
        <meta name="description" content="Discover how Medinet+ is transforming healthcare with AI-powered diagnostics, virtual care, and seamless health data integration." />
      </Head>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 to-indigo-800 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:70px_70px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="relative z-10 text-center">
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              className="inline-flex items-center px-4 py-2 rounded-full bg-blue-700/30 backdrop-blur-sm border border-blue-500/30 mb-6"
            >
              <span className="text-blue-200 text-sm font-medium">Medinet+ Healthcare Platform</span>
            </motion.div>
            
            <motion.h1 
              initial="hidden"
              animate="visible"
              variants={slideUp}
              className="text-5xl md:text-6xl font-bold text-white leading-tight"
            >
              <span className="block">The Future of</span>
              <span className="block bg-gradient-to-r from-blue-300 to-teal-400 bg-clip-text text-transparent">Healthcare is Here</span>
            </motion.h1>
            
            <motion.p 
              initial="hidden"
              animate="visible"
              variants={slideUp}
              transition={{ delay: 0.1 }}
              className="mt-6 text-xl text-blue-100 max-w-3xl mx-auto"
            >
              Medinet+ combines cutting-edge AI with human expertise to deliver personalized, accessible healthcare for everyone.
            </motion.p>
            
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={slideUp}
              transition={{ delay: 0.2 }}
              className="mt-10 flex justify-center gap-4"
            >
              <a
                href="#"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-all duration-300 hover:scale-105"
              >
                Get Started
              </a>
              <a
                href="#"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-transparent hover:bg-white/10 transition-all duration-300 border-white/30"
              >
                <span>Learn More</span>
                <FaChevronRight className="ml-2 -mr-1 h-4 w-4" />
              </a>
            </motion.div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="inline-block px-3 py-1 text-sm font-medium text-blue-700 bg-blue-100 rounded-full mb-4"
            >
              Our Purpose
            </motion.div>
            <motion.h2 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={slideUp}
              className="text-4xl font-bold text-gray-900"
            >
              Healthcare Without Boundaries
            </motion.h2>
            <motion.p 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={slideUp}
              transition={{ delay: 0.1 }}
              className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto"
            >
              We're building a world where quality healthcare is accessible to all, powered by technology that connects patients and providers seamlessly.
            </motion.p>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ delay: 0.2 }}
            className="mt-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 md:p-12 shadow-inner"
          >
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
              <div className="space-y-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-600 rounded-lg p-3">
                    <MdOutlinePrecisionManufacturing className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-2xl font-semibold text-gray-900">Our Vision</h3>
                </div>
                <p className="text-lg text-gray-700">
                  To create an intelligent healthcare ecosystem that anticipates needs, prevents illness before it occurs, and delivers precision medicine tailored to each individual's unique biology.
                </p>
              </div>
              <div className="space-y-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-indigo-600 rounded-lg p-3">
                    <FaShieldAlt className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-2xl font-semibold text-gray-900">Core Values</h3>
                </div>
                <ul className="space-y-4 text-lg text-gray-700">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3">•</span>
                    <span>Patient empowerment through data transparency</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3">•</span>
                    <span>Clinical excellence augmented by AI</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3">•</span>
                    <span>Ethical use of technology in healthcare</span>
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="inline-block px-3 py-1 text-sm font-medium text-blue-700 bg-blue-100 rounded-full mb-4"
            >
              Integrated Platform
            </motion.div>
            <motion.h2 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={slideUp}
              className="text-4xl font-bold text-gray-900"
            >
              Comprehensive Care Ecosystem
            </motion.h2>
            <motion.p 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={slideUp}
              transition={{ delay: 0.1 }}
              className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto"
            >
              Everything you need for complete health management in one seamless platform.
            </motion.p>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {/* Feature 1 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-3">
                    <FaHeartbeat className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">AI Diagnostics</h3>
                </div>
                <p className="text-gray-600">
                  Our neural networks analyze symptoms with 96% accuracy, reducing diagnostic errors and accelerating treatment plans.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg p-3">
                    <FaUserMd className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">Virtual Specialist Network</h3>
                </div>
                <p className="text-gray-600">
                  Instant access to board-certified physicians across 40+ specialties with average wait times under 3 minutes.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg p-3">
                    <FaMobileAlt className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">Unified Health Profile</h3>
                </div>
                <p className="text-gray-600">
                  Secure aggregation of medical records, test results, and wearable data with blockchain verification.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg p-3">
                    <GiHealthNormal className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">Preventive Analytics</h3>
                </div>
                <p className="text-gray-600">
                  Predictive algorithms identify health risks years in advance with personalized prevention plans.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Feature 5 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg p-3">
                    <MdEmergency className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">Emergency Response</h3>
                </div>
                <p className="text-gray-600">
                  Smart emergency detection automatically alerts first responders with critical medical data.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Feature 6 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-lg p-3">
                    <FaChartLine className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-gray-900">Health Intelligence</h3>
                </div>
                <p className="text-gray-600">
                  Interactive dashboards with longitudinal health tracking and actionable insights.
                </p>
                <div className="mt-6 flex items-center text-blue-600 hover:text-blue-800">
                  <span className="text-sm font-medium">Learn more</span>
                  <FaChevronRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-1/2">
              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="inline-block px-3 py-1 text-sm font-medium text-blue-700 bg-blue-100 rounded-full mb-4"
              >
                Our Technology
              </motion.div>
              <motion.h2 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={slideUp}
                className="text-4xl font-bold text-gray-900"
              >
                Built on Cutting-Edge Innovation
              </motion.h2>
              <motion.p 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={slideUp}
                transition={{ delay: 0.1 }}
                className="mt-4 text-xl text-gray-600"
              >
                We leverage the latest advancements in AI, security, and interoperability to deliver exceptional care.
              </motion.p>
            </div>
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="mt-10 lg:mt-0 lg:w-1/2 lg:pl-16"
            >
              <div className="bg-gray-900 rounded-2xl p-8 shadow-xl">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-600 rounded-lg p-3">
                    <MdHealthAndSafety className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="ml-4 text-xl font-semibold text-white">Medinet+ AI Core</h3>
                </div>
                <p className="mt-4 text-gray-300">
                  Our proprietary diagnostic engine processes over 10,000 data points per patient, continuously learning from a global network of healthcare providers.
                </p>
                <div className="mt-6 pt-6 border-t border-gray-800">
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-900/50 text-blue-200">
                      Machine Learning
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-900/50 text-blue-200">
                      Natural Language Processing
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-900/50 text-blue-200">
                      Computer Vision
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-indigo-600 rounded-lg p-3">
                  <FaShieldAlt className="h-6 w-6 text-white" />
                </div>
                <h3 className="ml-4 text-xl font-semibold text-gray-900">Enterprise-Grade Security</h3>
              </div>
              <p className="mt-4 text-gray-600">
                Military-grade encryption, zero-knowledge architecture, and biometric authentication protect all health data. Fully compliant with HIPAA, GDPR, and HITRUST.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">End-to-end encryption</span>
                </li>
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Blockchain audit trails</span>
                </li>
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Real-time threat detection</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-teal-600 rounded-lg p-3">
                  <FaMobileAlt className="h-6 w-6 text-white" />
                </div>
                <h3 className="ml-4 text-xl font-semibold text-gray-900">Seamless Interoperability</h3>
              </div>
              <p className="mt-4 text-gray-600">
                Our platform connects with 300+ EHR systems, wearable devices, and health apps using FHIR standards for complete data fluidity.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Universal health data API</span>
                </li>
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Smart data normalization</span>
                </li>
                <li className="flex items-start">
                  <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Patient-controlled sharing</span>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-blue-900 to-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h2 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={slideUp}
              className="text-3xl font-bold text-white"
            >
              Trusted by Millions
            </motion.h2>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="mt-16 grid grid-cols-2 gap-8 md:grid-cols-4"
          >
            <div className="text-center">
              <div className="text-5xl font-bold text-white">3.2M+</div>
              <div className="mt-2 text-lg text-blue-200">Patients Served</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-white">85K+</div>
              <div className="mt-2 text-lg text-blue-200">Healthcare Providers</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-white">96%</div>
              <div className="mt-2 text-lg text-blue-200">Diagnostic Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-white">4.9/5</div>
              <div className="mt-2 text-lg text-blue-200">Patient Satisfaction</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl overflow-hidden shadow-xl">
            <div className="relative">
              <div className="absolute inset-0 bg-[url('/grid-pattern-light.svg')] bg-[length:70px_70px] opacity-10"></div>
              <div className="relative py-16 px-6 sm:py-20 sm:px-12 lg:px-20 text-center">
                <motion.h2 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={slideUp}
                  className="text-3xl font-bold text-white"
                >
                  Ready to Experience the Future of Healthcare?
                </motion.h2>
                <motion.p 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={slideUp}
                  transition={{ delay: 0.1 }}
                  className="mt-4 text-xl text-blue-100 max-w-3xl mx-auto"
                >
                  Join thousands of patients and providers transforming healthcare with Medinet+.
                </motion.p>
                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={slideUp}
                  transition={{ delay: 0.2 }}
                  className="mt-10 flex flex-col sm:flex-row justify-center gap-4"
                >
                  <a
                    href="/"
                    className="inline-flex items-center px-6 py-4 border border-transparent text-base font-medium rounded-full shadow-sm text-blue-700 bg-white hover:bg-gray-50 transition-all duration-300 hover:scale-105"
                  >
                    Get Started for Free
                  </a>
                  <a
                    href="#"
                    className="inline-flex items-center px-6 py-4 border border-transparent text-base font-medium rounded-full text-white bg-blue-700/30 hover:bg-blue-700/40 backdrop-blur-sm transition-all duration-300 border-white/30"
                  >
                    <span>Schedule Demo</span>
                    <FaChevronRight className="ml-2 -mr-1 h-4 w-4" />
                  </a>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;