import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  const authorization = request.headers.get("Authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!authorization || !supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "Unauthorized or server is not configured" }, 401);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser();
  if (authError || !authData.user) return jsonResponse({ error: "Unauthorized" }, 401);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body" }, 400);
  }

  const action = body.action;
  const targetUserId = typeof body.targetUserId === "string" ? body.targetUserId : "";

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  if (action === "delete-own-account") {
    const schoolId = typeof body.schoolId === "string" ? body.schoolId : "";
    const reason = typeof body.reason === "string" ? body.reason : "";
    const details = body.details === undefined ? "" : body.details;
    const confirmName = typeof body.confirmName === "string" ? body.confirmName : "";
    const validReasons = [
      "missing_features",
      "difficult_to_use",
      "infrequent_use",
      "switched_service",
      "organization_closed",
      "other",
    ];
    if (!schoolId) return jsonResponse({ error: "schoolId is required" }, 400);
    if (!validReasons.includes(reason)) return jsonResponse({ error: "退会理由を選択してください。" }, 400);
    if (typeof details !== "string" || details.length > 1000) {
      return jsonResponse({ error: "補足は1000文字以内で入力してください。" }, 400);
    }

    const { data: memberships, error: membershipsError } = await serviceClient
      .from("school_memberships")
      .select("school_id, full_name, is_admin")
      .eq("user_id", authData.user.id);
    if (membershipsError) {
      console.error("Could not load memberships for account deletion.", membershipsError);
      return jsonResponse({ error: "所属団体を確認できませんでした。" }, 500);
    }
    const userMemberships = memberships || [];
    const activeMembership = userMemberships.find((membership) => membership.school_id === schoolId);
    if (!activeMembership?.is_admin) {
      return jsonResponse({ error: "管理者権限のある団体から削除手続きを行ってください。" }, 403);
    }
    if (confirmName !== activeMembership.full_name) {
      return jsonResponse({ error: "確認のため入力された氏名が一致しません。" }, 400);
    }

    const schoolIds = userMemberships.map((membership) => membership.school_id);
    const { data: adminMemberships, error: adminsError } = await serviceClient
      .from("school_memberships")
      .select("user_id, school_id")
      .in("school_id", schoolIds)
      .eq("is_admin", true);
    if (adminsError) {
      console.error("Could not verify remaining administrators before account deletion.", adminsError);
      return jsonResponse({ error: "各団体の管理者を確認できませんでした。" }, 500);
    }
    const adminCounts = new Map<string, number>();
    for (const membership of adminMemberships || []) {
      adminCounts.set(membership.school_id, (adminCounts.get(membership.school_id) || 0) + 1);
    }
    if (userMemberships.some((membership) => membership.is_admin && (adminCounts.get(membership.school_id) || 0) < 2)) {
      return jsonResponse({ error: "管理者があなた一人の団体があります。別の管理者を設定してから削除してください。" }, 409);
    }

    const { data: feedback, error: feedbackError } = await serviceClient
      .from("account_deletion_feedback")
      .insert({ reason, details: details.trim() })
      .select("id")
      .single();
    if (feedbackError || !feedback) {
      if (feedbackError) console.error("Could not save account deletion feedback.", feedbackError);
      return jsonResponse({ error: "退会理由を保存できなかったため、アカウントを削除できませんでした。" }, 500);
    }

    const { error: deleteError } = await serviceClient.auth.admin.deleteUser(authData.user.id);
    if (deleteError) {
      console.error("Could not delete the authenticated account.", deleteError);
      const { error: feedbackCleanupError } = await serviceClient
        .from("account_deletion_feedback")
        .delete()
        .eq("id", feedback.id);
      if (feedbackCleanupError) console.error("Could not remove feedback for a failed account deletion.", feedbackCleanupError);
      return jsonResponse({ error: "アカウントを削除できませんでした。時間をおいて再度お試しください。" }, 500);
    }
    return jsonResponse({ ok: true });
  }
  if (action === "update-self") {
    const schoolId = typeof body.schoolId === "string" ? body.schoolId : "";
    if (!schoolId) return jsonResponse({ error: "schoolId is required" }, 400);
    const { data: membership, error: membershipError } = await serviceClient
      .from("school_memberships")
      .select("user_id, school_id")
      .eq("user_id", authData.user.id)
      .eq("school_id", schoolId)
      .maybeSingle();
    if (membershipError) {
      console.error("Could not load the acting member profile.", membershipError);
      return jsonResponse({ error: "Could not load profile" }, 500);
    }
    if (!membership) return jsonResponse({ error: "Profile not found" }, 404);

    const updates: Record<string, unknown> = {};
    if (typeof body.fullName === "string") {
      const fullName = body.fullName.trim();
      if (!fullName) return jsonResponse({ error: "Name is required" }, 400);
      updates.full_name = fullName;
    }
    if (typeof body.part === "string") updates.part = body.part.trim() || null;
    if (Object.hasOwn(body, "grade")) {
      const grade = body.grade === null || body.grade === "" ? null : Number(body.grade);
      if (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 3)) {
        return jsonResponse({ error: "Grade must be between 1 and 3" }, 400);
      }
      updates.grade = grade;
      updates.grade_as_of = grade === null ? null : new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    }
    if (!Object.keys(updates).length) return jsonResponse({ error: "No profile changes provided" }, 400);

    const { error } = await serviceClient
      .from("school_memberships")
      .update(updates)
      .eq("user_id", authData.user.id)
      .eq("school_id", schoolId);
    if (error) {
      console.error("Could not update the acting member profile.", error);
      return jsonResponse({ error: "Could not update profile" }, 500);
    }
    return jsonResponse({ ok: true });
  }
  if (!targetUserId) return jsonResponse({ error: "targetUserId is required" }, 400);

  // A user can belong to several organizations, so the acting organization must be
  // identified explicitly. Older clients that omit schoolId still work when the
  // user belongs to exactly one organization.
  const requestedSchoolId = typeof body.schoolId === "string" ? body.schoolId : "";
  let actorQuery = serviceClient
    .from("school_memberships")
    .select("school_id, is_admin")
    .eq("user_id", authData.user.id);
  if (requestedSchoolId) actorQuery = actorQuery.eq("school_id", requestedSchoolId);
  const { data: actorRows, error: actorError } = await actorQuery;
  if (actorError) {
    console.error("Could not load the acting profile.", actorError);
    return jsonResponse({ error: "Could not verify administrator" }, 500);
  }
  if (!requestedSchoolId && (actorRows?.length || 0) > 1) {
    return jsonResponse({ error: "schoolId is required" }, 400);
  }
  const actor = actorRows?.[0];
  if (!actor?.is_admin) return jsonResponse({ error: "Administrator permission required" }, 403);

  const { data: target, error: targetError } = await serviceClient
    .from("school_memberships")
    .select("user_id, school_id, is_admin")
    .eq("user_id", targetUserId)
    .eq("school_id", actor.school_id)
    .maybeSingle();
  if (targetError) {
    console.error("Could not load the target profile.", targetError);
    return jsonResponse({ error: "Could not load member" }, 500);
  }
  if (!target) return jsonResponse({ error: "Member not found in your organization" }, 404);

  if (action === "update") {
    const updates: Record<string, unknown> = {};
    if (typeof body.fullName === "string") {
      const fullName = body.fullName.trim();
      if (!fullName) return jsonResponse({ error: "Name is required" }, 400);
      updates.full_name = fullName;
    }
    if (typeof body.part === "string") updates.part = body.part.trim() || null;
    if (Object.hasOwn(body, "grade")) {
      const grade = body.grade === null || body.grade === "" ? null : Number(body.grade);
      if (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 3)) {
        return jsonResponse({ error: "Grade must be between 1 and 3" }, 400);
      }
      updates.grade = grade;
      updates.grade_as_of = grade === null ? null : new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    }
    if (typeof body.isAdmin === "boolean") {
      if (target.is_admin && !body.isAdmin) {
        const { count, error: countError } = await serviceClient
          .from("school_memberships")
          .select("user_id", { count: "exact", head: true })
          .eq("school_id", actor.school_id)
          .eq("is_admin", true);
        if (countError) {
          console.error("Could not count organization admins.", countError);
          return jsonResponse({ error: "Could not verify organization administrators" }, 500);
        }
        if ((count || 0) <= 1) return jsonResponse({ error: "The last administrator cannot be demoted" }, 400);
      }
      updates.is_admin = body.isAdmin;
    }
    if (!Object.keys(updates).length) return jsonResponse({ error: "No profile changes provided" }, 400);

    const { error } = await serviceClient
      .from("school_memberships")
      .update(updates)
      .eq("user_id", target.user_id)
      .eq("school_id", actor.school_id);
    if (error) {
      console.error("Could not update the member profile.", error);
      return jsonResponse({ error: "Could not update member" }, 500);
    }
    return jsonResponse({ ok: true });
  }

  if (action === "delete") {
    if (target.user_id === authData.user.id) {
      return jsonResponse({ error: "You cannot delete your own account here" }, 400);
    }
    if (target.is_admin) {
      const { count, error: countError } = await serviceClient
        .from("school_memberships")
        .select("user_id", { count: "exact", head: true })
        .eq("school_id", actor.school_id)
        .eq("is_admin", true);
      if (countError) {
        console.error("Could not count organization admins.", countError);
        return jsonResponse({ error: "Could not verify organization administrators" }, 500);
      }
      if ((count || 0) <= 1) return jsonResponse({ error: "The last administrator cannot be deleted" }, 400);
    }

    const { error: membershipDeleteError } = await serviceClient
      .from("school_memberships")
      .delete()
      .eq("user_id", target.user_id)
      .eq("school_id", actor.school_id);
    if (membershipDeleteError) {
      console.error("Could not remove the organization membership.", membershipDeleteError);
      return jsonResponse({ error: "Could not remove member from organization" }, 500);
    }

    const { count, error: membershipCountError } = await serviceClient
      .from("school_memberships")
      .select("school_id", { count: "exact", head: true })
      .eq("user_id", target.user_id);
    if (membershipCountError) {
      console.error("Could not count remaining memberships.", membershipCountError);
      return jsonResponse({ error: "Membership removed, but account status could not be verified" }, 500);
    }
    if ((count || 0) > 0) return jsonResponse({ ok: true, accountDeleted: false });

    const { error } = await serviceClient.auth.admin.deleteUser(target.user_id);
    if (error) {
      console.error("Could not delete the Auth user.", error);
      return jsonResponse({ error: "Could not delete member account" }, 500);
    }
    return jsonResponse({ ok: true, accountDeleted: true });
  }

  return jsonResponse({ error: "Unsupported action" }, 400);
});