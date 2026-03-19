import React from 'react';
import { Calendar, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { Appointment } from '../pharmacy/hospitals-details/apollo/DD-appointment';

interface AppointmentStatsProps {
    appointments: Appointment[];
}

const AppointmentStats: React.FC<AppointmentStatsProps> = ({ appointments }) => {
    const stats = {
        total: appointments.length,
        confirmed: appointments.filter(apt => apt.status === 'confirmed').length,
        pending: appointments.filter(apt => apt.status === 'pending').length,
        completed: appointments.filter(apt => apt.status === 'completed').length,
        cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
    };

    const statCards = [
        {
            label: 'Total',
            value: stats.total,
            icon: Calendar,
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-600',
            borderColor: 'border-blue-200'
        },
        {
            label: 'Confirmed',
            value: stats.confirmed,
            icon: CheckCircle,
            bgColor: 'bg-green-50',
            textColor: 'text-green-600',
            borderColor: 'border-green-200'
        },
        {
            label: 'Pending',
            value: stats.pending,
            icon: Clock,
            bgColor: 'bg-yellow-50',
            textColor: 'text-yellow-600',
            borderColor: 'border-yellow-200'
        },
        {
            label: 'Completed',
            value: stats.completed,
            icon: CheckCircle,
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-600',
            borderColor: 'border-blue-200'
        },
        {
            label: 'Cancelled',
            value: stats.cancelled,
            icon: XCircle,
            bgColor: 'bg-red-50',
            textColor: 'text-red-600',
            borderColor: 'border-red-200'
        }
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={index}
                        className={`${stat.bgColor} ${stat.borderColor} border-2 rounded-2xl p-4 text-center transition-all duration-200 hover:shadow-lg hover:scale-105`}
                    >
                        <div className={`${stat.textColor} text-4xl font-bold mb-2`}>
                            {stat.value}
                        </div>
                        <div className="text-sm font-medium text-gray-700 mb-2">
                            {stat.label}
                        </div>
                        <Icon className={`h-5 w-5 ${stat.textColor} mx-auto`} />
                    </div>
                );
            })}
        </div>
    );
};

export default AppointmentStats;