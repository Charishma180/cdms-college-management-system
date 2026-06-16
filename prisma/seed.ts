import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create default admin user
  const hashedPassword = await bcrypt.hash("Admin123", 10)
  
  const admin = await prisma.user.upsert({
    where: { username: "Admin" },
    update: {},
    create: {
      username: "Admin",
      email: "admin@cdms.edu",
      password: hashedPassword,
      name: "Administrator",
      role: "admin",
      isActive: true,
    },
  })

  console.log("Default admin created:", admin.username)

  // Create sample departments
  const csDept = await prisma.department.upsert({
    where: { code: "CS" },
    update: {},
    create: {
      name: "Computer Science",
      code: "CS",
      description: "Department of Computer Science and Engineering",
    },
  })

  const ecDept = await prisma.department.upsert({
    where: { code: "EC" },
    update: {},
    create: {
      name: "Electronics & Communication",
      code: "EC",
      description: "Department of Electronics and Communication Engineering",
    },
  })

  const meDept = await prisma.department.upsert({
    where: { code: "ME" },
    update: {},
    create: {
      name: "Mechanical Engineering",
      code: "ME",
      description: "Department of Mechanical Engineering",
    },
  })

  const ceDept = await prisma.department.upsert({
    where: { code: "CE" },
    update: {},
    create: {
      name: "Civil Engineering",
      code: "CE",
      description: "Department of Civil Engineering",
    },
  })

  console.log("Departments created")

  // Create sample programs
  await prisma.program.upsert({
    where: { id: "prog-cs-btech" },
    update: {},
    create: {
      id: "prog-cs-btech",
      name: "B.Tech Computer Science",
      code: "BTCS",
      duration: 4,
      departmentId: csDept.id,
    },
  })

  await prisma.program.upsert({
    where: { id: "prog-ec-btech" },
    update: {},
    create: {
      id: "prog-ec-btech",
      name: "B.Tech Electronics & Communication",
      code: "BTEC",
      duration: 4,
      departmentId: ecDept.id,
    },
  })

  await prisma.program.upsert({
    where: { id: "prog-me-btech" },
    update: {},
    create: {
      id: "prog-me-btech",
      name: "B.Tech Mechanical Engineering",
      code: "BTME",
      duration: 4,
      departmentId: meDept.id,
    },
  })

  await prisma.program.upsert({
    where: { id: "prog-ce-btech" },
    update: {},
    create: {
      id: "prog-ce-btech",
      name: "B.Tech Civil Engineering",
      code: "BTCE",
      duration: 4,
      departmentId: ceDept.id,
    },
  })

  console.log("Programs created")

  // Create sample faculty users
  const facultyData = [
    { username: "dr.smith", name: "Dr. Sarah Smith", email: "sarah.smith@cdms.edu", deptId: csDept.id, empId: "FAC001", designation: "Professor", specialization: "Artificial Intelligence", qualification: "Ph.D Computer Science", exp: 15 },
    { username: "dr.johnson", name: "Dr. Robert Johnson", email: "robert.johnson@cdms.edu", deptId: csDept.id, empId: "FAC002", designation: "Associate Professor", specialization: "Data Science", qualification: "Ph.D Statistics", exp: 12 },
    { username: "dr.patel", name: "Dr. Anil Patel", email: "anil.patel@cdms.edu", deptId: ecDept.id, empId: "FAC003", designation: "Professor", specialization: "VLSI Design", qualification: "Ph.D Electronics", exp: 18 },
    { username: "dr.kumar", name: "Dr. Priya Kumar", email: "priya.kumar@cdms.edu", deptId: meDept.id, empId: "FAC004", designation: "Assistant Professor", specialization: "Thermodynamics", qualification: "Ph.D Mechanical", exp: 8 },
    { username: "dr.das", name: "Dr. Ravi Das", email: "ravi.das@cdms.edu", deptId: ceDept.id, empId: "FAC005", designation: "Associate Professor", specialization: "Structural Engineering", qualification: "Ph.D Civil Engineering", exp: 14 },
  ]

  for (const f of facultyData) {
    const hashedPw = await bcrypt.hash("Faculty123", 10)
    const user = await prisma.user.upsert({
      where: { username: f.username },
      update: {},
      create: {
        username: f.username,
        email: f.email,
        password: hashedPw,
        name: f.name,
        role: "faculty",
        isActive: true,
      },
    })

    await prisma.faculty.upsert({
      where: { employeeId: f.empId },
      update: {},
      create: {
        userId: user.id,
        employeeId: f.empId,
        departmentId: f.deptId,
        designation: f.designation,
        specialization: f.specialization,
        qualification: f.qualification,
        experience: f.exp,
      },
    })
  }

  console.log("Faculty created")

  // Create sample students
  const studentData = [
    { username: "john.doe", name: "John Doe", email: "john.doe@cdms.edu", enrollNo: "ENR2024001", deptId: csDept.id, semester: 3, year: 2, gender: "Male" },
    { username: "jane.wilson", name: "Jane Wilson", email: "jane.wilson@cdms.edu", enrollNo: "ENR2024002", deptId: csDept.id, semester: 3, year: 2, gender: "Female" },
    { username: "rahul.sharma", name: "Rahul Sharma", email: "rahul.sharma@cdms.edu", enrollNo: "ENR2024003", deptId: ecDept.id, semester: 5, year: 3, gender: "Male" },
    { username: "priya.singh", name: "Priya Singh", email: "priya.singh@cdms.edu", enrollNo: "ENR2024004", deptId: meDept.id, semester: 1, year: 1, gender: "Female" },
    { username: "amit.verma", name: "Amit Verma", email: "amit.verma@cdms.edu", enrollNo: "ENR2024005", deptId: ceDept.id, semester: 7, year: 4, gender: "Male" },
    { username: "sara.khan", name: "Sara Khan", email: "sara.khan@cdms.edu", enrollNo: "ENR2024006", deptId: csDept.id, semester: 1, year: 1, gender: "Female" },
    { username: "mike.chen", name: "Mike Chen", email: "mike.chen@cdms.edu", enrollNo: "ENR2023007", deptId: ecDept.id, semester: 7, year: 4, gender: "Male" },
    { username: "lisa.wang", name: "Lisa Wang", email: "lisa.wang@cdms.edu", enrollNo: "ENR2023008", deptId: meDept.id, semester: 5, year: 3, gender: "Female" },
  ]

  for (const s of studentData) {
    const hashedPw = await bcrypt.hash("Student123", 10)
    const user = await prisma.user.upsert({
      where: { username: s.username },
      update: {},
      create: {
        username: s.username,
        email: s.email,
        password: hashedPw,
        name: s.name,
        role: "student",
        isActive: true,
      },
    })

    await prisma.student.upsert({
      where: { enrollmentNo: s.enrollNo },
      update: {},
      create: {
        userId: user.id,
        enrollmentNo: s.enrollNo,
        departmentId: s.deptId,
        semester: s.semester,
        year: s.year,
        gender: s.gender,
      },
    })
  }

  console.log("Students created")

  // Create sample site settings
  const settings = [
    { key: "site_name", value: "CDMS - College Department Management System" },
    { key: "site_tagline", value: "Empowering Education Through Technology" },
    { key: "site_logo", value: "/logo.svg" },
    { key: "primary_color", value: "#2563eb" },
    { key: "contact_email", value: "info@cdms.edu" },
    { key: "contact_phone", value: "+91 123 456 7890" },
    { key: "address", value: "University Campus, Education City" },
  ]

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    })
  }

  console.log("Site settings created")

  // Create sample hero banners
  const bannerData = [
    { title: "Welcome to CDMS", subtitle: "College Department Management System - Streamlining Academic Administration", imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&h=400&fit=crop", isActive: true, order: 1 },
    { title: "Academic Excellence", subtitle: "Empowering students and faculty with cutting-edge management tools", imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=400&fit=crop", isActive: true, order: 2 },
    { title: "Innovation & Research", subtitle: "Fostering a culture of innovation and research excellence", imageUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=400&fit=crop", isActive: true, order: 3 },
  ]
  for (const b of bannerData) {
    await prisma.heroBanner.create({ data: b })
  }

  console.log("Hero banners created")

  // Create sample notifications
  const notificationData = [
    { title: "Welcome to CDMS", message: "Welcome to the College Department Management System. Please explore your dashboard.", type: "info", targetRole: null, createdBy: admin.id },
    { title: "Mid-Semester Examinations", message: "Mid-semester examinations will be conducted from March 15-22, 2025. Please prepare accordingly.", type: "urgent", targetRole: "student", createdBy: admin.id },
    { title: "Faculty Development Program", message: "A 3-day Faculty Development Program on AI in Education will be held from March 10-12, 2025.", type: "event", targetRole: "faculty", createdBy: admin.id },
    { title: "System Maintenance", message: "The system will undergo maintenance on March 5, 2025 from 2:00 AM to 6:00 AM.", type: "warning", targetRole: null, createdBy: admin.id },
  ]

  for (const n of notificationData) {
    const notification = await prisma.notification.create({ data: n })
    
    // Assign to all relevant users
    const users = n.targetRole 
      ? await prisma.user.findMany({ where: { role: n.targetRole, isActive: true } })
      : await prisma.user.findMany({ where: { isActive: true } })
    
    for (const u of users) {
      await prisma.notificationRecipient.create({
        data: { notificationId: notification.id, userId: u.id },
      })
    }
  }

  console.log("Notifications created")
  console.log("\n✅ Seed completed successfully!")
  console.log("\nDefault credentials:")
  console.log("  Admin:    Admin / Admin123")
  console.log("  Faculty:  dr.smith / Faculty123")
  console.log("  Student:  john.doe / Student123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
