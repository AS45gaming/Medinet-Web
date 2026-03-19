import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: './server/.env' });

const dbUrl = process.env.DATABASE_URL;

async function checkDoctors() {
    try {
        await mongoose.connect(dbUrl);
        console.log('🔗 Connected to DB');
        
        const db = mongoose.connection.db;
        const collection = db.collection('doctors');
        const count = await collection.countDocuments();
        console.log(`👨‍⚕️ DOCTORS_COUNT: ${count}`);
        
        if (count > 0) {
            const doctors = await collection.find({}).limit(10).toArray();
            doctors.forEach((d, i) => {
                console.log(`DOCTOR_${i}_ID: ${d._id}`);
                console.log(`DOCTOR_${i}_NAME: ${d.firstName} ${d.lastName}`);
                console.log(`DOCTOR_${i}_EMAIL: ${d.email}`);
            });
        }
    } catch (err) {
        console.error('❌ Error checking doctors:', err);
    }
}

async function checkBookings() {
    try {
        const db = mongoose.connection.db;
        const collection = db.collection('doctorbooking');
        const count = await collection.countDocuments();
        console.log(`📅 DOCTORBOOKING_COUNT: ${count}`);
        
        if (count > 0) {
            const bookings = await collection.find({}).limit(5).toArray();
            bookings.forEach((b, i) => {
                console.log(`BOOKING_${i}_ID: ${b._id}`);
                console.log(`BOOKING_${i}_DOCTOR_ID: ${b.doctor?.id}`);
                console.log(`BOOKING_${i}_DOCTOR_ID_TYPE: ${typeof b.doctor?.id}`);
                console.log(`BOOKING_${i}_STATUS: ${b.status}`);
            });
            
            const first = await collection.findOne();
            console.log('📋 First booking sample (doctor info):', first.doctor);
            
            const doctorIds = await collection.distinct('doctor.id');
            console.log('🔍 Distinct Doctor IDs in [doctorbooking]:', doctorIds);
        }
    } catch (err) {
        console.error('❌ Error checking bookings:', err);
    }
}

async function checkHospitalAppointments() {
    try {
        const db = mongoose.connection.db;
        const collection = db.collection('hospital_appointments');
        const count = await collection.countDocuments();
        console.log(`🏥 HOSPITAL_APPTS_COUNT: ${count}`);
        
        if (count > 0) {
            const appts = await collection.find({}).limit(5).toArray();
            appts.forEach((a, i) => {
                console.log(`APPT_${i}_ID: ${a._id}`);
                console.log(`APPT_${i}_DOCTOR_ID: ${a.doctor?.id}`);
                console.log(`APPT_${i}_DOCTOR_ID_TYPE: ${typeof a.doctor?.id}`);
                console.log(`APPT_${i}_STATUS: ${a.status}`);
            });
            
            const first = await collection.findOne();
            console.log('📋 First hospital appointment sample (doctor info):', first.doctor);
            
            const doctorIds = await collection.distinct('doctor.id');
            console.log('🔍 Distinct Doctor IDs in [hospital_appointments]:', doctorIds);
        }
    } catch (err) {
        console.error('❌ Error checking hospital appointments:', err);
    }
}

async function listCollections() {
    try {
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log('📚 Available Collections:', collections.map(c => c.name));
    } catch (err) {
        console.error('❌ Error listing collections:', err);
    }
}

async function runAllChecks() {
    try {
        console.log('🚀 Starting comprehensive database check...');
        console.log('📍 Connecting to:', dbUrl);
        
        await mongoose.connect(dbUrl);
        console.log('✅ Connected to DB');
        
        await listCollections();
        console.log('\n' + '='.repeat(50));
        
        await checkDoctors();
        console.log('\n' + '='.repeat(50));
        
        await checkBookings();
        console.log('\n' + '='.repeat(50));
        
        await checkHospitalAppointments();
        console.log('\n' + '='.repeat(50));
        
        console.log('✅ Database check completed successfully!');
        
        await mongoose.disconnect();
    } catch (err) {
        console.error('❌ Fatal error during database check:', err);
        try {
            await mongoose.disconnect();
        } catch (disconnectErr) {
            console.error('❌ Error disconnecting from DB:', disconnectErr);
        }
    }
}

runAllChecks();
