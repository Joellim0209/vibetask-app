import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
    }

    const body = await request.json();
    const hasTitle = typeof body?.title === "string";
    const hasDescription =
      typeof body?.description === "string" || body?.description === null;
    const hasCompleted = typeof body?.completed === "boolean";

    if (!hasTitle && !hasDescription && !hasCompleted) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    const title = hasTitle ? body.title.trim() : null;
    if (hasTitle && !title) {
      return NextResponse.json(
        { error: "Task title cannot be empty." },
        { status: 400 }
      );
    }

    const description = hasDescription
      ? typeof body.description === "string" && body.description.trim().length > 0
        ? body.description.trim()
        : null
      : undefined;

    const sql = getSql();
    const existingRows = await sql`
      SELECT id, title, description, completed, created_at
      FROM tasks
      WHERE id = ${id}
    `;

    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const current = existingRows[0];
    const nextTitle = hasTitle ? title : current.title;
    const nextDescription = hasDescription ? description : current.description;
    const nextCompleted = hasCompleted ? body.completed : current.completed;

    const updatedRows = await sql`
      UPDATE tasks
      SET title = ${nextTitle},
          description = ${nextDescription},
          completed = ${nextCompleted}
      WHERE id = ${id}
      RETURNING id, title, description, completed, created_at
    `;

    return NextResponse.json({ task: updatedRows[0] }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/tasks/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update task." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
    }

    const sql = getSql();
    const deletedRows = await sql`
      DELETE FROM tasks
      WHERE id = ${id}
      RETURNING id
    `;

    if (deletedRows.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete task." },
      { status: 500 }
    );
  }
}
