"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  UserCircle,
  GraduationCap,
  Building2,
  BookOpen,
  Mail,
  Calendar,
  Phone,
  MapPin,
  FileText,
  BarChart3,
  CheckCircle2,
  XCircle,
  ClipboardList,
} from "lucide-react"

export function ProfilePage() {
  const { data: session } = useSession()
  const role = (session?.user as any)?.role

  const [profileData, setProfileData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          setProfileData(data)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || ""

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const student = profileData?.student
  const faculty = profileData?.faculty

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Avatar className="size-20 border-4 border-emerald-100">
              <AvatarFallback className="bg-emerald-600 text-white text-xl font-bold">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-900">{userName}</h2>
              <p className="text-sm text-gray-500">{userEmail}</p>

              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge
                  className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                  variant="outline"
                >
                  {role}
                </Badge>

                {student && (
                  <Badge variant="secondary" className="text-xs capitalize">
                    {student.status}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {role === "student" && student && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="size-4 text-emerald-600" />
                Academic Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <ProfileField
                icon={<BookOpen className="size-4" />}
                label="Enrollment No"
                value={student.enrollmentNo || "N/A"}
              />

              <ProfileField
                icon={<Building2 className="size-4" />}
                label="Department"
                value={student.department?.name || "N/A"}
              />

              <ProfileField
                icon={<FileText className="size-4" />}
                label="Program"
                value={student.program?.name || "N/A"}
              />

              <ProfileField
                icon={<Calendar className="size-4" />}
                label="Current Semester"
                value={`Semester ${student.semester || "N/A"}`}
              />

              <ProfileField
                icon={<Calendar className="size-4" />}
                label="Current Year"
                value={`Year ${student.year || "N/A"}`}
              />

              <ProfileField
                icon={<Calendar className="size-4" />}
                label="Admission Date"
                value={
                  student.admissionDate
                    ? new Date(student.admissionDate).toLocaleDateString()
                    : "N/A"
                }
              />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="size-4 text-emerald-600" />
                Attendance Summary
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <BarChart3 className="size-4" />
                    <p className="text-xs font-medium">Attendance %</p>
                  </div>
                  <p className="mt-2 text-3xl font-bold text-emerald-600">
                    {student.attendancePercentage || 0}%
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-blue-700">
                    <ClipboardList className="size-4" />
                    <p className="text-xs font-medium">Total Classes</p>
                  </div>
                  <p className="mt-2 text-3xl font-bold text-blue-600">
                    {student.totalClasses || 0}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <div className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="size-4" />
                    <p className="text-xs font-medium">Present Days</p>
                  </div>
                  <p className="mt-2 text-3xl font-bold text-green-600">
                    {student.presentDays || 0}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-4">
                  <div className="flex items-center gap-2 text-red-700">
                    <XCircle className="size-4" />
                    <p className="text-xs font-medium">Absent Days</p>
                  </div>
                  <p className="mt-2 text-3xl font-bold text-red-600">
                    {student.absentDays || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <UserCircle className="size-4 text-emerald-600" />
                Personal Information
              </CardTitle>
            </CardHeader>

            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ProfileField icon={<Mail className="size-4" />} label="Email" value={userEmail || "N/A"} />
              <ProfileField icon={<Phone className="size-4" />} label="Phone" value={student.phone || "N/A"} />
              <ProfileField icon={<MapPin className="size-4" />} label="Address" value={student.address || "N/A"} />
              <ProfileField icon={<UserCircle className="size-4" />} label="Gender" value={student.gender || "N/A"} />
              <ProfileField icon={<UserCircle className="size-4" />} label="Blood Group" value={student.bloodGroup || "N/A"} />

              {student.guardianName && (
                <ProfileField
                  icon={<UserCircle className="size-4" />}
                  label="Guardian"
                  value={`${student.guardianName} ${
                    student.guardianPhone ? `(${student.guardianPhone})` : ""
                  }`}
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {role === "faculty" && faculty && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="size-4 text-emerald-600" />
                Professional Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <ProfileField icon={<BookOpen className="size-4" />} label="Employee ID" value={faculty.employeeId || "N/A"} />
              <ProfileField icon={<Building2 className="size-4" />} label="Department" value={faculty.department?.name || "N/A"} />
              <ProfileField icon={<UserCircle className="size-4" />} label="Designation" value={faculty.designation || "N/A"} />
              <ProfileField icon={<BookOpen className="size-4" />} label="Specialization" value={faculty.specialization || "N/A"} />
              <ProfileField icon={<BookOpen className="size-4" />} label="Qualification" value={faculty.qualification || "N/A"} />
              <ProfileField icon={<Calendar className="size-4" />} label="Experience" value={`${faculty.experience || 0} years`} />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <UserCircle className="size-4 text-emerald-600" />
                Personal Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <ProfileField icon={<Mail className="size-4" />} label="Email" value={userEmail || "N/A"} />
              <ProfileField icon={<Phone className="size-4" />} label="Phone" value={faculty.phone || "N/A"} />
              <ProfileField icon={<MapPin className="size-4" />} label="Address" value={faculty.address || "N/A"} />
              <ProfileField icon={<UserCircle className="size-4" />} label="Gender" value={faculty.gender || "N/A"} />
            </CardContent>
          </Card>
        </div>
      )}

      {role === "admin" && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <UserCircle className="size-4 text-emerald-600" />
              Account Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            <ProfileField icon={<Mail className="size-4" />} label="Email" value={userEmail || "N/A"} />
            <ProfileField icon={<UserCircle className="size-4" />} label="Role" value="Administrator" />
            <ProfileField
              icon={<Calendar className="size-4" />}
              label="Unread Notifications"
              value={String(profileData?.unreadNotifications || 0)}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ProfileField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="text-gray-400">{icon}</span>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  )
}