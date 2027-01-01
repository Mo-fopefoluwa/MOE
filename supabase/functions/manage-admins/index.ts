import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } })

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405)

  try {
    const authorization = req.headers.get("Authorization") ?? ""
    const token = authorization.replace(/^Bearer\s+/i, "")
    if (!token) return json({ error: "You must be signed in." }, 401)

    const url = Deno.env.get("SUPABASE_URL")
    const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}")
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}")
    const publicKey = publishableKeys.default ?? Deno.env.get("SUPABASE_ANON_KEY")
    const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    if (!url || !publicKey || !secretKey) return json({ error: "Supabase function keys are not configured." }, 500)

    const userClient = createClient(url, publicKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    const { data: authData, error: authError } = await userClient.auth.getUser()
    if (authError || !authData.user) return json({ error: "Your session is invalid or expired. Please sign in again." }, 401)

    const adminClient = createClient(url, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    const { data: access, error: accessError } = await adminClient.from("admin_users")
      .select("user_id").eq("user_id", authData.user.id).maybeSingle()
    if (accessError) throw accessError
    if (!access) return json({ error: "Only existing admins can manage admins." }, 403)

    const body = await req.json()
    const action = body?.action

    if (action === "list") {
      const [{ data: rows, error: rowsError }, { data: usersData, error: usersError }] = await Promise.all([
        adminClient.from("admin_users").select("user_id"),
        adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ])
      if (rowsError) throw rowsError
      if (usersError) throw usersError
      const users = new Map((usersData.users ?? []).map((user) => [user.id, user]))
      const admins = (rows ?? []).map(({ user_id }) => {
        const user = users.get(user_id)
        return { id: user_id, email: user?.email ?? "Email unavailable", created_at: user?.created_at ?? null, last_sign_in_at: user?.last_sign_in_at ?? null }
      }).sort((a, b) => a.email.localeCompare(b.email))
      return json({ admins })
    }

    if (action === "invite") {
      const email = String(body?.email ?? "").trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400)

      const { data: usersData, error: usersError } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 })
      if (usersError) throw usersError
      let invitedUser = (usersData.users ?? []).find((user) => user.email?.toLowerCase() === email)
      let createdByInvite = false

      if (!invitedUser) {
        const origin = req.headers.get("origin")
        const redirectTo = origin ? new URL("/reset-password", origin).toString() : undefined
        const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, { redirectTo })
        if (error) throw error
        invitedUser = data.user
        createdByInvite = true
      }

      const { error: insertError } = await adminClient.from("admin_users").insert({ user_id: invitedUser.id })
      if (insertError) {
        if (createdByInvite) await adminClient.auth.admin.deleteUser(invitedUser.id)
        if (insertError.code === "23505") return json({ error: "This person is already an admin." }, 409)
        throw insertError
      }
      return json({ success: true, email, invited: createdByInvite, message: createdByInvite ? "Invitation sent. Open the email link to set a password and finish signing in." : "Existing account added as an admin." })
    }

    if (action === "remove") {
      const userId = String(body?.userId ?? "")
      if (!userId) return json({ error: "Choose an admin to remove." }, 400)
      if (userId === authData.user.id) return json({ error: "You cannot remove your own admin access here." }, 400)

      const { count, error: countError } = await adminClient.from("admin_users").select("user_id", { count: "exact", head: true })
      if (countError) throw countError
      if ((count ?? 0) <= 1) return json({ error: "The store must always have at least one admin." }, 400)

      const { data, error } = await adminClient.from("admin_users").delete().eq("user_id", userId).select("user_id").maybeSingle()
      if (error) throw error
      if (!data) return json({ error: "That admin could not be found." }, 404)
      return json({ success: true, message: "Admin access removed. Their customer account remains active." })
    }

    return json({ error: "Unknown admin-management action." }, 400)
  } catch (error) {
    console.error("manage-admins:", error)
    return json({ error: error instanceof Error ? error.message : "Admin management failed." }, 500)
  }
})