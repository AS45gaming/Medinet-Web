import { motion } from 'framer-motion';

interface AnimatedCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
  bgColor?: string;
  textColor?: string;
}

const AnimatedCard: React.FC<AnimatedCardProps> = ({ 
  title, 
  description, 
  icon, 
  index, 
  bgColor = 'bg-white', 
  textColor = 'text-gray-800' 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      whileHover={{ y: -10, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
      className={`${bgColor} rounded-xl overflow-hidden shadow-lg p-6 h-full ${textColor}`}
    >
      <div className="flex items-center mb-4">
        <div className="text-3xl mr-4">{icon}</div>
        <h3 className="text-xl font-bold">{title}</h3>
      </div>
      <p className="opacity-90">{description}</p>
    </motion.div>
  );
};

export default AnimatedCard;
