import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, QrCode, Star, Smartphone } from 'lucide-react';

// Define interfaces for the data structures
interface AppStat {
  value: string;
  label: string;
}

interface AppFeature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

// Sample data (you might want to move this to a separate file or get it from props)
const appStats: AppStat[] = [
  { value: '4.8★', label: 'Rating' },
  { value: '10M+', label: 'Downloads' },
  { value: '100+', label: 'Doctors' },
  { value: '24/7', label: 'Support' }
];

const androidAppFeatures: AppFeature[] = [
  {
    icon: <Smartphone className="w-6 h-6 text-teal-600" />,
    title: 'Easy Appointment Booking',
    description: 'Book doctor appointments in just a few taps'
  },
  {
    icon: <Smartphone className="w-6 h-6 text-teal-600" />,
    title: 'Health Records',
    description: 'Access your medical history anytime, anywhere'
  },
  {
    icon: <Smartphone className="w-6 h-6 text-teal-600" />,
    title: 'Video Consultations',
    description: 'Consult doctors remotely via secure video calls'
  },
  {
    icon: <Smartphone className="w-6 h-6 text-teal-600" />,
    title: 'Medicine Reminders',
    description: 'Never miss your medication with smart alerts'
  }
];

const AndroidAppSection: React.FC = () => {
  const [showQRCode, setShowQRCode] = useState<boolean>(false);

  const handleAndroidDownload = (): void => {
    // Implement download logic here
    console.log('Downloading Android app...');
    // You can add your actual download link here
    // window.location.href = 'your-download-link-here';
  };

  return (
    <section className="py-20 bg-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Download Our <span className="text-teal-600">Android App</span>
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                Get complete healthcare services right on your Android device. Book appointments, consult doctors, manage health records, and more - all in one app.
              </p>
              
              {/* App Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {appStats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-teal-600">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* App Features */}
            <div className="space-y-4">
              {androidAppFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-start space-x-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Download Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAndroidDownload}
                className="flex items-center justify-center gap-3 bg-teal-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-teal-700 transition-colors shadow-lg"
              >
                <Download className="w-5 h-5" />
                Download for Android
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowQRCode(!showQRCode)}
                className="flex items-center justify-center gap-3 bg-white text-teal-600 border border-teal-600 px-8 py-4 rounded-lg font-semibold hover:bg-teal-50 transition-colors"
              >
                <QrCode className="w-5 h-5" />
                Scan QR Code
              </motion.button>
            </div>

            {/* QR Code Modal */}
            {showQRCode && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                onClick={() => setShowQRCode(false)}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-2xl text-center"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  <h3 className="text-xl font-bold mb-4 text-gray-900">Scan to Download</h3>
                  <div className="bg-white p-4 rounded-lg border-2 border-teal-600 mb-4">
                    {/* Placeholder for QR Code */}
                    <div className="w-64 h-64 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
                      <div className="text-white text-center">
                        <QrCode className="w-16 h-16 mx-auto mb-2" />
                        <p className="text-sm">Medinet+ Android App</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-4">
                    Scan this QR code with your phone camera to download the app
                  </p>
                  <button
                    onClick={() => setShowQRCode(false)}
                    className="text-teal-600 hover:text-teal-700 font-medium"
                  >
                    Close
                  </button>
                </motion.div>
              </motion.div>
            )}
          </motion.div>

          {/* Right Content - App Screenshots */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative max-w-md mx-auto">
              {/* Android Phone Frame */}
              <div className="relative bg-gray-800 rounded-[40px] p-4 shadow-2xl">
                <div className="bg-gray-900 rounded-[32px] overflow-hidden">
                  {/* App Screenshot Carousel */}
                  <div className="relative h-96 bg-gradient-to-br from-cyan-400 to-teal-500">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Smartphone className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-xl font-bold">Medinet+ App</h3>
                        <p className="text-sm opacity-90">Your Health Companion</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Phone Details */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-gray-700 rounded-full"></div>
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-10 h-10 bg-gray-700 rounded-full"></div>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-teal-500 text-white p-3 rounded-lg shadow-lg"
              >
                <div className="text-center">
                  <div className="flex items-center gap-1 mb-1">
                    <Star className="w-3 h-3 fill-current" />
                    <span className="text-sm font-bold">4.8</span>
                  </div>
                  <div className="text-xs">Play Store</div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                className="absolute -bottom-4 -left-4 bg-cyan-500 text-white p-3 rounded-lg shadow-lg"
              >
                <div className="text-center">
                  <div className="text-sm font-bold">10M+</div>
                  <div className="text-xs">Downloads</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AndroidAppSection;