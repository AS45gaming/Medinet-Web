import React, { useMemo, useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../ui/select";
import { useToast } from "../../hooks/use-toast";
import {
  Appointment,
  AppointmentPriority,
  AppointmentStatus,
} from "./types/appointment";
import { useServiceAuth } from "../../pages/ServiceAuthProvider";

interface AddAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (appointment: Appointment) => void;
}

const AddAppointmentDialog: React.FC<AddAppointmentDialogProps> = ({
  open,
  onOpenChange,
  onAdd,
}) => {
  const { toast } = useToast();
  const { provider } = useServiceAuth();

  const serviceTypes = useMemo(() => {
    const hospital = (provider as any)?.hospital;
    return hospital?.service_types?.length
      ? hospital.service_types
      : [
          "Post-Surgery Nursing",
          "Blood Test",
          "Diabetes Management",
          "Wound Care",
          "Physical Therapy",
          "Medication Administration",
          "Respiratory Therapy",
          "Elderly Care",
        ];
  }, [provider]);

  const [form, setForm] = useState({
    patientId: "",
    patientName: "",
    phone: "",
    email: "",
    condition: "",
    service_type: serviceTypes[0] || "Post-Surgery Nursing",
    appointment_date: "",
    appointment_time: "",
    status: "Pending" as AppointmentStatus,
    priority: "Medium" as AppointmentPriority,
    assigned_staff: "",
    notes: "",
    queue_number: "" as string,
  });

  // Queue number will be assigned by backend later; keep blank on open
  useEffect(() => {
    if (open) {
      setForm((f) => ({ ...f, queue_number: "" }));
    }
  }, [open]);

  const isValid = () => {
    return (
      form.patientId.trim() &&
      form.patientName.trim() &&
      form.phone.trim() &&
      form.appointment_date &&
      form.appointment_time &&
      form.service_type.trim()
    );
  };

  const handleSubmit = () => {
    if (!isValid()) {
      toast({
        title: "Missing Information",
        description: "Please fill all required fields marked with *.",
      });
      return;
    }

    const newAppointment: Appointment = {
      id: `apt_${Date.now()}`,
      patient: {
        id: form.patientId,
        name: form.patientName,
        phone: form.phone,
        email: form.email,
      },
      condition: form.condition || "N/A",
      service_type: form.service_type,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
      status: form.status,
      priority: form.priority,
      nursing_service_id: "manual_entry",
      assigned_staff: form.assigned_staff || undefined,
      notes: form.notes || undefined,
      queue_number: form.queue_number ? Number(form.queue_number) : undefined,
    };

    onAdd(newAppointment);
    toast({
      title: "Appointment Added",
      description: "The appointment has been added to the list.",
    });
    onOpenChange(false);
    setForm({
      patientId: "",
      patientName: "",
      phone: "",
      email: "",
      condition: "",
      service_type: serviceTypes[0] || "Post-Surgery Nursing",
      appointment_date: "",
      appointment_time: "",
      status: "Pending",
      priority: "Medium",
      assigned_staff: "",
      notes: "",
      queue_number: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Add Patient Appointment</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="patientId">Patient ID *</Label>
            <Input
              id="patientId"
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              placeholder="PAT123"
            />
          </div>
          <div>
            <Label htmlFor="patientName">Patient Name *</Label>
            <Input
              id="patientName"
              value={form.patientName}
              onChange={(e) =>
                setForm({ ...form, patientName: e.target.value })
              }
              placeholder="John Doe"
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 555-123-4567"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="john@example.com"
            />
          </div>
          <div>
            <Label htmlFor="queue">Queue Number</Label>
            <Input
              id="queue"
              value={form.queue_number}
              onChange={(e) =>
                setForm({ ...form, queue_number: e.target.value })
              }
              placeholder="Leave blank (auto from backend)"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="condition">Condition/Notes</Label>
            <Input
              id="condition"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              placeholder="Reason for visit"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <Label>Service *</Label>
            <Select
              value={form.service_type}
              onValueChange={(v) => setForm({ ...form, service_type: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select service" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select
              value={form.status}
              onValueChange={(v) =>
                setForm({ ...form, status: v as AppointmentStatus })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Priority</Label>
            <Select
              value={form.priority}
              onValueChange={(v) =>
                setForm({ ...form, priority: v as AppointmentPriority })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              type="date"
              value={form.appointment_date}
              onChange={(e) =>
                setForm({ ...form, appointment_date: e.target.value })
              }
            />
          </div>
          <div>
            <Label htmlFor="time">Time *</Label>
            <Input
              id="time"
              type="time"
              value={form.appointment_time}
              onChange={(e) =>
                setForm({ ...form, appointment_time: e.target.value })
              }
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="staff">Assign Doctor</Label>
            <Input
              id="staff"
              value={form.assigned_staff}
              onChange={(e) =>
                setForm({ ...form, assigned_staff: e.target.value })
              }
              placeholder="Dr. Smith"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional notes"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button
            onClick={() => onOpenChange(false)}
            className="border border-gray-300 bg-transparent hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleSubmit}
          >
            Add Appointment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddAppointmentDialog;
