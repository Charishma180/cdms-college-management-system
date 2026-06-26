import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth-guard"

// UPDATE Notification
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth("admin")
  if (error) return error

  const { id } = await params
  const body = await req.json()

  const notification = await db.notification.update({
    where: { id },
    data: {
      title: body.title,
      message: body.message,
      type: body.type,
      targetRole: body.targetRole || null,
    },
  })

  return NextResponse.json(notification)
}

// DELETE Notification
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth("admin")
  if (error) return error

  const { id } = await params

  // Delete recipients first
  await db.notificationRecipient.deleteMany({
    where: {
      notificationId: id,
    },
  })

  // Delete notification
  await db.notification.delete({
    where: {
      id,
    },
  })

  return NextResponse.json({
    message: "Notification deleted successfully",
  })
}