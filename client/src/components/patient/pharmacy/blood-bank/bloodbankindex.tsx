import BloodBank from "../blood-bank/bloodbank.tsx";
import ServicesSection from "../blood-bank/bllodbank-services-section";
import StatsSection from "../blood-bank/bloodbank-stats-section";

import BloodRequest from "../blood-bank/bloodrequest";
import EmergencyContact from "../blood-bank/bloodbank-emergency-contact";
import { Layout } from "../../pages/Layout";


const BloodBankIndex = () => {
  return (
<Layout>
    <div className="min-h-screen">

      
      <main>
        <section id="home">
          <BloodBank />
        </section>
        
        <section id="services">
          <ServicesSection />
        </section>
        
        <StatsSection />

       
        <section id="request">
          <BloodRequest />
        </section>
        <section id="contact">
          <EmergencyContact />
        </section>
      </main>
    </div>
     </Layout>
  );
};

export default BloodBankIndex;
