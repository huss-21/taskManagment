import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('🚀 CREATE USER FUNCTION START')
  console.log('Method:', req.method)
  
  if (req.method === 'OPTIONS') {
    console.log('✅ CORS preflight handled')
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    console.log('🔑 Environment check:', {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!serviceRoleKey
    })

    // Create admin client with service role key
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    console.log('🔐 Auth header check:', {
      present: !!authHeader,
      type: authHeader ? authHeader.substring(0, 10) + '...' : 'none'
    })

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Missing authorization header')
    }

    // Extract JWT token
    const jwt = authHeader.replace('Bearer ', '')
    console.log('🎫 Token extracted, length:', jwt.length)

    // Verify the JWT token using the admin client
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(jwt)
    
    console.log('👤 Token verification result:', {
      hasUser: !!userData.user,
      userId: userData.user?.id,
      error: userError?.message
    })

    if (userError || !userData.user) {
      console.error('❌ Token verification failed:', userError)
      throw new Error(`Invalid token: ${userError?.message || 'Authentication failed'}`)
    }

    // Check if the user is a team leader
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('profile_type')
      .eq('id', userData.user.id)
      .single()

    console.log('👑 Profile check:', {
      profileFound: !!profile,
      role: profile?.profile_type,
      error: profileError?.message
    })

    if (profileError) {
      throw new Error(`Profile lookup failed: ${profileError.message}`)
    }

    if (profile?.profile_type !== 'team_leader') {
      throw new Error('Access denied: Only team leaders can create users')
    }

    // Parse request body
    const body = await req.json()
    console.log('📦 Request body parsed:', Object.keys(body))

    const { email, password, name, role = 'team_member' } = body

    // Validate inputs
    if (!email || !password || !name) {
      throw new Error('Missing required fields: email, password, or name')
    }

    if (!['team_leader', 'team_member'].includes(role)) {
      throw new Error('Invalid role: must be team_leader or team_member')
    }

    console.log('✅ Input validation passed:', { email, name, role })

    // Create the new user
    console.log('👥 Creating new user...')
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role }
    })

    if (createError) {
      console.error('❌ User creation failed:', createError)
      throw new Error(`Failed to create user: ${createError.message}`)
    }

    console.log('🎉 User created successfully:', {
      id: newUser.user?.id,
      email: newUser.user?.email
    })

    // Wait a moment for the trigger to execute
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update the user profile with correct data
    if (newUser.user) {
      console.log('📝 Updating user profile...')
      const { error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({ 
          profile_type: role,
          name: name
        })
        .eq('id', newUser.user.id)

      if (updateError) {
        console.warn('⚠️ Profile update failed (user still created):', updateError.message)
      } else {
        console.log('✅ Profile updated successfully')
      }
    }

    const successResponse = {
      success: true,
      message: `User ${email} created successfully as ${role}`,
      user: {
        id: newUser.user?.id,
        email: newUser.user?.email,
        role
      }
    }

    console.log('🏁 Function completed successfully')
    return new Response(JSON.stringify(successResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error) {
    console.error('💥 CREATE USER FUNCTION ERROR')
    console.error('Error message:', error.message)
    console.error('Error stack:', error.stack)
    
    const errorResponse = {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    }

    return new Response(JSON.stringify(errorResponse), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})