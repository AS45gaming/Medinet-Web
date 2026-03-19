import { SpecialtyCard } from "./SpecialtyCard";
import { Input } from "../../../../ui/input";
import {specialties } from "./specialties";
import { Search } from "lucide-react";
import { useState } from "react";
import { Layout } from "../../pages/Layout";

const AllSpecialties = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSpecialties = specialties.filter(specialty =>
    specialty.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    specialty.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
    <div className="min-h-screen bg-gradient-to-br from-medical-light via-background to-medical-light/50 mt-8">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            All Medical Specialties
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Browse through our comprehensive list of medical specialties and find the right healthcare professional for you
          </p>
          
          {/* Search */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search specialties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Showing {filteredSpecialties.length} of {specialties.length} specialties
          </p>
        </div>

        {/* Specialty Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredSpecialties.map((specialty) => {
            const IconComponent = specialty.icon;
            return (
              <div key={specialty.id} id={`card-${specialty.title.toLowerCase()}`}>
                <SpecialtyCard
                  title={specialty.title}
                  description={specialty.description}
                  slug={specialty.slug}
                  icon={<IconComponent className="w-6 h-6 text-primary" />}
                />
              </div>
            );
          })}
        </div>

        {/* No Results */}
        {filteredSpecialties.length === 0 && (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              No specialties found matching "{searchTerm}"
            </p>
          </div>
        )}
      </div>
    </div>
    </Layout>
  );
};


export default AllSpecialties;