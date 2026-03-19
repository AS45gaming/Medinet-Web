import React, { useState, useEffect } from 'react';
import { Clock, Users, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

interface QueuePositionProps {
    appointment: any;
    allAppointments: any[];
}

const QueuePosition: React.FC<QueuePositionProps> = ({ appointment, allAppointments }) => {
    const [queueInfo, setQueueInfo] = useState({
        position: 0,
        totalInSlot: 0,
        timeSlot: '',
        estimatedWaitTime: 0
    });

    useEffect(() => {
        calculateQueuePosition();
    }, [appointment, allAppointments]);

    const calculateQueuePosition = () => {
        if (!appointment || !allAppointments) return;

        // Filter appointments for the same time slot, date, doctor, and hospital
        const sameSlotAppointments = allAppointments.filter(apt => {
            const sameDate = new Date(apt.date).toISOString().split('T')[0] ===
                new Date(appointment.date).toISOString().split('T')[0];
            const sameTime = apt.time === appointment.time;
            const sameDoctor = apt.doctor?.id === appointment.doctor?.id;
            const sameHospital = apt.hospital?.name === appointment.hospital?.name;
            const notCancelled = apt.status !== 'cancelled';

            return sameDate && sameTime && sameDoctor && sameHospital && notCancelled;
        });

        // Sort by creation time (who booked first)
        const sortedAppointments = sameSlotAppointments.sort((a, b) => {
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

        // Find position of current appointment
        const position = sortedAppointments.findIndex(apt => apt._id === appointment._id) + 1;
        const totalInSlot = sortedAppointments.length;

        // Estimate wait time (assuming 15 minutes per patient)
        const estimatedWaitTime = (position - 1) * 15;

        setQueueInfo({
            position,
            totalInSlot,
            timeSlot: appointment.time,
            estimatedWaitTime
        });
    };

    const getPositionColor = () => {
        if (queueInfo.position === 1) return 'text-green-600 bg-green-50 border-green-200';
        if (queueInfo.position <= 3) return 'text-blue-600 bg-blue-50 border-blue-200';
        return 'text-orange-600 bg-orange-50 border-orange-200';
    };

    const getPositionIcon = () => {
        if (queueInfo.position === 1) return '🥇';
        if (queueInfo.position === 2) return '🥈';
        if (queueInfo.position === 3) return '🥉';
        return '👤';
    };

    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
        return null;
    }

    return (
        <div className={`border-2 rounded-xl p-4 ${getPositionColor()}`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    <div>
                        <p className="text-sm font-medium">Queue Position</p>
                        <p className="text-xs opacity-75">Time Slot: {queueInfo.timeSlot}</p>
                    </div>
                </div>
                <div className="text-3xl">{getPositionIcon()}</div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-3">
                {/* Position */}
                <div className="text-center">
                    <div className="text-2xl font-bold">{queueInfo.position}</div>
                    <div className="text-xs opacity-75">Your Position</div>
                </div>

                {/* Total in Slot */}
                <div className="text-center">
                    <div className="text-2xl font-bold">{queueInfo.totalInSlot}</div>
                    <div className="text-xs opacity-75">Total Patients</div>
                </div>

                {/* Wait Time */}
                <div className="text-center">
                    <div className="text-2xl font-bold">{queueInfo.estimatedWaitTime}</div>
                    <div className="text-xs opacity-75">Est. Wait (min)</div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                    <span>Queue Progress</span>
                    <span>{queueInfo.position}/{queueInfo.totalInSlot}</span>
                </div>
                <div className="w-full bg-white bg-opacity-50 rounded-full h-2">
                    <div
                        className="bg-current h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(queueInfo.position / Math.max(queueInfo.totalInSlot, 5)) * 100}%` }}
                    ></div>
                </div>
            </div>

            {/* Status Messages */}
            {queueInfo.position === 1 && (
                <div className="flex items-center gap-2 text-sm font-medium">
                    <TrendingUp className="h-4 w-4" />
                    <span>You're first in line! 🎉</span>
                </div>
            )}

            {queueInfo.position > 1 && queueInfo.position <= 3 && (
                <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4" />
                    <span>{queueInfo.position - 1} patient(s) ahead of you</span>
                </div>
            )}

            {queueInfo.position > 3 && (
                <div className="flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>Please arrive on time for your slot</span>
                </div>
            )}

            {/* Slot Capacity Warning */}
            {queueInfo.totalInSlot >= 4 && (
                <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                    <div className="flex items-center gap-2 text-xs">
                        <Calendar className="h-3 w-3" />
                        <span>This time slot is filling up ({queueInfo.totalInSlot}/5 booked)</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QueuePosition;