import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import {
  hasValidationErrors,
  parsePositiveNoteId,
  validateNoteInput,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const NOTE_COLUMNS =
  "id, author, content, is_done, created_date_vn, created_at";

async function parseJsonBody(
  request: NextRequest
): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * GET /api/notes: Đọc danh sách ghi chú từ bảng cloud_notes (mới nhất trước).
 */
export async function GET() {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cloud_notes")
      .select(NOTE_COLUMNS)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Không thể tải danh sách ghi chú từ cơ sở dữ liệu." },
        { status: 500 }
      );
    }

    return NextResponse.json({ notes: data ?? [] }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi máy chủ khi tải ghi chú.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/notes: Validate ở Server và ghi vào Supabase, trả HTTP 201.
 */
export async function POST(request: NextRequest) {
  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên phải là JSON hợp lệ." },
      { status: 400 }
    );
  }

  const errors = validateNoteInput(body.author, body.content);
  if (hasValidationErrors(errors)) {
    return NextResponse.json(
      {
        error: errors.author || errors.content || "Dữ liệu ghi chú không hợp lệ.",
        errors,
      },
      { status: 400 }
    );
  }

  const author = String(body.author).trim();
  const content = String(body.content).trim();

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cloud_notes")
      .insert({ author, content })
      .select(NOTE_COLUMNS)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Không thể lưu ghi chú vào cơ sở dữ liệu." },
        { status: 500 }
      );
    }

    return NextResponse.json({ note: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi máy chủ khi lưu ghi chú.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PATCH /api/notes: Cập nhật trạng thái is_done hoặc nội dung author/content theo id.
 */
export async function PATCH(request: NextRequest) {
  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên phải là JSON hợp lệ." },
      { status: 400 }
    );
  }

  const id = parsePositiveNoteId(body.id);
  if (!id) {
    return NextResponse.json(
      { error: "Thiếu hoặc sai định dạng id ghi chú." },
      { status: 400 }
    );
  }

  const updates: { is_done?: boolean; author?: string; content?: string } = {};

  if (body.is_done !== undefined) {
    if (typeof body.is_done !== "boolean") {
      return NextResponse.json(
        { error: "Trường is_done phải là giá trị boolean." },
        { status: 400 }
      );
    }
    updates.is_done = body.is_done;
  }

  if (body.author !== undefined || body.content !== undefined) {
    const errors = validateNoteInput(body.author, body.content);
    if (hasValidationErrors(errors)) {
      return NextResponse.json(
        {
          error:
            errors.author || errors.content || "Dữ liệu cập nhật không hợp lệ.",
          errors,
        },
        { status: 400 }
      );
    }
    updates.author = String(body.author).trim();
    updates.content = String(body.content).trim();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "Không có dữ liệu hợp lệ để cập nhật." },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cloud_notes")
      .update(updates)
      .eq("id", id)
      .select(NOTE_COLUMNS)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Không thể cập nhật ghi chú trên cơ sở dữ liệu." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Không tìm thấy ghi chú cần cập nhật." },
        { status: 404 }
      );
    }

    return NextResponse.json({ note: data }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi máy chủ khi cập nhật ghi chú.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * DELETE /api/notes: Xóa ghi chú theo id (query ?id= hoặc JSON body { id }).
 */
export async function DELETE(request: NextRequest) {
  const queryId = request.nextUrl.searchParams.get("id");
  const body = queryId ? null : await parseJsonBody(request);
  const id = parsePositiveNoteId(queryId ?? body?.id);

  if (!id) {
    return NextResponse.json(
      { error: "Thiếu hoặc sai định dạng id ghi chú cần xóa." },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cloud_notes")
      .delete()
      .eq("id", id)
      .select(NOTE_COLUMNS)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Không thể xóa ghi chú khỏi cơ sở dữ liệu." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Không tìm thấy ghi chú cần xóa." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: data.id, note: data }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi máy chủ khi xóa ghi chú.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
