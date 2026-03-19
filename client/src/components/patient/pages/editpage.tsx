// src/pages/EditProfile.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../services/ProfileContext";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "../../../ui/card";
import { Label } from "../../../ui/label";
import { Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface FormData {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  bloodGroup?: string;
  primaryDoctor?: string;
}

const EditProfile = () => {
  const { profileData, fetchProfile } = useProfile();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (profileData) {
      const isAddressObject = typeof profileData.address === 'object' && profileData.address !== null;
      const addressObj = isAddressObject ? (profileData.address as any) : {};

      setFormData({
        fullName: profileData.fullName || "",
        dateOfBirth: profileData.dateOfBirth ? profileData.dateOfBirth.split("T")[0] : "",
        gender: profileData.gender || "",
        email: profileData.email || "",
        phone: profileData.phone || "",

        // Handle address fields
        address: isAddressObject ? addressObj.street || "" : profileData.address || "",
        city: isAddressObject ? addressObj.city || "" : profileData.city || "",
        state: isAddressObject ? addressObj.state || "" : profileData.state || "",
        zipCode: isAddressObject ? addressObj.zipCode || "" : profileData.zipCode || "",
        country: isAddressObject ? addressObj.country || "" : profileData.country || "",

        bloodGroup: profileData.bloodGroup || "",
        primaryDoctor: profileData.primaryDoctor || "",
      });
    }
  }, [profileData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => prev ? { ...prev, [name]: value } : prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Construct payload to match backend schema
      const payload = {
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        email: formData.email,
        phone: formData.phone,
        bloodGroup: formData.bloodGroup,
        primaryDoctor: formData.primaryDoctor,
        // Construct address object
        address: {
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country
        }
      };

      const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await axios.put(
        `${API_BASE_URL}/api/patients/profile`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("response ---------------->", response.data);
      toast.success("Profile updated successfully!");
      // Refresh profile data in context
      await fetchProfile();
      navigate("/patient-profile");

    } catch (err: any) {
      console.error("Update profile error:", err);
      setError(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (!formData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-muted/40">
      <Card className="w-full max-w-2xl p-6">
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Input
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipCode">Zip Code</Label>
              <Input
                id="zipCode"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <Input
                id="bloodGroup"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryDoctor">Primary Doctor</Label>
              <Input
                id="primaryDoctor"
                name="primaryDoctor"
                value={formData.primaryDoctor}
                onChange={handleChange}
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-500 text-sm">{success}</p>}
          </CardContent>
          <CardFooter className="flex gap-2">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/patient-profile")}
            >
              Cancel
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default EditProfile;