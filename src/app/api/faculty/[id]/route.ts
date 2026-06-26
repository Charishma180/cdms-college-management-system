import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth-guard"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth("admin", "faculty")
  if (error) return error

  const { id } = await params

  const faculty = await db.faculty.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          avatar: true,
        },
      },
      department: {
        select: {
          id: true,
          name: true,
          code: true,
          hodId: true,
        },
      },
    },
  })

  if (!faculty) {
    return NextResponse.json(
      { error: "Faculty not found" },
      { status: 404 }
    )
  }

  return NextResponse.json({
    ...faculty,
    isHOD: faculty.department?.hodId === faculty.id,
  })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth("admin")
  if (error) return error

  const { id } = await params
  const body = await req.json()

  const data: any = {}

  const facultyFields = [
    "departmentId",
    "designation",
    "specialization",
    "qualification",
    "experience",
    "phone",
    "address",
    "gender",
    "status",
  ]

  for (const field of facultyFields) {
    if (body[field] !== undefined) {
      data[field] = body[field]
    }
  }

  if (body.dob) {
    data.dob = new Date(body.dob)
  }

  const existingFaculty = await db.faculty.findUnique({
    where: { id },
    include: {
      department: {
        select: {
          id: true,
          hodId: true,
        },
      },
    },
  })

  if (!existingFaculty) {
    return NextResponse.json(
      { error: "Faculty not found" },
      { status: 404 }
    )
  }

  const faculty = await db.faculty.update({
    where: { id },
    data,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
        },
      },
      department: {
        select: {
          id: true,
          name: true,
          code: true,
          hodId: true,
        },
      },
    },
  })

  if (body.name || body.email) {
    await db.user.update({
      where: { id: faculty.userId },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.email ? { email: body.email } : {}),
      },
    })
  }

  if (body.role === "HOD") {
    await db.department.update({
      where: {
        id: faculty.departmentId,
      },
      data: {
        hodId: faculty.id,
      },
    })
  }

  if (body.role === "Faculty") {
    const department = await db.department.findUnique({
      where: {
        id: faculty.departmentId,
      },
      select: {
        hodId: true,
      },
    })

    if (department?.hodId === faculty.id) {
      await db.department.update({
        where: {
          id: faculty.departmentId,
        },
        data: {
          hodId: null,
        },
      })
    }
  }

  const updatedFaculty = await db.faculty.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
        },
      },
      department: {
        select: {
          id: true,
          name: true,
          code: true,
          hodId: true,
        },
      },
    },
  })

  return NextResponse.json({
    ...updatedFaculty,
    isHOD: updatedFaculty?.department?.hodId === updatedFaculty?.id,
  })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth("admin")
  if (error) return error

  const { id } = await params

  const faculty = await db.faculty.findUnique({
    where: { id },
    include: {
      department: {
        select: {
          id: true,
          hodId: true,
        },
      },
    },
  })

  if (!faculty) {
    return NextResponse.json(
      { error: "Faculty not found" },
      { status: 404 }
    )
  }

  if (faculty.department?.hodId === faculty.id) {
    await db.department.update({
      where: {
        id: faculty.department.id,
      },
      data: {
        hodId: null,
      },
    })
  }

  await db.faculty.delete({
    where: { id },
  })

  await db.user.delete({
    where: { id: faculty.userId },
  })

  return NextResponse.json({
    message: "Faculty deleted",
  })
}