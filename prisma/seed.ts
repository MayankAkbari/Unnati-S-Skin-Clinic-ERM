import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Checking database seed status...');

  const existingUsersCount = await prisma.user.count();
  if (existingUsersCount > 0) {
    console.log('Database already contains records. Skipping duplicate seeding.');
    return;
  }

  console.log('Seeding Unnati\'S Skin Clinic ERM database with initial clinical data...');

  // 1. Seed Clinic Settings
  await prisma.clinicSetting.create({
    data: {
      name: "Unnati'S Skin Clinic ERM",
      logoUrl: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=180&q=80",
      address: "Plot 104, Medical Center Hub, Bandra West, Mumbai, Maharashtra 400050",
      phone: "+91 98200 12345 / +91 22 2640 8899",
      email: "care@unnatisskinclinic.com",
      gstNumber: "27AAACU1234F1Z8",
      defaultCurrency: "INR (₹)",
      termsAndConditions: "1. All consultation fees are non-refundable.\n2. Follow-up within 7 days is complimentary.\n3. Cosmetic laser and PRP procedures require signed informed consent.\n4. Subject to Mumbai Jurisdiction."
    }
  });

  // 2. Seed Users
  await Promise.all([
    prisma.user.create({
      data: {
        name: "Dr. Unnati Sharma (Director)",
        email: "superadmin@unnatisskinclinic.com",
        password: "hashed_password_super_secure_123",
        role: "SUPER_ADMIN",
        phone: "+91 98200 11111"
      }
    }),
    prisma.user.create({
      data: {
        name: "Siddharth Deshmukh (Admin)",
        email: "admin@unnatisskinclinic.com",
        password: "hashed_password_admin_123",
        role: "ADMIN",
        phone: "+91 98200 22222"
      }
    }),
    prisma.user.create({
      data: {
        name: "Dr. Rajesh Verma",
        email: "doctor@unnatisskinclinic.com",
        password: "hashed_password_doctor_123",
        role: "DOCTOR",
        phone: "+91 98200 33333"
      }
    }),
    prisma.user.create({
      data: {
        name: "Pooja Hegde (Front Desk)",
        email: "reception@unnatisskinclinic.com",
        password: "hashed_password_reception_123",
        role: "RECEPTIONIST",
        phone: "+91 98200 44444"
      }
    }),
    prisma.user.create({
      data: {
        name: "Ramesh Kumar (Accounts & Billing)",
        email: "billing@unnatisskinclinic.com",
        password: "hashed_password_billing_123",
        role: "BILLING_EXECUTIVE",
        phone: "+91 98200 55555"
      }
    }),
  ]);

  // 3. Seed Doctors
  const doctors = await Promise.all([
    prisma.doctor.create({
      data: {
        name: "Dr. Unnati Sharma",
        department: "Aesthetic & Laser Dermatology",
        qualification: "MBBS, MD (Dermatology), FAM (Germany)",
        registrationNo: "MHC-2012-48291",
        email: "dr.unnati@unnatisskinclinic.com",
        mobile: "+91 98200 11111",
        consultationFee: 1500.0,
        commissionPercentage: 20.0,
      }
    }),
    prisma.doctor.create({
      data: {
        name: "Dr. Rajesh Verma",
        department: "Clinical Dermatology & Trichology",
        qualification: "MBBS, MD (DVL), DNB (Skin & VD)",
        registrationNo: "MHC-2015-67123",
        email: "dr.rajesh@unnatisskinclinic.com",
        mobile: "+91 98200 33333",
        consultationFee: 1000.0,
        commissionPercentage: 15.0,
      }
    }),
    prisma.doctor.create({
      data: {
        name: "Dr. Priya Nair",
        department: "Pediatric & Cosmetic Dermatology",
        qualification: "MBBS, DVD (Mumbai), Fellowship in Aesthetics",
        registrationNo: "MHC-2018-88341",
        email: "dr.priya@unnatisskinclinic.com",
        mobile: "+91 98200 77777",
        consultationFee: 1200.0,
        commissionPercentage: 15.0,
      }
    }),
    prisma.doctor.create({
      data: {
        name: "Dr. Vikram Kapoor",
        department: "Dermatosurgery & Hair Restoration",
        qualification: "MBBS, MS (General Surgery), MCh (Plastic Surgery)",
        registrationNo: "MHC-2010-31902",
        email: "dr.vikram@unnatisskinclinic.com",
        mobile: "+91 98200 88888",
        consultationFee: 2000.0,
        commissionPercentage: 25.0,
      }
    }),
    prisma.doctor.create({
      data: {
        name: "Dr. Anjali Mehta",
        department: "Trichology & Laser Procedures",
        qualification: "MBBS, DDVL (AIMS)",
        registrationNo: "MHC-2020-99412",
        email: "dr.anjali@unnatisskinclinic.com",
        mobile: "+91 98200 99999",
        consultationFee: 800.0,
        commissionPercentage: 12.0,
      }
    }),
  ]);

  // 4. Seed Services
  const services = await Promise.all([
    prisma.service.create({
      data: {
        name: "Initial Dermatology Consultation",
        code: "SRV-CONS-01",
        category: "Consultation",
        unitPrice: 1500.0,
        gstPercentage: 0.0,
        description: "Comprehensive clinical examination, skin typing, and personalized prescription."
      }
    }),
    prisma.service.create({
      data: {
        name: "Follow-up Consultation (within 30 days)",
        code: "SRV-CONS-02",
        category: "Consultation",
        unitPrice: 800.0,
        gstPercentage: 0.0,
        description: "Review of treatment response and dosage titration."
      }
    }),
    prisma.service.create({
      data: {
        name: "Laser Hair Reduction - Full Face",
        code: "SRV-LSR-101",
        category: "Laser",
        unitPrice: 3500.0,
        gstPercentage: 18.0,
        description: "US-FDA approved Diode Laser treatment with contact cooling."
      }
    }),
    prisma.service.create({
      data: {
        name: "Chemical Peel - Salicylic Acid 30%",
        code: "SRV-PEEL-201",
        category: "Procedure",
        unitPrice: 2500.0,
        gstPercentage: 18.0,
        description: "Targeted exfoliation therapy for active acne and comedones."
      }
    }),
    prisma.service.create({
      data: {
        name: "PRP Facial Rejuvenation (Vampire Facial)",
        code: "SRV-AESTH-301",
        category: "Aesthetics",
        unitPrice: 6000.0,
        gstPercentage: 18.0,
        description: "Autologous platelet-rich plasma injection with microneedling for collagen induction."
      }
    }),
    prisma.service.create({
      data: {
        name: "Acne Scar Subcision + TCA Cross",
        code: "SRV-PROC-401",
        category: "Procedure",
        unitPrice: 4500.0,
        gstPercentage: 18.0,
        description: "Mechanical release of fibrous scar bands combined with chemical focal peeling."
      }
    }),
    prisma.service.create({
      data: {
        name: "HydraFacial MD - Signature Glass Skin",
        code: "SRV-AESTH-302",
        category: "Aesthetics",
        unitPrice: 5000.0,
        gstPercentage: 18.0,
        description: "3-step deep cleansing, extraction, and intense peptide hydration."
      }
    }),
    prisma.service.create({
      data: {
        name: "Q-Switched Nd:YAG Laser for Melasma",
        code: "SRV-LSR-102",
        category: "Laser",
        unitPrice: 4000.0,
        gstPercentage: 18.0,
        description: "Sub-cellular pigment shattering for stubborn facial hyperpigmentation."
      }
    }),
    prisma.service.create({
      data: {
        name: "Skin Tag & Wart Radiofrequency Cauterization",
        code: "SRV-PROC-402",
        category: "Procedure",
        unitPrice: 2000.0,
        gstPercentage: 18.0,
        description: "Painless excision of benign skin growths under topical anesthesia."
      }
    }),
    prisma.service.create({
      data: {
        name: "MNRF (Microneedling Radiofrequency)",
        code: "SRV-LSR-103",
        category: "Laser",
        unitPrice: 8500.0,
        gstPercentage: 18.0,
        description: "Deep fractional dermal remodeling for stretch marks, surgical scars, and skin laxity."
      }
    }),
    prisma.service.create({
      data: {
        name: "Botox Injection (Per Unit)",
        code: "SRV-AESTH-303",
        category: "Aesthetics",
        unitPrice: 350.0,
        gstPercentage: 18.0,
        description: "Allergan Botox for forehead lines, crow's feet, and masseter reduction."
      }
    }),
    prisma.service.create({
      data: {
        name: "Intralesional Steroid Injection (Alopecia Areata / Keloid)",
        code: "SRV-PROC-403",
        category: "Procedure",
        unitPrice: 1200.0,
        gstPercentage: 18.0,
        description: "Targeted anti-inflammatory steroid infiltration."
      }
    })
  ]);

  // 5. Seed Patients
  const patients = await Promise.all([
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-001",
        name: "Aarav Patel",
        age: 28,
        gender: "Male",
        dob: "1998-04-12",
        mobile: "9876543210",
        alternateMobile: "9876500001",
        email: "aarav.patel@gmail.com",
        address: "502, Sea Horizon Apt, Pali Hill, Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400050",
        bloodGroup: "O+",
        weight: 72,
        height: 175,
        bmi: 23.5,
        medicalNotes: "History of moderate cystic acne vulgaris. No known drug allergies."
      }
    }),
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-002",
        name: "Meera Joshi",
        age: 34,
        gender: "Female",
        dob: "1992-09-18",
        mobile: "9819012345",
        email: "meera.j@yahoo.co.in",
        address: "12, Shanti Kunj, Juhu Tara Road",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400049",
        bloodGroup: "B+",
        weight: 58,
        height: 162,
        bmi: 22.1,
        medicalNotes: "Complaining of post-pregnancy melasma on bilateral cheeks. Sensitive to topical retinoids."
      }
    }),
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-003",
        name: "Rohan Gupta",
        age: 42,
        gender: "Male",
        dob: "1984-01-25",
        mobile: "9821098765",
        email: "rohan.gupta@enterprise.com",
        address: "A-801, Oberoi Towers, Goregaon East",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400063",
        bloodGroup: "AB+",
        weight: 81,
        height: 178,
        bmi: 25.6,
        medicalNotes: "Norwood Grade 3 Androgenetic Alopecia. Undergoing monthly PRP therapy."
      }
    }),
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-004",
        name: "Simran Kaur",
        age: 26,
        gender: "Female",
        dob: "2000-07-09",
        mobile: "9930054321",
        email: "simran.kaur99@gmail.com",
        address: "Flat 4B, Linking Road, Khar West",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400052",
        bloodGroup: "A+",
        weight: 54,
        height: 166,
        bmi: 19.6,
        medicalNotes: "Undergoing full face laser hair reduction sessions (PCOS related hirsutism)."
      }
    }),
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-005",
        name: "Aditya Sharma",
        age: 31,
        gender: "Male",
        dob: "1995-11-30",
        mobile: "9867011223",
        email: "aditya.sharma@outlook.com",
        address: "301, Marine Drive Seaface",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400020",
        bloodGroup: "O-",
        weight: 76,
        height: 180,
        bmi: 23.5,
        medicalNotes: "Recurrent facial folliculitis and keloidal scar on right shoulder after gym injury."
      }
    }),
    prisma.patient.create({
      data: {
        patientId: "PAT-2026-006",
        name: "Divya Iyer",
        age: 39,
        gender: "Female",
        dob: "1987-03-14",
        mobile: "9833044556",
        email: "divya.iyer@fintech.in",
        address: "14-C, Hiranandani Gardens, Powai",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400076",
        bloodGroup: "B-",
        weight: 63,
        height: 164,
        bmi: 23.4,
        medicalNotes: "Seeking anti-aging consultation: forehead wrinkles and mild nasolabial folds."
      }
    }),
  ]);

  // 6. Seed Invoices
  const invoices = [
    {
      invoiceNumber: "INV-2026-1001",
      invoiceDate: "2026-07-17",
      invoiceTime: "10:30 AM",
      patientId: patients[0].id,
      doctorId: doctors[0].id,
      department: "Aesthetic Dermatology",
      consultationType: "Cosmetic Procedure",
      chiefComplaint: "Facial acne scars and post-inflammatory erythema",
      diagnosis: "Post-acne rolling and boxcar scars (Grade 3)",
      clinicalNotes: "Performed Salicylic Acid 30% chemical peel under sterile conditions. Patient tolerated procedure well with minimal frosting.",
      allergyNotes: "No drug allergy.",
      followUpDate: "2026-08-01",
      consultationCharges: 1500.0,
      procedureCharges: 2500.0,
      medicineCharges: 650.0,
      totalGst: 450.0,
      totalDiscount: 100.0,
      grandTotal: 5000.0,
      paidAmount: 5000.0,
      dueAmount: 0.0,
      paymentStatus: "PAID",
      items: [
        { serviceId: services[0].id, serviceName: "Initial Dermatology Consultation", quantity: 1, unitPrice: 1500.0, discount: 100.0, gst: 0.0, total: 1400.0 },
        { serviceId: services[3].id, serviceName: "Chemical Peel - Salicylic Acid 30%", quantity: 1, unitPrice: 2500.0, discount: 0.0, gst: 450.0, total: 2950.0 },
      ],
      medicines: [
        { medicineName: "Topical Azelaic Acid 20% Gel (Aziderm)", dosage: "Apply pea-sized amount at bedtime", frequency: "0-0-1", duration: "1 month", notes: "Use only after gentle cleanser" },
        { medicineName: "Broad Spectrum SPF 50+ Sunscreen Gel (UV Doux)", dosage: "Generous application every 3 hours", frequency: "1-1-0", duration: "Ongoing", notes: "Mandatory after chemical peel" },
      ],
      payments: [
        { receiptNumber: "RCP-2026-001", paymentMode: "UPI", amount: 5000.0, transactionRef: "UPI/319840192831/GPay/Aarav" }
      ]
    },
    {
      invoiceNumber: "INV-2026-1002",
      invoiceDate: "2026-07-17",
      invoiceTime: "11:15 AM",
      patientId: patients[1].id,
      doctorId: doctors[1].id,
      department: "Clinical Dermatology",
      consultationType: "Initial Consultation",
      chiefComplaint: "Dark patches on cheeks and bridge of nose for 6 months",
      diagnosis: "Epidermal and Dermal Melasma (Mixed type)",
      clinicalNotes: "Advised strictly avoiding direct afternoon sun. Initiated Q-switched laser protocol.",
      allergyNotes: "Sensitive to Retinol.",
      followUpDate: "2026-07-31",
      consultationCharges: 1000.0,
      procedureCharges: 4000.0,
      medicineCharges: 0.0,
      totalGst: 720.0,
      totalDiscount: 220.0,
      grandTotal: 5500.0,
      paidAmount: 5500.0,
      dueAmount: 0.0,
      paymentStatus: "PAID",
      items: [
        { serviceId: services[0].id, serviceName: "Initial Dermatology Consultation", quantity: 1, unitPrice: 1000.0, discount: 200.0, gst: 0.0, total: 800.0 },
        { serviceId: services[7].id, serviceName: "Q-Switched Nd:YAG Laser for Melasma", quantity: 1, unitPrice: 4000.0, discount: 20.0, gst: 720.0, total: 4700.0 },
      ],
      medicines: [
        { medicineName: "Tranexamic Acid 250mg + Glutathione Tab", dosage: "1 tablet after lunch", frequency: "0-1-0", duration: "30 days", notes: "Avoid if history of thrombosis" },
        { medicineName: "Kojic Acid + Arbutin Depigmenting Cream", dosage: "Thin layer on dark spots at night", frequency: "0-0-1", duration: "60 days", notes: "" }
      ],
      payments: [
        { receiptNumber: "RCP-2026-002", paymentMode: "CREDIT_CARD", amount: 5500.0, transactionRef: "CC/HDFC/9921/Auth4819" }
      ]
    },
    {
      invoiceNumber: "INV-2026-1003",
      invoiceDate: "2026-07-17",
      invoiceTime: "12:00 PM",
      patientId: patients[2].id,
      doctorId: doctors[3].id,
      department: "Trichology & Hair Restoration",
      consultationType: "Follow-up",
      chiefComplaint: "Excessive hair fall and thinning at crown region",
      diagnosis: "Androgenetic Alopecia Norwood Grade 3",
      clinicalNotes: "Session 4 of Autologous PRP Rejuvenation. Good density improvement noticed at frontal hairline.",
      allergyNotes: "None.",
      followUpDate: "2026-08-15",
      consultationCharges: 0.0,
      procedureCharges: 6000.0,
      medicineCharges: 0.0,
      totalGst: 1080.0,
      totalDiscount: 580.0,
      grandTotal: 6500.0,
      paidAmount: 3000.0,
      dueAmount: 3500.0,
      paymentStatus: "PARTIAL",
      items: [
        { serviceId: services[4].id, serviceName: "PRP Facial/Scalp Rejuvenation", quantity: 1, unitPrice: 6000.0, discount: 580.0, gst: 1080.0, total: 6500.0 },
      ],
      medicines: [
        { medicineName: "Minoxidil 5% + Finasteride 0.1% Topical Solution", dosage: "1ml on dry scalp using dropper", frequency: "1-0-1", duration: "3 months", notes: "Do not wash scalp for 4 hours post application" },
        { medicineName: "Biotin + Zinc + Amino Acids Hair Supplement", dosage: "1 capsule after breakfast", frequency: "1-0-0", duration: "90 days", notes: "" }
      ],
      payments: [
        { receiptNumber: "RCP-2026-003", paymentMode: "CASH", amount: 3000.0, transactionRef: "Cash Counter / Pooja" }
      ]
    },
    {
      invoiceNumber: "INV-2026-1004",
      invoiceDate: "2026-07-16",
      invoiceTime: "04:45 PM",
      patientId: patients[3].id,
      doctorId: doctors[0].id,
      department: "Laser Dermatology",
      consultationType: "Cosmetic Procedure",
      chiefComplaint: "Thick terminal hairs on chin and upper lip",
      diagnosis: "Hirsutism secondary to PCOS",
      clinicalNotes: "Conducted Diode Laser Hair Reduction Session 3 (Fluence 14 J/cm2, Pulse 30ms). Cooling gel applied.",
      allergyNotes: "None.",
      followUpDate: "2026-08-20",
      consultationCharges: 0.0,
      procedureCharges: 3500.0,
      medicineCharges: 0.0,
      totalGst: 630.0,
      totalDiscount: 0.0,
      grandTotal: 4130.0,
      paidAmount: 4130.0,
      dueAmount: 0.0,
      paymentStatus: "PAID",
      items: [
        { serviceId: services[2].id, serviceName: "Laser Hair Reduction - Full Face", quantity: 1, unitPrice: 3500.0, discount: 0.0, gst: 630.0, total: 4130.0 },
      ],
      medicines: [
        { medicineName: "Soothing Aloe Vera + Calamine Lotion", dosage: "Apply gently twice daily for 3 days post-laser", frequency: "1-0-1", duration: "3 days", notes: "" }
      ],
      payments: [
        { receiptNumber: "RCP-2026-004", paymentMode: "UPI", amount: 4130.0, transactionRef: "UPI/319712094182/PhonePe/Simran" }
      ]
    },
    {
      invoiceNumber: "INV-2026-1005",
      invoiceDate: "2026-07-16",
      invoiceTime: "02:15 PM",
      patientId: patients[4].id,
      doctorId: doctors[1].id,
      department: "Clinical Dermatology",
      consultationType: "Initial Consultation",
      chiefComplaint: "Painful nodular lesions on beard area and itchy shoulder scar",
      diagnosis: "Sycosis Barbae + Shoulder Keloid",
      clinicalNotes: "Injected Triamcinolone Acetonide 40mg/ml (0.5ml intralesional) into shoulder keloid. Prescribed oral antibiotics for beard folliculitis.",
      allergyNotes: "Penicillin allergy reported.",
      followUpDate: "2026-07-30",
      consultationCharges: 1000.0,
      procedureCharges: 1200.0,
      medicineCharges: 0.0,
      totalGst: 216.0,
      totalDiscount: 0.0,
      grandTotal: 2416.0,
      paidAmount: 2416.0,
      dueAmount: 0.0,
      paymentStatus: "PAID",
      items: [
        { serviceId: services[0].id, serviceName: "Initial Dermatology Consultation", quantity: 1, unitPrice: 1000.0, discount: 0.0, gst: 0.0, total: 1000.0 },
        { serviceId: services[11].id, serviceName: "Intralesional Steroid Injection (Keloid)", quantity: 1, unitPrice: 1200.0, discount: 0.0, gst: 216.0, total: 1416.0 },
      ],
      medicines: [
        { medicineName: "Tab Doxycycline 100mg", dosage: "1 tablet with full glass of water after dinner", frequency: "0-0-1", duration: "14 days", notes: "Do not lie down immediately after pill" },
        { medicineName: "Mupirocin 2% Antibiotic Ointment", dosage: "Apply on inflamed beard pustules", frequency: "1-0-1", duration: "10 days", notes: "" }
      ],
      payments: [
        { receiptNumber: "RCP-2026-005", paymentMode: "DEBIT_CARD", amount: 2416.0, transactionRef: "DC/ICICI/4412/Ref8821" }
      ]
    },
    {
      invoiceNumber: "INV-2026-1006",
      invoiceDate: "2026-07-15",
      invoiceTime: "05:30 PM",
      patientId: patients[5].id,
      doctorId: doctors[0].id,
      department: "Aesthetic Dermatology",
      consultationType: "Cosmetic Procedure",
      chiefComplaint: "Dynamic expression wrinkles on upper forehead and crow's feet",
      diagnosis: "Rhytids of upper facial third",
      clinicalNotes: "Administered 24 units of Allergan Botox (14 units Frontalis, 10 units Lateral Canthal lines). Patient counselled on aftercare.",
      allergyNotes: "None.",
      followUpDate: "2026-07-29",
      consultationCharges: 1500.0,
      procedureCharges: 8400.0,
      medicineCharges: 0.0,
      totalGst: 1512.0,
      totalDiscount: 412.0,
      grandTotal: 11000.0,
      paidAmount: 11000.0,
      dueAmount: 0.0,
      paymentStatus: "PAID",
      items: [
        { serviceId: services[0].id, serviceName: "Initial Dermatology Consultation", quantity: 1, unitPrice: 1500.0, discount: 412.0, gst: 0.0, total: 1088.0 },
        { serviceId: services[10].id, serviceName: "Botox Injection (24 Units @ Rs.350)", quantity: 24, unitPrice: 350.0, discount: 0.0, gst: 1512.0, total: 9912.0 },
      ],
      medicines: [
        { medicineName: "Arnica Montana Topical Gel", dosage: "Apply gently if mild injection point ecchymosis occurs", frequency: "1-0-1", duration: "3 days", notes: "Do not massage forehead for 6 hours" }
      ],
      payments: [
        { receiptNumber: "RCP-2026-006", paymentMode: "CREDIT_CARD", amount: 11000.0, transactionRef: "CC/AMEX/0019/Auth7712" }
      ]
    }
  ];

  for (const invData of invoices) {
    const { items, medicines, payments, ...invFields } = invData;
    await prisma.invoice.create({
      data: {
        ...invFields,
        items: {
          create: items
        },
        medicines: {
          create: medicines
        },
        payments: {
          create: payments
        }
      }
    });
  }

  // 7. Seed Audit Logs
  await prisma.auditLog.createMany({
    data: [
      { action: "SYSTEM_INITIALIZED", entity: "System", details: "Initial database seed completed for Unnati'S Skin Clinic ERM", userName: "System Seed", ipAddress: "127.0.0.1" },
      { action: "INVOICE_CREATED", entity: "Invoice", entityId: "INV-2026-1001", details: "Created OPD Billing Invoice for Aarav Patel (Grand Total: ₹5,000)", userName: "Dr. Unnati Sharma", ipAddress: "192.168.1.101" },
      { action: "PAYMENT_COLLECTED", entity: "PaymentReceipt", entityId: "RCP-2026-001", details: "Collected ₹5,000 via UPI for Invoice INV-2026-1001", userName: "Pooja Hegde", ipAddress: "192.168.1.104" },
      { action: "PATIENT_REGISTERED", entity: "Patient", entityId: "PAT-2026-006", details: "Registered new patient Divya Iyer (Age: 39)", userName: "Pooja Hegde", ipAddress: "192.168.1.104" },
    ]
  });

  console.log('Database seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
