import React from 'react';
import { Clock, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { TimeSlot, getSlotColor, getSlotStatusText, canBookSlot, formatTimeSlot } from '../../../hooks/timeSlotUtils.ts';

interface TimeSlotPickerProps {
    slots: TimeSlot[];
    selectedSlot: string | null;
    onSlotSelect: (slot: TimeSlot) => void;
    disabled?: boolean;
}

const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
    slots,
    selectedSlot,
    onSlotSelect,
    disabled = false
}) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    Select Time Slot
                </h3>
                <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-green-100 border-2 border-green-200 rounded"></div>
                        <span className="text-gray-600">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-200 rounded"></div>
                        <span className="text-gray-600">Limited</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-100 border-2 border-red-200 rounded"></div>
                        <span className="text-gray-600">Full</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {slots.map((slot) => {
                    const isSelected = selectedSlot === slot.displayTime;
                    const isDisabled = disabled || !canBookSlot(slot);
                    const colorClass = getSlotColor(slot);
                    const statusText = getSlotStatusText(slot);

                    return (
                        <button
                            key={slot.id}
                            onClick={() => !isDisabled && onSlotSelect(slot)}
                            disabled={isDisabled}
                            className={`
                relative p-4 rounded-xl border-2 transition-all duration-200
                ${isSelected ? 'ring-4 ring-blue-300 border-blue-500' : ''}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg cursor-pointer'}
                ${colorClass}
              `}
                        >
                            {/* Time Display */}
                            <div className="text-center mb-2">
                                <div className="text-lg font-bold">
                                    {formatTimeSlot(slot.displayTime)}
                                </div>
                            </div>

                            {/* Capacity Indicator */}
                            <div className="flex items-center justify-center gap-1 text-xs mb-2">
                                <Users className="h-3 w-3" />
                                <span className="font-medium">
                                    {slot.currentBookings}/{slot.maxCapacity}
                                </span>
                            </div>

                            {/* Status Text */}
                            <div className="text-xs font-medium text-center">
                                {statusText}
                            </div>

                            {/* Full Badge */}
                            {slot.isFull && (
                                <div className="absolute top-2 right-2">
                                    <AlertCircle className="h-4 w-4 text-red-600" />
                                </div>
                            )}

                            {/* Selected Badge */}
                            {isSelected && (
                                <div className="absolute top-2 left-2">
                                    <CheckCircle className="h-4 w-4 text-blue-600" />
                                </div>
                            )}

                            {/* Capacity Bar */}
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                    className={`h-1.5 rounded-full transition-all duration-300 ${slot.isFull ? 'bg-red-500' :
                                            slot.currentBookings > 2 ? 'bg-yellow-500' :
                                                'bg-green-500'
                                        }`}
                                    style={{ width: `${(slot.currentBookings / slot.maxCapacity) * 100}%` }}
                                ></div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Info Message */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">Booking Information</p>
                        <ul className="list-disc list-inside space-y-1 text-blue-700">
                            <li>Each time slot can accommodate up to <strong>5 patients</strong></li>
                            <li>Slots turn <span className="text-red-600 font-semibold">red</span> when fully booked</li>
                            <li>Book early to secure your preferred time</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TimeSlotPicker;