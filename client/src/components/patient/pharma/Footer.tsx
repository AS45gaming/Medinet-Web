import React from 'react';
import { Heart, Mail, Phone, MapPin, Youtube, Twitter, Facebook, Instagram, Linkedin, Send, Download } from "lucide-react";
import { Button } from "../../../ui/button";
import { Input } from '../../../ui/input';
import NewsletterForm from "../../../ui/NewsletterForm";
import { Link } from 'react-router-dom';
function MedinetIcon() {
  return (
    <svg
      className="h-16 w-16 transition-transform duration-300 hover:scale-110 hover:drop-shadow-lg"
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <filter id="glow">
          <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#3b82f6" />
        </filter>
      </defs>

      {/* Heart Shape */}
      <path
        d="M50 90C20 65 5 45 20 25C30 10 50 15 50 30C50 15 70 10 80 25C95 45 80 65 50 90Z"
        fill="url(#heartGradient)"
        filter="url(#glow)"
        className="transition-all duration-500 group-hover:brightness-125"
      />

      {/* Circuit / Pulse Line with Pulse Animation */}
      <path
        d="M20 50 H35 L40 40 L50 60 L60 35 L65 45 H80"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className="pulse-line"
      />

      {/* Circuit Nodes */}
      <circle cx="35" cy="50" r="2" fill="white" />
      <circle cx="65" cy="45" r="2" fill="white" />
      <circle cx="80" cy="45" r="3" fill="white" />
      
      <style>{`
        .pulse-line {
          stroke-dasharray: 200;
          stroke-dashoffset: 200;
          animation: pulseDraw 2s infinite ease-in-out forwards;
        }

        @keyframes pulseDraw {
          0% {
            stroke-dashoffset: 200;
          }
          50% {
            stroke-dashoffset: 0;
          }
          100% {
            stroke-dashoffset: -200;
          }
        }
      `}</style>
    </svg>
  );
}


const Footer = () => {
  return (
    <footer className="bg-muted text-muted-foreground py-12 md:py-16">
      <div className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center" aria-label="MediNet+ Home">
                               <MedinetIcon/>
                               <span className="ml-2 flex items-center">
                              <span className="text-2xl font-bold bg-gradient-to-r from-[#1A7FDA] to-[#22C55E] bg-clip-text text-transparent">
                             MediNet
                           </span>
                           <span className="text-5xl font-extrabold leading-none -ml-1 bg-gradient-to-r from-green-500 via-teal-400 to-blue-500 text-transparent bg-clip-text drop-shadow-md">
                             +
                           </span>
                         </span>
                       </Link>
            <p className="text-sm">
              AI-driven solutions for patients, providers, and hospitals, transforming healthcare with technology.
            </p>
            <div className="flex space-x-3">
              {[Facebook, Twitter, Instagram, Linkedin, Youtube].map((Icon, index) => (
                <Link key={index} to="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Icon className="h-5 w-5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Services Section */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Services</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "AI Chatbot Support", href: "/services#chatbot" },
                { label: "Symptom Checker", href: "/services#symptom-checker" },
                { label: "Mental Health Services", href: "/services/mental-health" },
                { label: "Emergency Services", href: "/emergency" },
                { label: "Report Management", href: "/profile/patient#reports" },
                { label: "Insurance Claims", href: "/resources/insurance#claims" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="hover:text-primary transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "About Us", href: "/about" },
                { label: "Find Doctors", href: "/services/doctor-finder" },
                { label: "Hospitals & Clinics", href: "/healthcare/hospitals" },
                { label: "Blog", href: "/resources/blogs" },
                { label: "FAQs", href: "/support/faq" },
                { label: "Privacy Policy", href: "/legal/privacy" },
                { label: "Terms & Conditions", href: "/legal/terms" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="hover:text-primary transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us & Newsletter */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Contact Us</h3>
            <address className="not-italic space-y-2 text-sm">
              <p className="flex items-start">
                <MapPin className="h-4 w-4 mr-2 mt-0.5 shrink-0" />
                123 Health St, Wellness City, CA 90210
              </p>
              <p className="flex items-center">
                <Mail className="h-4 w-4 mr-2 shrink-0" />
                <a href="mailto:info@wellify.com" className="hover:text-primary transition-colors">info@wellify.com</a>
              </p>
              <p className="flex items-center">
                <Phone className="h-4 w-4 mr-2 shrink-0" />
                <a href="tel:+11234567890" className="hover:text-primary transition-colors">+1 (123) 456-7890</a>
              </p>
            </address>
            <div className="mt-6 pt-4 border-t border-border">
                 <h4 className="text-md font-semibold text-foreground mb-2">Stay in the loop!</h4>
                 <NewsletterForm />
            </div>
          </div>
        </div>
        
        {/* Enhanced Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-t border-border">
            <div>
                <h4 className="text-md font-semibold text-foreground mb-3">Download Our App</h4>
                <div className="flex space-x-3">
                    <Button variant="outline" className="bg-background hover:bg-accent" suppressHydrationWarning={true}>
                        <Download className="h-4 w-4 mr-2"/> Google Play
                    </Button>
                    <Button variant="outline" className="bg-background hover:bg-accent" suppressHydrationWarning={true}>
                        <Download className="h-4 w-4 mr-2"/> App Store
                    </Button>
                </div>
            </div>
            <div>
                <h4 className="text-md font-semibold text-foreground mb-3">Accessibility</h4>
                 <div className="flex space-x-3 text-sm">
                    <Link to="/accessibility#font" className="hover:text-primary">Font Size</Link>
                    <span>|</span>
                    <Link to="/accessibility#contrast" className="hover:text-primary">High Contrast</Link>
                 </div>
            </div>
            <div>
                <h4 className="text-md font-semibold text-foreground mb-3">Certifications</h4>
                <div className="flex space-x-3 items-center">
                    <span className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded">HIPAA Compliant</span>
                    <span className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded">ISO 27001</span>
                </div>
            </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-sm pt-8 border-t border-border">
          <p>&copy; {new Date().getFullYear()} Wellify. All rights reserved.</p>
          <p>Powered by AI for better healthcare.</p>
          <p className="mt-2">
            <Link to="/sitemap" className="hover:text-primary">Sitemap</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;