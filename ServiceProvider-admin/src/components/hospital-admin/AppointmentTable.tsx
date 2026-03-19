import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Card, CardContent } from '../../ui/card';
import { Phone, User, Clock, MoreVertical, UserCheck, Hash } from 'lucide-react';
import { Appointment, AppointmentStatus, AppointmentPriority } from './types/appointment';
import { format } from 'date-fns';

interface AppointmentTableProps {
  appointments: Appointment[];
  onUpdateStatus: (appointmentId: string, newStatus: AppointmentStatus) => void;
  onAssignStaff?: (appointmentId: string, staffName: string) => void; // optional
}

const getStatusColor = (status: AppointmentStatus) => {
  switch (status) {
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Confirmed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'Cancelled':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getPriorityIcon = (priority: AppointmentPriority) => {
  switch (priority) {
    case 'Urgent':
      return '🚨';
    case 'High':
      return '⚠️';
    case 'Medium':
      return '🔸';
    case 'Low':
      return '🔹';
    default:
      return '';
  }
};

const getPriorityColor = (priority: AppointmentPriority) => {
  switch (priority) {
    case 'Urgent':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'High':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'Medium':
      return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    case 'Low':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const AppointmentTable: React.FC<AppointmentTableProps> = ({ appointments, onUpdateStatus, onAssignStaff }) => {
  const [assigningStaff, setAssigningStaff] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return timeString;
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
        <p className="text-gray-600">No appointments match your search criteria.</p>
      </div>
    );
  }

  // Mobile card view
  const MobileAppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <Card className="mb-4 md:hidden">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 p-2 rounded-full">
              <User className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{appointment.patient.name}</p>
              <p className="text-sm text-gray-600">{appointment.patient.phone}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge className={`${getPriorityColor(appointment.priority)} font-medium border`}>
              {getPriorityIcon(appointment.priority)} {appointment.priority}
            </Badge>
            <Badge className={`${getStatusColor(appointment.status)} font-medium border`}>
              {appointment.status}
            </Badge>
          </div>
        </div>
        <div className="text-xs text-gray-500 mb-2">Queue #: {appointment.queue_number ?? '-'}</div>
        
        <div className="space-y-2 mb-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-3 w-3 text-gray-400" />
            <span>{formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}</span>
          </div>
          <p className="text-sm"><strong>Service:</strong> {appointment.service_type}</p>
          <p className="text-sm"><strong>Condition:</strong> {appointment.condition}</p>
          {appointment.assigned_staff && (
            <p className="text-sm"><strong>Doctor:</strong> {appointment.assigned_staff}</p>
          )}
        </div>

        {onAssignStaff && (
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="flex-1 border border-gray-300 bg-transparent hover:bg-gray-50">
                  Update Status
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {appointment.status !== 'Confirmed' && (
                  <DropdownMenuItem onClick={() => onUpdateStatus(appointment.id, 'Confirmed')}>
                    Mark as Confirmed
                  </DropdownMenuItem>
                )}
                {appointment.status !== 'Completed' && (
                  <DropdownMenuItem onClick={() => onUpdateStatus(appointment.id, 'Completed')}>
                    Mark as Completed
                  </DropdownMenuItem>
                )}
                {appointment.status !== 'Cancelled' && (
                  <DropdownMenuItem onClick={() => onUpdateStatus(appointment.id, 'Cancelled')}>
                    Cancel Appointment
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button 
              className="flex-1 border border-gray-300 bg-transparent hover:bg-gray-50"
              onClick={() => setAssigningStaff(appointment.id)}
            >
              <UserCheck className="h-3 w-3 mr-1" />
              Assign Doctor
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div>
      {/* Mobile View */}
      <div className="md:hidden">
        {appointments.map((appointment) => (
          <MobileAppointmentCard key={appointment.id} appointment={appointment} />
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto max-h-[70vh] overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 sticky top-0 z-10">
              <TableHead className="font-semibold">Queue #</TableHead>
              <TableHead className="font-semibold">Patient & Contact</TableHead>
              <TableHead className="font-semibold">Service & Condition</TableHead>
              <TableHead className="font-semibold">Date & Time</TableHead>
              <TableHead className="font-semibold">Priority</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Assigned Doctor</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id} className="hover:bg-gray-50 transition-colors">
                <TableCell className="w-20">
                  <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-gray-100 text-gray-800 text-sm border border-gray-200">
                    <Hash className="h-3 w-3" />
                    {appointment.queue_number ?? '-'}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{appointment.patient.name}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-3 w-3" />
                        {appointment.patient.phone}
                      </div>
                      <p className="text-sm text-gray-600">{appointment.patient.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-gray-900">{appointment.service_type}</p>
                    <p className="text-sm text-gray-600">{appointment.condition}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{formatDate(appointment.appointment_date)}</p>
                      <p className="text-sm text-gray-600">{formatTime(appointment.appointment_time)}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={`${getPriorityColor(appointment.priority)} font-medium border`}>
                    {getPriorityIcon(appointment.priority)} {appointment.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={`${getStatusColor(appointment.status)} font-medium border`}>
                    {appointment.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {onAssignStaff && assigningStaff === appointment.id ? (
                    <Select
                      onValueChange={(value) => {
                        onAssignStaff(appointment.id, value);
                        setAssigningStaff(null);
                      }}
                      defaultValue={appointment.assigned_staff || ''}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Select doctor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dr. Johnson">Dr. Johnson</SelectItem>
                        <SelectItem value="Dr. Davis">Dr. Davis</SelectItem>
                        <SelectItem value="Dr. Smith">Dr. Smith</SelectItem>
                        <SelectItem value="Dr. Brown">Dr. Brown</SelectItem>
                        <SelectItem value="Dr. Wilson">Dr. Wilson</SelectItem>
                        <SelectItem value="Dr. Garcia">Dr. Garcia</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">
                        {appointment.assigned_staff || 'Unassigned'}
                      </span>
                      {onAssignStaff && (
                        <Button
                          className="h-6 w-6 p-0 bg-transparent hover:bg-gray-100"
                          onClick={() => setAssigningStaff(appointment.id)}
                        >
                          <UserCheck className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button className="h-8 w-8 p-0 bg-transparent hover:bg-gray-100">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {appointment.status !== 'Confirmed' && (
                        <DropdownMenuItem 
                          onClick={() => onUpdateStatus(appointment.id, 'Confirmed')}
                          className="text-blue-600 focus:text-blue-600"
                        >
                          Mark as Confirmed
                        </DropdownMenuItem>
                      )}
                      {appointment.status !== 'Completed' && (
                        <DropdownMenuItem 
                          onClick={() => onUpdateStatus(appointment.id, 'Completed')}
                          className="text-green-600 focus:text-green-600"
                        >
                          Mark as Completed
                        </DropdownMenuItem>
                      )}
                      {appointment.status !== 'Cancelled' && (
                        <DropdownMenuItem 
                          onClick={() => onUpdateStatus(appointment.id, 'Cancelled')}
                          className="text-red-600 focus:text-red-600"
                        >
                          Cancel Appointment
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AppointmentTable;