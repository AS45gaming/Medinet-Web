import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Youtube, Twitter, Facebook, Instagram, Linkedin, Send, Download } from "lucide-react";
import { Button } from '../../ui/button'; // Make sure this path is correct

const Footer = () => {
  const footerLinks = [
    { title: 'Quick Links', links: ['Home', 'Services', 'About', 'Learning', 'Contact'] },
    { title: 'Services', links: ['Consultation', 'Diagnostics', 'Treatment', 'Emergency', 'Telemedicine'] },
    { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'HIPAA Compliance', 'Licenses'] },
  ];

  const NewsletterForm = () => {
    return (
      <form className="flex gap-2">
        <input 
          type="email" 
          placeholder="Your email" 
          className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-sm"
          required
        />
        <Button type="submit" size="sm" className="flex items-center gap-2">
          <Send className="h-4 w-4" />
          Subscribe
        </Button>
      </form>
    );
  };

  return (
    <footer className="bg-muted text-muted-foreground py-12 md:py-16">
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="container mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Logo and description */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 text-primary">
              <Heart className="h-8 w-8 text-accent-600" />
              <span className="text-2xl font-bold text-foreground">
                MediNet<span className="font-normal text-foreground/80"></span>
              </span>
            </Link>
            <p className="text-sm">
              AI-driven solutions for patients, providers, and hospitals, transforming healthcare with technology.
            </p>
            <div className="flex space-x-4">
              <motion.a whileHover={{ scale: 1.2 }} href="#" className="text-gray-400 hover:text-blue-400">
                <Facebook className="h-5 w-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.2 }} href="#" className="text-gray-400 hover:text-blue-400">
                <Twitter className="h-5 w-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.2 }} href="#" className="text-gray-400 hover:text-pink-500">
                <Instagram className="h-5 w-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.2 }} href="#" className="text-gray-400 hover:text-blue-500">
                <Linkedin className="h-5 w-5" />
              </motion.a>
            </div>
          </div>

          {/* Footer links */}
          {footerLinks.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold text-foreground">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <motion.li
                    key={linkIndex}
                    whileHover={{ x: 5 }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Link to={`/${link.toLowerCase().replace(' ', '-')}`}>
                      {link}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}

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
              <Button variant="outline" className="bg-background hover:bg-accent">
                <Download className="h-4 w-4 mr-2"/> Google Play
              </Button>
              <Button variant="outline" className="bg-background hover:bg-accent">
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
          <p>&copy; {new Date().getFullYear()} MediNet. All rights reserved.</p>
            <p className="mt-2">
              Designed with <Heart className="h-3 w-3 inline-block text-red-500" /> by Your Company Name
            </p>
        </div>
      </motion.div>
    </footer>
  );
};

export default Footer;