import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, sales } from "@/db/schema";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { requireRole } from "@/lib/auth";

function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET(req: NextRequest) {
  try {
    await requireRole(["owner", "manager"]);

    const staff = await db
      .select({
        id: users.id,
        username: users.username,
        fullName: users.fullName,
        displayName: users.displayName,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        sql`${users.role} IN ('cashier', 'manager')`
      )
      .orderBy(desc(users.createdAt));

    const { searchParams } = new URL(req.url);
    const selectedDate = searchParams.get("date");

    const dateStart = selectedDate
      ? new Date(`${selectedDate}T00:00:00`)
      : todayStart();

    const dateEnd = selectedDate
      ? new Date(`${selectedDate}T23:59:59.999`)
      : new Date();

    const today = dateStart;

    const performance = await Promise.all(
      staff.map(async (member) => {
        const [allTime] = await db
          .select({
            salesCount: sql<number>`count(*)::int`,
            salesValue: sql<string>`coalesce(sum(${sales.total}), 0)`,
          })
          .from(sales)
          .where(eq(sales.userId, member.id));

        const [todayStats] = await db
          .select({
            salesCount: sql<number>`count(*)::int`,
            salesValue: sql<string>`coalesce(sum(${sales.total}), 0)`,
          })
          .from(sales)
          .where(
            and(
              eq(sales.userId, member.id),
              gte(sales.createdAt, today),
              lte(sales.createdAt, dateEnd)
            )
          );

        return {
          ...member,
          performance: {
            totalSales: Number(allTime?.salesCount ?? 0),
            totalRevenue: Number(allTime?.salesValue ?? 0),
            todaySales: Number(todayStats?.salesCount ?? 0),
            todayRevenue: Number(todayStats?.salesValue ?? 0),
          },
        };
      })
    );

    return NextResponse.json(performance);
  } catch (error: any) {
    console.error("Staff GET error:", error);

    if (error?.message?.startsWith("Forbidden:")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to load staff" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["owner"]);

    const body = await req.json();

    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");
    const fullName = String(body.fullName ?? "").trim();
    const displayName = String(body.displayName ?? "").trim();
    const role = body.role === "manager" ? "manager" : "cashier";

    if (!username || !password || !fullName) {
      return NextResponse.json(
        { error: "Username, password and full name are required" },
        { status: 400 }
      );
    }

    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    const [created] = await db
      .insert(users)
      .values({
        username,
        password: hashedPassword,
        fullName,
        displayName: displayName || null,
        role,
        isActive: true,
      })
      .returning({
        id: users.id,
        username: users.username,
        fullName: users.fullName,
        displayName: users.displayName,
        role: users.role,
        isActive: users.isActive,
      });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    console.error("Staff POST error:", error);

    if (error?.message?.startsWith("Forbidden:")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (error?.code === "23505") {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: error?.message ?? "Failed to create staff member" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["owner"]);

    const body = await req.json();
    const id = Number(body.id);

    if (!id) {
      return NextResponse.json(
        { error: "Staff ID is required" },
        { status: 400 }
      );
    }

    const updates: Record<string, any> = {};

    if (body.fullName !== undefined) {
      updates.fullName = String(body.fullName).trim();
    }

    if (body.displayName !== undefined) {
      updates.displayName =
        String(body.displayName).trim() || null;
    }

    if (body.isActive !== undefined) {
      updates.isActive = Boolean(body.isActive);
    }

    if (body.password) {
      const bcrypt = await import("bcryptjs");
      updates.password = await bcrypt.hash(
        String(body.password),
        10
      );
    }

    updates.updatedAt = new Date();

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(
        and(
          eq(users.id, id),
          sql`${users.role} IN ('cashier', 'manager')`
        )
      )
      .returning({
        id: users.id,
        username: users.username,
        fullName: users.fullName,
        displayName: users.displayName,
        role: users.role,
        isActive: users.isActive,
      });

    if (!updated) {
      return NextResponse.json(
        { error: "Staff member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Staff PUT error:", error);

    if (error?.message?.startsWith("Forbidden:")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to update staff member" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireRole(["owner"]);

    const body = await req.json();
    const id = Number(body.id);

    if (!id || typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { error: "Staff ID and isActive are required" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(users)
      .set({
        isActive: body.isActive,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(users.id, id),
          sql`${users.role} IN ('cashier', 'manager')`
        )
      )
      .returning({
        id: users.id,
        username: users.username,
        fullName: users.fullName,
        displayName: users.displayName,
        role: users.role,
        isActive: users.isActive,
      });

    if (!updated) {
      return NextResponse.json(
        { error: "Staff member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Staff PATCH error:", error);

    if (error?.message?.startsWith("Forbidden:")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to update staff status" },
      { status: 500 }
    );
  }
}
