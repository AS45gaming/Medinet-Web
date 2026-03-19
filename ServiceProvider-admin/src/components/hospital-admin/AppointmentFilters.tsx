import React from "react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Card, CardContent } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Search, Filter, Download, Calendar } from "lucide-react";
import {
  AppointmentStatus,
  AppointmentPriority,
  ServiceType,
} from "./types/appointment";
import { useServiceAuth } from "../../pages/ServiceAuthProvider";

interface AppointmentFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: AppointmentStatus | "All";
  onStatusFilterChange: (value: AppointmentStatus | "All") => void;
  priorityFilter: AppointmentPriority | "All";
  onPriorityFilterChange: (value: AppointmentPriority | "All") => void;
  serviceTypeFilter: ServiceType | "All";
  onServiceTypeFilterChange: (value: ServiceType | "All") => void;
  dateFromFilter: string;
  onDateFromChange: (value: string) => void;
  dateToFilter: string;
  onDateToChange: (value: string) => void;
  onExportCSV: () => void;
  onClearFilters: () => void;
  activeFiltersCount: number;
}

const AppointmentFilters: React.FC<AppointmentFiltersProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  serviceTypeFilter,
  onServiceTypeFilterChange,
  dateFromFilter,
  onDateFromChange,
  dateToFilter,
  onDateToChange,
  onExportCSV,
  onClearFilters,
  activeFiltersCount,
}) => {
  const { provider } = useServiceAuth();

  // Dynamic service types from backend
  const dynamicServiceTypes = (provider as any)?.hospital?.service_types || [
    "Post-Surgery Nursing",
    "Blood Test",
    "Diabetes Management",
    "Wound Care",
    "Physical Therapy",
    "Medication Administration",
    "Respiratory Therapy",
    "Elderly Care",
  ];

  // Dynamic staff members from backend
  const dynamicStaffMembers = (provider as any)?.hospital?.staff_members || [
    "Dr. Sarah Johnson",
    "Dr. Michael Chen",
    "Dr. Emily Rodriguez",
    "Nurse Jennifer Smith",
    "Nurse David Wilson",
  ];

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Search Patients
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Date Range */}
          <div className="lg:col-span-4 flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                From Date
              </label>
              <Input
                type="date"
                value={dateFromFilter}
                onChange={(e) => onDateFromChange(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                To Date
              </label>
              <Input
                type="date"
                value={dateToFilter}
                onChange={(e) => onDateToChange(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Status
            </label>
            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority Filter */}
          <div className="lg:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Priority
            </label>
            <Select
              value={priorityFilter}
              onValueChange={onPriorityFilterChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Priority</SelectItem>
                <SelectItem value="Urgent">🚨 Urgent</SelectItem>
                <SelectItem value="High">⚠️ High</SelectItem>
                <SelectItem value="Medium">🔸 Medium</SelectItem>
                <SelectItem value="Low">🔹 Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Service Type Filter - Now Dynamic */}
          <div className="lg:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Service
            </label>
            <Select
              value={serviceTypeFilter}
              onValueChange={onServiceTypeFilterChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Services" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Services</SelectItem>
                {dynamicServiceTypes.map((serviceType) => (
                  <SelectItem key={serviceType} value={serviceType}>
                    {serviceType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Clear Filters Button */}
          <div className="lg:col-span-4">
            {activeFiltersCount > 0 && (
              <Button
                onClick={onClearFilters}
                className="flex items-center gap-2 w-full border border-gray-300 bg-transparent hover:bg-gray-50"
              >
                <Filter className="h-4 w-4" />
                Clear ({activeFiltersCount})
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentFilters;
