import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const departmentId = searchParams.get("departmentId")
  const semester = searchParams.get("semester")
  const date = searchParams.get("date")

  if (!departmentId || !semester || !date) {
    return NextResponse.json(
      { error: "Department, semester and date are required" },
      { status: 400 }
    )
  }

  const selectedDate = new Date(date)

  const students = await db.student.findMany({
    where: {
      departmentId,
      semester: Number(semester),
      
    },
    include: {
      user: true,
      attendance: {
        where: {
          date: selectedDate,
        },
      },
    },
    orderBy: {
      enrollmentNo: "asc",
    },
  })

  const locked = students.some((student) => student.attendance.length > 0)

  const formattedStudents = students.map((student) => ({
    id: student.id,
    enrollmentNo: student.enrollmentNo,
    semester: student.semester,
    year: student.year,
    user: student.user,
    attendanceStatus: student.attendance[0]?.status || null,
  }))

  return NextResponse.json({
    students: formattedStudents,
    locked,
  })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== "faculty") {
    return NextResponse.json(
      { error: "Only faculty can submit attendance" },
      { status: 403 }
    )
  }

  const body = await req.json()
  const { date, records } = body

  if (!date || !records || records.length === 0) {
    return NextResponse.json(
      { error: "Date and attendance records are required" },
      { status: 400 }
    )
  }

  const userId = (session.user as any).id

  const faculty = await db.faculty.findUnique({
    where: { userId },
  })

  if (!faculty) {
    return NextResponse.json(
      { error: "Faculty profile not found" },
      { status: 404 }
    )
  }

  const selectedDate = new Date(date)

  const existing = await db.attendance.findFirst({
    where: {
      date: selectedDate,
      studentId: {
        in: records.map((r: any) => r.studentId),
      },
    },
  })

  if (existing) {
    return NextResponse.json(
      { error: "Attendance already submitted for this date. It is locked." },
      { status: 409 }
    )
  }

  await db.attendance.createMany({
    data: records.map((record: any) => ({
      studentId: record.studentId,
      facultyId: faculty.id,
      date: selectedDate,
      status: record.status,
    })),
  })

  return NextResponse.json({
    message: "Attendance submitted successfully",
  })
}