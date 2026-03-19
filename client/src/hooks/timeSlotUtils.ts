// Time Slot Management Utilities

export interface TimeSlot {
    id: string;
    startTime: string;
    endTime: string;
    displayTime: string; // e.g., "09:00-10:00"
    maxCapacity: number;
    currentBookings: number;
    isAvailable: boolean;
    isFull: boolean;
}

// Generate time slots for a day (9 AM to 5 PM)
export const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    const maxCapacity = 5; // Maximum 5 patients per slot

    for (let hour = startHour; hour < endHour; hour++) {
        const startTime = `${hour.toString().padStart(2, '0')}:00`;
        const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
        const displayTime = `${startTime}-${endTime}`;

        slots.push({
            id: `slot-${hour}`,
            startTime,
            endTime,
            displayTime,
            maxCapacity,
            currentBookings: 0,
            isAvailable: true,
            isFull: false
        });
    }

    return slots;
};

// Check slot availability based on existing appointments
export const checkSlotAvailability = (
    slot: TimeSlot,
    appointments: any[],
    selectedDate: string
): TimeSlot => {
    // Count appointments for this slot on the selected date
    const bookingsInSlot = appointments.filter(apt => {
        const aptDate = new Date(apt.date).toISOString().split('T')[0];
        const selectedDateStr = new Date(selectedDate).toISOString().split('T')[0];

        return (
            aptDate === selectedDateStr &&
            apt.time === slot.displayTime &&
            apt.status !== 'cancelled' // Don't count cancelled appointments
        );
    });

    const currentBookings = bookingsInSlot.length;
    const isFull = currentBookings >= slot.maxCapacity;
    const isAvailable = !isFull;

    return {
        ...slot,
        currentBookings,
        isAvailable,
        isFull
    };
};

// Get all slots with availability for a specific date
export const getSlotsForDate = (
    appointments: any[],
    selectedDate: string
): TimeSlot[] => {
    const baseSlots = generateTimeSlots();
    return baseSlots.map(slot => checkSlotAvailability(slot, appointments, selectedDate));
};

// Get slot color based on availability
export const getSlotColor = (slot: TimeSlot): string => {
    if (slot.isFull) {
        return 'bg-red-100 border-red-300 text-red-700 cursor-not-allowed';
    }
    if (slot.currentBookings > 0) {
        return 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100';
    }
    return 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100';
};

// Get slot status text
export const getSlotStatusText = (slot: TimeSlot): string => {
    if (slot.isFull) {
        return 'Fully Booked';
    }
    const remaining = slot.maxCapacity - slot.currentBookings;
    return `${remaining} slot${remaining !== 1 ? 's' : ''} available`;
};

// Validate if a time slot can be booked
export const canBookSlot = (slot: TimeSlot): boolean => {
    return slot.isAvailable && !slot.isFull;
};

// Format time for display
export const formatTimeSlot = (time: string): string => {
    // Input: "09:00" or "09:00-10:00"
    // Output: "9:00 AM - 10:00 AM"

    if (time.includes('-')) {
        const [start, end] = time.split('-');
        return `${formatTime(start)} - ${formatTime(end)}`;
    }
    return formatTime(time);
};

const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
};