import { useState, useEffect, useRef } from "react";
import { 
  Phone, MessageSquare, Mail, Send, Headset, 
  Loader2, Paperclip, Mic, Smile, Globe, HelpCircle,
  Clock, User, Building, ChevronDown, Bell, Zap,
  Shield, Award, Users, ChevronRight, CheckCircle,
  X, Volume2, Video, Camera, ThumbsUp, Star,
} from "lucide-react";
import Navbar from "../Navbar";

// Custom hook for responsive design
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false);
  
  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    window.addEventListener('resize', listener);
    return () => window.removeEventListener('resize', listener);
  }, [matches, query]);
  
  return matches;
};

// Reusable Glass Card Component
const GlassCard = ({ children, className = "", onClick }) => (
  <div 
    onClick={onClick}
    className={`
      backdrop-blur-xl bg-white/70 
      border border-white/30 
      shadow-[0_8px_32px_rgba(0,0,0,0.08)] 
      hover:shadow-[0_16px_48px_rgba(0,0,0,0.12)]
      transition-all duration-500 
      rounded-2xl 
      ${className}
    `}
  >
    {children}
  </div>
);

// Reusable Gradient Text
const GradientText = ({ children, className = "" }) => (
  <span className={`bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent ${className}`}>
    {children}
  </span>
);

// Floating Orbs for background
const FloatingOrbs = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-orange-400/20 rounded-full blur-3xl animate-pulse delay-1000" />
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-indigo-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse delay-500" />
  </div>
);

const ContactPage = () => {
  const [mounted, setMounted] = useState(false);
  const [language, setLanguage] = useState('en');
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    subject: '',
    department: 'general',
    message: '' 
  });
  const [formStatus, setFormStatus] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  const chatContainerRef = useRef(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const supportTeam = [
    { id: 1, name: "Ajit Singh", role: "Lead Support", avatar: "👨‍💼", online: true, expertise: ["Technical", "Billing"] },
    { id: 2, name: "Mike Chen", role: "Tech Expert", avatar: "👨‍💻", online: true, expertise: ["Development", "API"] },
    { id: 3, name: "Emily Davis", role: "Customer Success", avatar: "👩‍🎨", online: false, expertise: ["Sales", "Onboarding"] },
  ];

  const departments = [
    { value: 'general', label: 'General Inquiry', icon: '💬', color: 'blue' },
    { value: 'technical', label: 'Technical Support', icon: '🔧', color: 'purple' },
    { value: 'billing', label: 'Billing', icon: '💰', color: 'green' },
    { value: 'sales', label: 'Sales', icon: '📈', color: 'orange' },
  ];

  const faqs = [
    { 
      question: "How quickly can I expect a response?", 
      answer: "Our team typically responds within 2-5 minutes via live chat, and within 2 hours for email inquiries. For urgent matters, we recommend using the live chat feature for immediate assistance.",
      icon: "⚡"
    },
    { 
      question: "What support channels are available?", 
      answer: "We offer multiple support channels including live chat, email, phone support, and a comprehensive help center. You can also reach us through social media platforms.",
      icon: "🌐"
    },
    { 
      question: "Do you offer 24/7 technical support?", 
      answer: "Yes! Our technical support team is available 24/7 to assist with any technical issues. We have team members in different time zones to ensure round-the-clock coverage.",
      icon: "🕒"
    },
    { 
      question: "Can I schedule a call with a specialist?", 
      answer: "Absolutely! You can schedule a call with our specialists through the contact form. Select 'Sales' or 'Technical Support' as the department and mention your preferred time.",
      icon: "📞"
    },
  ];

  const stats = [
    { icon: <Users className="w-6 h-6" />, value: "50K+", label: "Happy Clients" },
    { icon: <Zap className="w-6 h-6" />, value: "< 2min", label: "Avg Response" },
    { icon: <Shield className="w-6 h-6" />, value: "24/7", label: "Support" },
    { icon: <Award className="w-6 h-6" />, value: "98%", label: "Satisfaction" },
  ];

  useEffect(() => {
    setMounted(true);
    setChatMessages([
      { 
        id: 1, 
        type: 'welcome',
        sender: "Sarah Chen", 
        message: "👋 Hi there! I'm Sarah, your support specialist. How can I help you today?", 
        timestamp: new Date(),
        avatar: "👩‍💼"
      },
    ]);

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const userMessage = { 
      id: chatMessages.length + 1, 
      type: 'user',
      sender: "You", 
      message: newMessage, 
      timestamp: new Date() 
    };
    setChatMessages([...chatMessages, userMessage]);
    setNewMessage('');
    setIsTyping(true);
    
    // Simulate typing and response
    setTimeout(() => {
      setIsTyping(false);
      const responses = [
        "Thanks for reaching out! Let me check that for you.",
        "Great question! I'd be happy to help with that.",
        "I understand your concern. Let me find the best solution.",
        "Thanks for your patience. Here's what I found..."
      ];
      const adminResponse = { 
        id: chatMessages.length + 2, 
        type: 'agent',
        sender: "Sarah Chen", 
        message: responses[Math.floor(Math.random() * responses.length)], 
        timestamp: new Date(),
        avatar: "👩‍💼"
      };
      setChatMessages(prev => [...prev, adminResponse]);
    }, 2000);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('submitting');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Form submitted:', formData);
      setFormStatus('success');
      setFormData({ name: '', email: '', subject: '', department: 'general', message: '' });
      
      setTimeout(() => setFormStatus(null), 5000);
    } catch (error) {
      setFormStatus('error');
      setTimeout(() => setFormStatus(null), 3000);
    }
  };

  if (!mounted) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <div className="absolute inset-0 blur-3xl bg-blue-400/20 -z-10" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative">
      <Navbar />
      <FloatingOrbs />
      
      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50 p-3 bg-white/80 backdrop-blur-md rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 border border-white/50"
        >
          <ChevronDown className="w-6 h-6 rotate-180 text-gray-700" />
        </button>
      )}

      {/* Hero Section with Glassmorphism */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <GlassCard className="p-8 md:p-12 text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full mb-6">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-gray-600">✨ 24/7 Premium Support Available</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Get in <GradientText>Touch</GradientText>
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Connect with our world-class support team. We're here to help you succeed with 
              <GradientText className="font-semibold"> lightning-fast responses </GradientText> 
              and expert solutions.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#contact" className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2">
                <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                Start Conversation
              </a>
              <a href="#live-chat" className="px-8 py-4 bg-white/50 backdrop-blur-sm border border-white/50 rounded-full font-semibold hover:bg-white/80 transition-all duration-300 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Live Chat
              </a>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <GlassCard key={index} className="p-6 text-center hover:scale-105 transition-transform duration-300">
                <div className="inline-flex p-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl mb-3">
                  <div className="text-blue-600">{stat.icon}</div>
                </div>
                <div className="text-2xl md:text-3xl font-bold text-gray-800">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section id="contact" className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <GlassCard className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                    <Send className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Send us a message</h2>
                    <p className="text-gray-500">We'll get back to you within 2 hours</p>
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                        className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                        className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                        className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                      >
                        {departments.map(dept => (
                          <option key={dept.value} value={dept.value}>
                            {dept.icon} {dept.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        required
                        className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                        placeholder="How can we help?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      required
                      rows={5}
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all resize-none"
                      placeholder="Tell us more about your inquiry..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {formStatus === 'submitting' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Send Message
                      </>
                    )}
                  </button>

                  {formStatus === 'success' && (
                    <div className="p-4 bg-green-50/80 backdrop-blur-sm border border-green-200 rounded-xl flex items-center gap-3 animate-fadeIn">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-green-700">Message sent successfully! We'll respond shortly.</span>
                    </div>
                  )}

                  {formStatus === 'error' && (
                    <div className="p-4 bg-red-50/80 backdrop-blur-sm border border-red-200 rounded-xl flex items-center gap-3 animate-fadeIn">
                      <X className="w-5 h-5 text-red-600" />
                      <span className="text-red-700">Failed to send. Please try again.</span>
                    </div>
                  )}
                </form>
              </GlassCard>
            </div>

            {/* Live Chat & Info */}
            <div className="lg:col-span-1">
              <GlassCard className="sticky top-24 overflow-hidden">
                {/* Tab Switcher */}
                <div className="flex border-b border-gray-200/50">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 py-4 text-sm font-medium transition-all relative ${
                      activeTab === 'chat' 
                        ? 'text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Live Chat
                    {activeTab === 'chat' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600" />
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('team')}
                    className={`flex-1 py-4 text-sm font-medium transition-all relative ${
                      activeTab === 'team' 
                        ? 'text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Our Team
                    {activeTab === 'team' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600" />
                    )}
                  </button>
                </div>

                {activeTab === 'chat' ? (
                  <div className="p-4">
                    {/* Language Selector */}
                    <div className="flex items-center gap-2 mb-4 p-2 bg-gray-50/50 rounded-xl">
                      <Globe className="w-4 h-4 text-gray-500" />
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="flex-1 bg-transparent border-none text-sm focus:outline-none"
                      >
                        <option value="en">🇬🇧 English</option>
                        <option value="es">🇪🇸 Español</option>
                        <option value="fr">🇫🇷 Français</option>
                        <option value="de">🇩🇪 Deutsch</option>
                      </select>
                    </div>

                    {/* Chat Messages */}
                    <div 
                      ref={chatContainerRef}
                      className="h-80 overflow-y-auto mb-4 space-y-4 pr-2 custom-scrollbar"
                    >
                      {chatMessages.map(msg => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`flex gap-2 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                            {msg.avatar && (
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center text-lg">
                                {msg.avatar}
                              </div>
                            )}
                            <div
                              className={`rounded-2xl p-3 ${
                                msg.type === 'user'
                                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                                  : msg.type === 'welcome'
                                  ? 'bg-purple-50 border border-purple-100'
                                  : 'bg-white border border-gray-100'
                              }`}
                            >
                              {msg.type !== 'user' && (
                                <p className="text-xs font-medium mb-1 opacity-70">{msg.sender}</p>
                              )}
                              <p className="text-sm">{msg.message}</p>
                              <p className="text-xs opacity-50 mt-1">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                            👩‍💼
                          </div>
                          <div className="bg-white border border-gray-100 rounded-2xl p-4">
                            <div className="flex gap-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Message Input */}
                    <div className="relative">
                      <textarea
                        placeholder="Type your message..."
                        rows={2}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                        className="w-full px-4 py-3 pr-12 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all resize-none"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="absolute right-2 bottom-2 p-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 py-2 px-3 bg-white/50 border border-gray-200 rounded-lg hover:bg-white/80 transition-all text-sm flex items-center justify-center gap-1">
                        <Paperclip className="w-4 h-4" />
                        <span className="hidden sm:inline">File</span>
                      </button>
                      <button className="flex-1 py-2 px-3 bg-white/50 border border-gray-200 rounded-lg hover:bg-white/80 transition-all text-sm flex items-center justify-center gap-1">
                        <Mic className="w-4 h-4" />
                        <span className="hidden sm:inline">Voice</span>
                      </button>
                      <button className="flex-1 py-2 px-3 bg-white/50 border border-gray-200 rounded-lg hover:bg-white/80 transition-all text-sm flex items-center justify-center gap-1">
                        <Smile className="w-4 h-4" />
                        <span className="hidden sm:inline">Emoji</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4">
                    <div className="space-y-3">
                      {supportTeam.map(member => (
                        <GlassCard key={member.id} className="p-4 hover:scale-[1.02] transition-transform cursor-pointer">
                          <div className="flex items-center gap-3">
                            <div className="text-3xl">{member.avatar}</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-gray-800">{member.name}</h4>
                                <div className={`w-2 h-2 rounded-full ${member.online ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                              </div>
                              <p className="text-sm text-gray-500">{member.role}</p>
                              <div className="flex gap-1 mt-1">
                                {member.expertise.map((exp, i) => (
                                  <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 rounded-full">
                                    {exp}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </div>
                        </GlassCard>
                      ))}
                    </div>

                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl">
                      <h4 className="font-semibold text-gray-800 mb-2">Team Availability</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Weekdays</span>
                          <span className="font-medium">24/7</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Weekends</span>
                          <span className="font-medium">12/7</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Avg Response</span>
                          <span className="font-medium text-green-600">&lt; 2min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Frequently Asked <GradientText>Questions</GradientText>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Find quick answers to common questions about our support services
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <GlassCard key={index} className="overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-white/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{faq.icon}</span>
                    <span className="font-semibold text-gray-800">{faq.question}</span>
                  </div>
                  <ChevronDown 
                    className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${
                      expandedFaq === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                
                {expandedFaq === index && (
                  <div className="px-6 pb-6 pt-2 animate-fadeIn">
                    <p className="text-gray-600 pl-12">{faq.answer}</p>
                  </div>
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <GlassCard className="p-8 md:p-12 text-center max-w-3xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
            <div className="relative z-10">
              <div className="inline-flex p-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl mb-6">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              
              <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                Stay in the <GradientText>Loop</GradientText>
              </h3>
              
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Subscribe to our newsletter for updates, tips, and exclusive offers
              </p>
              
              <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                  required
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  Subscribe
                  <Send className="w-4 h-4" />
                </button>
              </form>
              
              <p className="text-xs text-gray-500 mt-4">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </GlassCard>
        </div>
      </section>

      <style >{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
          border-radius: 8px;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ContactPage;