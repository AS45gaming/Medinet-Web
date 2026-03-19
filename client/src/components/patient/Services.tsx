import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "./pages/Layout";
import { useLanguage } from "./store/LanguageContext.tsx";
import { Button } from "../../ui/button";
import { Card, CardContent } from "../../ui/card";
import SearchSection from "./search-system/SearchSection";
import {
  Search,
  Clock,
  Calendar,
  MapPin,
  User,
  Heart,
  Shield,
  Hospital,
  Home,
  Zap,
  CheckCircle,
  ArrowRight,
  Phone,
  List,
  MessageSquare,
  Activity,
  Star,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const HealthCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [questionType, setQuestionType] = useState("information");
  const { t } = useLanguage();

  const categories = [
    {
      title: "Children's Health",
      description: "Specialized pediatric care for your little ones",
      image:
        "https://images.unsplash.com/photo-1516627145497-ae6968895b74?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
      link: "/children-health",
      gradient: "from-blue-500/80 to-purple-600/80",
    },
    {
      title: "Women's Health",
      description: "Comprehensive care tailored for women",
      image:
        "https://emi.parkview.com/media/Image/Dashboard_835_womens_heart_health_3_23.jpg",
      link: "/women-health",
      gradient: "from-pink-500/80 to-rose-600/80",
    },
    {
      title: "Men's Health",
      description: "Advanced solutions for men's wellness",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsvheSX7X_qYQjvWpCdAJBZWgpRFBIKL9zwA&s",
      link: "/men-health",
      gradient: "from-cyan-500/80 to-blue-700/80",
    },
    {
      title: "Senior's Health",
      description: "Caring support for our elderly community",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_Sog-GLsCfFbF-6FY5aowTc9H3leN_jYn_A&s",
      link: "/senior-health",
      gradient: "from-amber-500/80 to-orange-600/80",
    },
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % categories.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, categories.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % categories.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + categories.length) % categories.length
    );
    setIsAutoPlaying(false);
  };

  return (
    <Layout>
      <div className="flex flex-col relative min-h-screen font-sans">
        {/* Search Section with proper spacing */}
        <section className="py-6 bg-white border-b border-gray-100">
          <div className="container mx-auto px-4">
            <SearchSection />
          </div>
        </section>

       
      </div>
    </Layout>
  );
};

export default HealthCarousel;
