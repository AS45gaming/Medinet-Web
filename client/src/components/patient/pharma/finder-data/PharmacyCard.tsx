import { useState } from "react";
import { MapPin, Phone, Clock, Star, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "../../../../ui/card";
import { Badge } from "../../../../ui/badge";
import { Button } from "../../../../ui/button";
import { Pharmacy, PharmacyMedicine } from "../../pharma/finder-data/sampleData.ts";

interface PharmacyCardProps {
  pharmacy: Pharmacy;
  searchQuery: string;
  userLocation: { lat: number; lng: number } | null;
}

const StockBadge = ({ quantity }: { quantity: number }) => {
  if (quantity === 0) {
    return (
      <Badge variant="destructive" className="bg-danger-light text-danger border-danger/20">
        <XCircle className="w-3 h-3 mr-1" />
        Out of Stock
      </Badge>
    );
  }
  
  if (quantity <= 10) {
    return (
      <Badge variant="outline" className="bg-warning-light text-warning border-warning/20">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Low Stock ({quantity})
      </Badge>
    );
  }
  
  return (
    <Badge variant="outline" className="bg-success-light text-success border-success/20">
      <CheckCircle className="w-3 h-3 mr-1" />
      In Stock ({quantity})
    </Badge>
  );
};

const FreshnessIndicator = ({ lastUpdated }: { lastUpdated: Date }) => {
  const now = new Date();
  const diffSeconds = Math.floor((now.getTime() - lastUpdated.getTime()) / 1000);
  
  let text = "";
  let variant: "default" | "secondary" | "destructive" | "outline" = "default";
  
  if (diffSeconds < 60) {
    text = `${diffSeconds}s ago`;
    variant = "default";
  } else if (diffSeconds < 300) {
    text = `${Math.floor(diffSeconds / 60)}m ago`;
    variant = "secondary";
  } else {
    text = "May be outdated";
    variant = "destructive";
  }
  
  return (
    <Badge variant={variant} className="text-xs">
      {text}
    </Badge>
  );
};

export const PharmacyCard = ({ pharmacy, searchQuery, userLocation }: PharmacyCardProps) => {
  const [expanded, setExpanded] = useState(false);
  
  // Filter medicines based on search query
  const relevantMedicines = searchQuery 
    ? pharmacy.medicines.filter(med => 
        med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.genericName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : pharmacy.medicines.slice(0, 3);
  
  const handleCall = () => {
    window.open(`tel:${pharmacy.phone}`, '_self');
  };
  
  const handleDirections = () => {
    window.open(
      `https://maps.google.com?q=${pharmacy.latitude},${pharmacy.longitude}`,
      '_blank'
    );
  };

  return (
    <Card className="hover:shadow-pharmacy transition-all duration-300 border-border/50 bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-foreground">{pharmacy.name}</h3>
              {pharmacy.verified && (
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
              {!pharmacy.isOpen && (
                <Badge variant="destructive" className="bg-danger-light text-danger">
                  Closed
                </Badge>
              )}
            </div>
            
            <div className="flex items-center text-sm text-muted-foreground mb-1">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{pharmacy.address}</span>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                <span>{pharmacy.openHours}</span>
              </div>
              <div className="flex items-center">
                <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                <span>{pharmacy.rating}</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm font-medium text-primary">{pharmacy.distance} km</div>
            <div className="text-xs text-muted-foreground">away</div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {/* Medicines */}
        <div className="space-y-3">
          {relevantMedicines.map((medicine) => (
            <div key={`${pharmacy.id}-${medicine.id}`} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-foreground">{medicine.name}</h4>
                  <span className="text-sm text-muted-foreground">
                    {medicine.dosage} {medicine.form}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>₹{medicine.price.toFixed(2)}</span>
                  <span>•</span>
                  <span>Exp: {new Date(medicine.expiryDate).toLocaleDateString()}</span>
                  <FreshnessIndicator lastUpdated={medicine.lastUpdated} />
                </div>
              </div>
              <StockBadge quantity={medicine.quantity} />
            </div>
          ))}
        </div>
        
        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-border/50">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCall}
            className="flex-1"
          >
            <Phone className="w-4 h-4 mr-2" />
            Call
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDirections}
            className="flex-1"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Directions
          </Button>
          {relevantMedicines.some(m => m.quantity > 0) && (
            <Button
              variant="default"
              size="sm"
              className="flex-1 bg-primary hover:bg-primary-hover"
            >
              Reserve
            </Button>
          )}
        </div>
        
        {!searchQuery && pharmacy.medicines.length > 3 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="w-full mt-2 text-sm text-muted-foreground hover:text-foreground"
          >
            {expanded ? 'Show Less' : `View ${pharmacy.medicines.length - 3} more medicines`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};