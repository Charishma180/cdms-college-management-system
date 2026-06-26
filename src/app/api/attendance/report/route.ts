import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const date = searchParams.get("date")
  const departmentId = searchParams.get("departmentId")
  const semester = searchParams.get("semester")

  if (!date) {
    return NextResponse.json({ error: "Date is required" }, { status: 400 })
  }

  const records = await db.attendance.findMany({
    where: {
      date: new Date(date),
      student: {
        ...(departmentId ? { departmentId } : {}),
        ...(semester ? { semester: Number(semester) } : {}),
      },
    },
    include: {
      student: {
        include: {
          user: true,
          department: true,
        },
      },
    },
    orderBy: {
      student: {
        enrollmentNo: "asc",
      },
    },
  })

  const report = records.map((record) => {
    const status = record.status.toLowerCase()
    const present = status === "present" ? 1 : 0
    const absent = status === "absent" ? 1 : 0
    const total = 1

    return {
      studentId: record.student.id,
      name: record.student.user.name,
      enrollmentNo: record.student.enrollmentNo,
      department: record.student.department?.name || "N/A",
      semester: record.student.semester,
      status,
      present,
      absent,
      total,
      percentage: Math.round((present / total) * 100),
    }
  })

  const totalStudents = report.length
  const presentStudents = report.filter((item) => item.status === "present").length
  const absentStudents = report.filter((item) => item.status === "absent").length
  const attendancePercentage =
    totalStudents > 0 ? Math.round((presentStudents / totalStudents) * 100) : 0

  return NextResponse.json({
    summary: {
      totalStudents,
      presentStudents,
      absentStudents,
      attendancePercentage,
    },
    report,
  })
}