import bcrypt from 'bcryptjs';
import prisma from './lib/prisma';

async function main() {
  console.log('🌱 Seeding database...');

  const hash = (p: string) => bcrypt.hash(p, 10);

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@hms.com' },
    update: {},
    create: {
      email: 'admin@hms.com',
      passwordHash: await hash('admin123'),
      role: 'ADMIN',
    },
  });

  // Pharmacy
  await prisma.user.upsert({
    where: { email: 'pharmacy@hms.com' },
    update: {},
    create: {
      email: 'pharmacy@hms.com',
      passwordHash: await hash('pharmacy123'),
      role: 'PHARMACY',
    },
  });

  // Billing
  await prisma.user.upsert({
    where: { email: 'billing@hms.com' },
    update: {},
    create: {
      email: 'billing@hms.com',
      passwordHash: await hash('billing123'),
      role: 'BILLING',
    },
  });

  // Doctors
  const doctorData = [
    { email: 'sarah.johnson@hms.com', name: 'Dr. Sarah Johnson', department: 'Cardiology', specialty: 'Cardiologist' },
    { email: 'james.wilson@hms.com', name: 'Dr. James Wilson', department: 'Neurology', specialty: 'Neurologist' },
    { email: 'emily.chen@hms.com', name: 'Dr. Emily Chen', department: 'Pediatrics', specialty: 'Pediatrician' },
    { email: 'michael.brown@hms.com', name: 'Dr. Michael Brown', department: 'Orthopedics', specialty: 'Orthopedic Surgeon' },
    { email: 'lisa.patel@hms.com', name: 'Dr. Lisa Patel', department: 'Dermatology', specialty: 'Dermatologist' },
    { email: 'robert.kim@hms.com', name: 'Dr. Robert Kim', department: 'Oncology', specialty: 'Oncologist' },
    { email: 'maria.garcia@hms.com', name: 'Dr. Maria Garcia', department: 'Gynecology', specialty: 'Gynecologist' },
    { email: 'david.lee@hms.com', name: 'Dr. David Lee', department: 'Psychiatry', specialty: 'Psychiatrist' },
  ];

  const doctors = [];
  for (const d of doctorData) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        email: d.email,
        passwordHash: await hash('doctor123'),
        role: 'DOCTOR',
      },
    });
    const doctor = await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        name: d.name,
        department: d.department,
        specialty: d.specialty,
        phone: `555-${Math.floor(1000 + Math.random() * 9000)}`,
      },
    });
    doctors.push(doctor);
  }

  // Patients
  const patientData = [
    { email: 'john.smith@email.com', name: 'John Smith', dob: '1990-05-15', phone: '555-1001', bloodGroup: 'O+', address: '123 Main St, Dallas TX' },
    { email: 'jane.doe@email.com', name: 'Jane Doe', dob: '1985-08-22', phone: '555-1002', bloodGroup: 'A+', address: '456 Oak Ave, Frisco TX' },
    { email: 'bob.johnson@email.com', name: 'Bob Johnson', dob: '1978-03-10', phone: '555-1003', bloodGroup: 'B+', address: '789 Pine Rd, Plano TX' },
    { email: 'alice.williams@email.com', name: 'Alice Williams', dob: '1995-11-30', phone: '555-1004', bloodGroup: 'AB+', address: '321 Elm St, McKinney TX' },
    { email: 'charlie.brown@email.com', name: 'Charlie Brown', dob: '1982-07-18', phone: '555-1005', bloodGroup: 'O-', address: '654 Maple Dr, Allen TX' },
    { email: 'diana.prince@email.com', name: 'Diana Prince', dob: '1992-02-14', phone: '555-1006', bloodGroup: 'A-', address: '987 Cedar Ln, Garland TX' },
    { email: 'evan.rogers@email.com', name: 'Evan Rogers', dob: '1988-09-25', phone: '555-1007', bloodGroup: 'B-', address: '147 Birch Blvd, Irving TX' },
    { email: 'fiona.green@email.com', name: 'Fiona Green', dob: '1975-12-05', phone: '555-1008', bloodGroup: 'AB-', address: '258 Walnut Way, Carrollton TX' },
    { email: 'george.harris@email.com', name: 'George Harris', dob: '1993-04-20', phone: '555-1009', bloodGroup: 'O+', address: '369 Spruce St, Richardson TX' },
    { email: 'helen.troy@email.com', name: 'Helen Troy', dob: '1980-06-08', phone: '555-1010', bloodGroup: 'A+', address: '741 Ash Ave, Lewisville TX' },
  ];

  const patients = [];
  for (const p of patientData) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        email: p.email,
        passwordHash: await hash('patient123'),
        role: 'PATIENT',
      },
    });
    const patient = await prisma.patient.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        name: p.name,
        dob: new Date(p.dob),
        phone: p.phone,
        email: p.email,
        bloodGroup: p.bloodGroup,
        address: p.address,
      },
    });
    patients.push(patient);
  }

  // Appointments
  const now = new Date();
  const appointmentData = [
    { patientIdx: 0, doctorIdx: 0, daysFromNow: 1, status: 'BOOKED', reason: 'Chest pain evaluation' },
    { patientIdx: 1, doctorIdx: 1, daysFromNow: 2, status: 'BOOKED', reason: 'Headache and dizziness' },
    { patientIdx: 2, doctorIdx: 2, daysFromNow: 0, status: 'BOOKED', reason: 'Child annual checkup' },
    { patientIdx: 3, doctorIdx: 3, daysFromNow: 3, status: 'BOOKED', reason: 'Knee pain' },
    { patientIdx: 4, doctorIdx: 4, daysFromNow: -1, status: 'COMPLETED', reason: 'Skin rash' },
    { patientIdx: 5, doctorIdx: 5, daysFromNow: 4, status: 'BOOKED', reason: 'Cancer screening' },
    { patientIdx: 6, doctorIdx: 6, daysFromNow: -2, status: 'COMPLETED', reason: 'Regular checkup' },
    { patientIdx: 7, doctorIdx: 7, daysFromNow: 5, status: 'BOOKED', reason: 'Anxiety treatment' },
    { patientIdx: 8, doctorIdx: 0, daysFromNow: -3, status: 'COMPLETED', reason: 'Blood pressure followup' },
    { patientIdx: 9, doctorIdx: 1, daysFromNow: 6, status: 'BOOKED', reason: 'Migraine consultation' },
  ];

  for (const a of appointmentData) {
    const start = new Date(now);
    start.setDate(start.getDate() + a.daysFromNow);
    start.setHours(10, 0, 0, 0);
    const end = new Date(start);
    end.setMinutes(end.getMinutes() + 30);

    await prisma.appointment.create({
      data: {
        patientId: patients[a.patientIdx].id,
        doctorId: doctors[a.doctorIdx].id,
        startDateTime: start,
        endDateTime: end,
        status: a.status,
        reason: a.reason,
      },
    });
  }

  // Prescriptions
  await prisma.prescription.create({
    data: {
      patientId: patients[4].id,
      doctorId: doctors[4].id,
      itemsJson: JSON.stringify([
        { name: 'Hydrocortisone Cream', dosage: '1%', frequency: 'Twice daily', duration: '2 weeks' },
        { name: 'Cetirizine', dosage: '10mg', frequency: 'Once daily', duration: '1 month' },
      ]),
      notes: 'Apply cream to affected area. Avoid sun exposure.',
      status: 'SIGNED',
    },
  });

  await prisma.prescription.create({
    data: {
      patientId: patients[6].id,
      doctorId: doctors[6].id,
      itemsJson: JSON.stringify([
        { name: 'Folic Acid', dosage: '5mg', frequency: 'Once daily', duration: '3 months' },
        { name: 'Iron Supplement', dosage: '65mg', frequency: 'Twice daily', duration: '3 months' },
      ]),
      notes: 'Take with food to avoid stomach upset.',
      status: 'FULFILLED',
    },
  });

  await prisma.prescription.create({
    data: {
      patientId: patients[8].id,
      doctorId: doctors[0].id,
      itemsJson: JSON.stringify([
        { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: 'Ongoing' },
        { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing' },
      ]),
      notes: 'Monitor blood pressure weekly.',
      status: 'SIGNED',
    },
  });

  // Inventory
  await prisma.inventory.deleteMany({});
  await prisma.inventory.createMany({
    data: [
      { drugName: 'Aspirin', strength: '81mg', form: 'Tablet', lot: 'LOT001', expiry: new Date('2027-01-01'), qtyOnHand: 500, reorderLevel: 50, unitPrice: 0.5 },
      { drugName: 'Aspirin', strength: '500mg', form: 'Tablet', lot: 'LOT002', expiry: new Date('2027-01-01'), qtyOnHand: 300, reorderLevel: 40, unitPrice: 0.8 },
      { drugName: 'Amoxicillin', strength: '250mg', form: 'Capsule', lot: 'LOT003', expiry: new Date('2026-06-01'), qtyOnHand: 200, reorderLevel: 30, unitPrice: 1.2 },
      { drugName: 'Metformin', strength: '500mg', form: 'Tablet', lot: 'LOT004', expiry: new Date('2027-03-01'), qtyOnHand: 300, reorderLevel: 40, unitPrice: 0.8 },
      { drugName: 'Lisinopril', strength: '10mg', form: 'Tablet', lot: 'LOT005', expiry: new Date('2026-12-01'), qtyOnHand: 150, reorderLevel: 20, unitPrice: 1.5 },
      { drugName: 'Hydrocortisone Cream', strength: '1%', form: 'Cream', lot: 'LOT006', expiry: new Date('2027-06-01'), qtyOnHand: 80, reorderLevel: 15, unitPrice: 5.0 },
      { drugName: 'Cetirizine', strength: '10mg', form: 'Tablet', lot: 'LOT007', expiry: new Date('2027-01-01'), qtyOnHand: 250, reorderLevel: 30, unitPrice: 0.6 },
      { drugName: 'Folic Acid', strength: '5mg', form: 'Tablet', lot: 'LOT008', expiry: new Date('2027-09-01'), qtyOnHand: 400, reorderLevel: 50, unitPrice: 0.3 },
      { drugName: 'Ibuprofen', strength: '400mg', form: 'Tablet', lot: 'LOT009', expiry: new Date('2027-02-01'), qtyOnHand: 25, reorderLevel: 30, unitPrice: 0.7 },
      { drugName: 'Paracetamol', strength: '500mg', form: 'Tablet', lot: 'LOT010', expiry: new Date('2027-04-01'), qtyOnHand: 600, reorderLevel: 60, unitPrice: 0.4 },
    ],
  });

  // Invoices
  await prisma.invoice.create({
    data: {
      patientId: patients[4].id,
      itemsJson: JSON.stringify([
        { description: 'Consultation Fee', amount: 150 },
        { description: 'Skin Test', amount: 75 },
      ]),
      subtotal: 225,
      tax: 22.5,
      total: 247.5,
      status: 'PAID',
      paidAt: new Date(),
    },
  });

  await prisma.invoice.create({
    data: {
      patientId: patients[6].id,
      itemsJson: JSON.stringify([
        { description: 'Consultation Fee', amount: 120 },
        { description: 'Lab Tests', amount: 200 },
      ]),
      subtotal: 320,
      tax: 32,
      total: 352,
      status: 'SENT',
    },
  });

  await prisma.invoice.create({
    data: {
      patientId: patients[8].id,
      itemsJson: JSON.stringify([
        { description: 'Consultation Fee', amount: 150 },
        { description: 'ECG Test', amount: 100 },
        { description: 'Blood Panel', amount: 80 },
      ]),
      subtotal: 330,
      tax: 33,
      total: 363,
      status: 'PAID',
      paidAt: new Date(),
    },
  });

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Test accounts:');
  console.log('  Admin:    admin@hms.com / admin123');
  console.log('  Doctors:  sarah.johnson@hms.com / doctor123');
  console.log('            james.wilson@hms.com / doctor123');
  console.log('            emily.chen@hms.com / doctor123');
  console.log('  Pharmacy: pharmacy@hms.com / pharmacy123');
  console.log('  Billing:  billing@hms.com / billing123');
  console.log('  Patients: john.smith@email.com / patient123');
  console.log('            jane.doe@email.com / patient123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());