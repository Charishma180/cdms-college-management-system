"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Lock,
  TrendingUp,
} from "lucide-react"

type AttendanceStatus = "present" | "absent"

export function AttendancePage() {
  const { data: session } = useSession()
  const role = (session?.user as any)?.role

  if (role === "admin") return <AdminAttendanceView />
  if (role === "student") return <StudentAttendanceView />

  return <FacultyAttendanceView />
}

function FacultyAttendanceView() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [departments, setDepartments] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [departmentId, setDepartmentId] = useState("")
  const [semester, setSemester] = useState("1")
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({})
  const [locked, setLocked] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDepartments()
  }, [])

  const normalizeStatus = (status?: string): AttendanceStatus => {
    return status?.toLowerCase() === "absent" ? "absent" : "present"
  }

  const fetchDepartments = async () => {
    const res = await fetch("/api/departments")
    if (res.ok) setDepartments(await res.json())
  }

  const fetchStudents = async () => {
    if (!departmentId || !semester) {
      toast.error("Select department and semester")
      return
    }

    setLoading(true)
    setLocked(false)

    try {
      const res = await fetch(
        `/api/attendance?departmentId=${departmentId}&semester=${semester}&date=${date}`
      )
      const data = await res.json()

      if (res.ok) {
        setStudents(data.students || [])
        setLocked(data.locked || false)

        const existing: Record<string, AttendanceStatus> = {}
        data.students?.forEach((s: any) => {
          existing[s.id] = normalizeStatus(s.attendanceStatus)
        })
        setAttendance(existing)
      } else {
        setStudents([])
        setAttendance({})
        toast.error(data.error || "Failed to load students")
      }
    } catch {
      toast.error("Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  const markAttendance = (studentId: string, status: AttendanceStatus) => {
    if (locked) return
    setAttendance((prev) => ({ ...prev, [studentId]: status }))
  }

  const submitAttendance = async () => {
    if (locked) {
      toast.error("Attendance already submitted. Cannot modify.")
      return
    }

    if (students.length === 0) {
      toast.error("No students found")
      return
    }

    const records = students.map((student) => ({
      studentId: student.id,
      status: attendance[student.id] || "present",
    }))

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, departmentId, semester, records }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success("Attendance submitted successfully")
        setLocked(true)
      } else {
        toast.error(data.error || "Failed to submit attendance")
      }
    } catch {
      toast.error("Something went wrong")
    }
  }

  const presentCount = Object.values(attendance).filter((s) => s === "present").length
  const absentCount = Object.values(attendance).filter((s) => s === "absent").length

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Attendance</h2>
        <p className="text-sm text-gray-500">
          Mark daily student attendance. Once submitted, it will be locked.
        </p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="size-5 text-emerald-600" />
            Mark Attendance
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Semester</Label>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <SelectItem key={s} value={String(s)}>
                      Semester {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={fetchStudents} className="w-full bg-emerald-600 hover:bg-emerald-700">
                Load Students
              </Button>
            </div>
          </div>

          {locked && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
              <Lock className="size-4" />
              Attendance already submitted and locked for this date.
            </div>
          )}

          {students.length > 0 && (
            <div className="grid gap-3 md:grid-cols-3">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-2xl font-bold">{students.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Present</p>
                  <p className="text-2xl font-bold text-emerald-600">{presentCount}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Absent</p>
                  <p className="text-2xl font-bold text-red-600">{absentCount}</p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-gray-500">Loading students...</p>
            ) : students.length === 0 ? (
              <p className="text-sm text-gray-500">No students loaded.</p>
            ) : (
              students.map((student) => (
                <div
                  key={student.id}
                  className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-900">{student.user?.name}</p>
                    <p className="text-xs text-gray-500">{student.enrollmentNo}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      disabled={locked}
                      variant={attendance[student.id] === "present" ? "default" : "outline"}
                      className={
                        attendance[student.id] === "present"
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }
                      onClick={() => markAttendance(student.id, "present")}
                    >
                      <CheckCircle2 className="size-4" />
                      Present
                    </Button>

                    <Button
                      type="button"
                      disabled={locked}
                      variant={attendance[student.id] === "absent" ? "default" : "outline"}
                      className={
                        attendance[student.id] === "absent"
                          ? "bg-red-600 text-white hover:bg-red-700"
                          : "border-red-200 text-red-600 hover:bg-red-50"
                      }
                      onClick={() => markAttendance(student.id, "absent")}
                    >
                      <XCircle className="size-4" />
                      Absent
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {students.length > 0 && (
            <div className="flex justify-end">
              <Button disabled={locked} onClick={submitAttendance} className="bg-emerald-600 hover:bg-emerald-700">
                {locked ? "Attendance Locked" : "Submit Attendance"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function AdminAttendanceView() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [summary, setSummary] = useState<any>(null)
  const [report, setReport] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [departmentId, setDepartmentId] = useState("all")
  const [semester, setSemester] = useState("all")

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    const res = await fetch("/api/departments")
    if (res.ok) setDepartments(await res.json())
  }

  const fetchReport = async () => {
    let url = `/api/attendance/report?date=${date}`

    if (departmentId !== "all") {
      url += `&departmentId=${departmentId}`
    }

    if (semester !== "all") {
      url += `&semester=${semester}`
    }

    const res = await fetch(url)
    const data = await res.json()

    if (res.ok) {
      setSummary(data.summary)
      setReport(data.report || [])
    } else {
      toast.error(data.error || "Failed to load report")
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Attendance Reports</h2>
        <p className="text-sm text-gray-500">
          Generate attendance reports by date, department and semester.
        </p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5 space-y-5">
          <div className="grid gap-3 md:grid-cols-4">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger>
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((d: any) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    Semester {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button onClick={fetchReport} className="bg-emerald-600 hover:bg-emerald-700">
              View Report
            </Button>
          </div>

          {summary && (
            <div className="grid gap-3 md:grid-cols-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-2xl font-bold">{summary.totalStudents}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Present</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {summary.presentStudents}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Absent</p>
                  <p className="text-2xl font-bold text-red-600">
                    {summary.absentStudents}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Attendance %</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {summary.attendancePercentage}%
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="space-y-3">
            {report.length === 0 ? (
              <p className="text-sm text-gray-500">No report loaded.</p>
            ) : (
              report.map((item) => (
                <div key={item.studentId} className="rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.enrollmentNo}</p>
                    </div>

                    <Badge
                      className={
                        item.status === "present"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-6 text-sm text-gray-600">
                    <p>
                      Department: <span className="font-medium">{item.department}</span>
                    </p>
                    <p>
                      Semester: <span className="font-medium">{item.semester}</span>
                    </p>
                    <p>
                      Percentage: <span className="font-medium">{item.percentage}%</span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StudentAttendanceView() {
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyAttendance()
  }, [])

  const fetchMyAttendance = async () => {
    try {
      const res = await fetch("/api/attendance/my")
      if (res.ok) setSummary(await res.json())
    } catch {
      toast.error("Failed to load attendance")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-500">Loading attendance...</p>
      </div>
    )
  }

  const todayStatus = summary?.todayStatus || "Not Marked"
  const present = summary?.present || 0
  const absent = summary?.absent || 0
  const total = summary?.total || 0
  const percentage = summary?.percentage || 0

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">My Attendance</h2>
        <p className="text-sm text-gray-500">
          View your attendance status and overall percentage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-gray-500">Today&apos;s Status</p>
            <p
              className={`mt-2 text-2xl font-bold ${
                todayStatus.toLowerCase() === "present"
                  ? "text-emerald-600"
                  : todayStatus.toLowerCase() === "absent"
                  ? "text-red-600"
                  : "text-gray-700"
              }`}
            >
              {todayStatus}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-gray-500">Working Days</p>
            <p className="mt-2 text-2xl font-bold">{total}</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-gray-500">Attendance %</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {percentage}%
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="size-5 text-emerald-600" />
            Attendance Summary
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="h-3 w-full rounded-full bg-gray-100">
            <div
              className="h-3 rounded-full bg-emerald-500"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="font-medium text-emerald-600">Present: {present}</p>
            <p className="font-medium text-red-600">Absent: {absent}</p>
            <p className="font-medium text-gray-600">Total: {total}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}