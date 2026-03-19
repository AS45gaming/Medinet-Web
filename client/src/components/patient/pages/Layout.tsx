
import React from 'react';
import Navbar from '../../patient/Navbar';
import Footer from './Footer';
import { Toaster } from "../../../ui/toaster";
import ChatbotComponent from '../../patient/chatbot/ChatbotComponent';


type LayoutProps = {
  children: React.ReactNode;
};

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <ChatbotComponent />
        <Toaster />
    </div>
  );
};
