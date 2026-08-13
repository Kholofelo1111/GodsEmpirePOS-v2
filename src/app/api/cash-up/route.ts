import { NextRequest, NextResponse } from "next/server";
import { getCashUpDay, getCashUpByCashier } from "@/lib/queries";
import { requireRole } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["owner", "manager"]);

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json(
        { error: "Date is required" },
        { status: 400 }
      );
    }

    // Validate YYYY-MM-DD before querying.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYY-MM-DD." },
        { status: 400 }
      );
    }

    const [cashUp, cashierBreakdown] = await Promise.all([
      getCashUpDay(date),
      getCashUpByCashier(date),
    ]);

    return NextResponse.json({
      ...cashUp,
      cashierBreakdown,
    });
  } catch (error: any) {
    console.error("Cash-up GET error:", error);

    if (error?.message?.startsWith("Forbidden:")) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: "Failed to load cash-up" },
      { status: 500 }
    );
  }
}
