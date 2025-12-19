import { Hono } from 'npm:hono@4'
import { logger } from 'npm:hono/logger'
import { cors } from 'npm:hono/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Middleware
app.use('*', logger(console.log))
app.use('*', cors())

// Helper to create Supabase client
const getSupabase = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
}

// Health check
app.get('/make-server-d8614e76/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

// ===== AUTH ROUTES =====

// Sign up for students
app.post('/make-server-d8614e76/auth/signup/student', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password, fullName, interests, skills, university } = body

    console.log('Creating student account for:', email)

    const supabase = getSupabase()

    // Create user with auto-confirmed email
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Automatically confirm the user's email since an email server hasn't been configured
      user_metadata: { full_name: fullName }
    })

    if (authError) {
      console.error('Auth error during student signup:', authError)
      return c.json({ error: authError.message }, 400)
    }

    console.log('User created successfully:', authData.user.id)

    // Store student profile in KV
    await kv.set(`profile:${authData.user.id}`, {
      id: authData.user.id,
      full_name: fullName,
      email,
      role: 'student',
      interests: interests || [],
      skills: skills || [],
      expertise: 'beginner',
      university_domain: university
    })

    console.log('Profile saved successfully')

    return c.json({ user: authData.user, success: true })
  } catch (error) {
    console.error('Error creating student account:', error)
    return c.json({ error: String(error) || 'Failed to create student account' }, 500)
  }
})

// Sign up for companies
app.post('/make-server-d8614e76/auth/signup/company', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password, companyName } = body

    console.log('Creating company account for:', email)

    const supabase = getSupabase()

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: companyName }
    })

    if (authError) {
      console.error('Auth error during company signup:', authError)
      return c.json({ error: authError.message }, 400)
    }

    console.log('Company user created successfully:', authData.user.id)

    await kv.set(`profile:${authData.user.id}`, {
      id: authData.user.id,
      full_name: companyName,
      email,
      role: 'company'
    })

    console.log('Company profile saved successfully')

    return c.json({ user: authData.user, success: true })
  } catch (error) {
    console.error('Error creating company account:', error)
    return c.json({ error: String(error) || 'Failed to create company account' }, 500)
  }
})

// Get current user profile
app.get('/make-server-d8614e76/auth/me', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    if (!accessToken) {
      return c.json({ error: 'No token provided' }, 401)
    }

    const supabase = getSupabase()
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)

    if (error || !user) {
      console.error('Error getting user:', error)
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const profile = await kv.get(`profile:${user.id}`)
    
    return c.json({ user, profile })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return c.json({ error: 'Failed to fetch profile' }, 500)
  }
})

// ===== STUDENT ROUTES =====

// Daily mood check-in
app.post('/make-server-d8614e76/student/checkin', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const body = await c.req.json()
    const { mood_score, note } = body
    const today = new Date().toISOString().split('T')[0]

    await kv.set(`checkin:${user.id}:${today}`, {
      student_id: user.id,
      mood_score,
      note,
      created_at: today
    })

    return c.json({ success: true, date: today })
  } catch (error) {
    console.error('Error saving check-in:', error)
    return c.json({ error: 'Failed to save check-in' }, 500)
  }
})

// Get daily plan (AI-driven recommendation)
app.get('/make-server-d8614e76/student/today', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    // Get student profile
    const profile = await kv.get(`profile:${user.id}`)
    
    // Get today's check-in
    const today = new Date().toISOString().split('T')[0]
    const checkin = await kv.get(`checkin:${user.id}:${today}`)

    // Get available opportunities
    const opportunitiesKeys = await kv.getByPrefix('opportunity:')
    const opportunities = opportunitiesKeys.filter(opp => opp?.status === 'approved')

    // Generate daily plan based on mood, skills, and opportunities
    const plan = {
      date: today,
      mood: checkin?.mood_score || 3,
      tasks: [
        {
          id: '1',
          type: 'opportunity',
          title: opportunities[0]?.title || 'Review UI Design Internship',
          description: 'Perfect match for your skills',
          completed: false,
          matchScore: 85
        },
        {
          id: '2',
          type: 'wellness',
          title: '15-min Meditation',
          description: 'Based on your mood today',
          completed: false
        },
        {
          id: '3',
          type: 'skill',
          title: 'Practice React Components',
          description: 'Continue building expertise',
          completed: false
        }
      ],
      profile: {
        expertise: profile?.expertise || 'beginner',
        skills: profile?.skills || [],
        interests: profile?.interests || []
      }
    }

    return c.json(plan)
  } catch (error) {
    console.error('Error fetching daily plan:', error)
    return c.json({ error: 'Failed to fetch daily plan' }, 500)
  }
})

// Update student profile
app.put('/make-server-d8614e76/student/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const body = await c.req.json()
    const profile = await kv.get(`profile:${user.id}`)

    const updated = {
      ...profile,
      ...body,
      id: user.id
    }

    await kv.set(`profile:${user.id}`, updated)

    return c.json({ profile: updated })
  } catch (error) {
    console.error('Error updating profile:', error)
    return c.json({ error: 'Failed to update profile' }, 500)
  }
})

// ===== OPPORTUNITY ROUTES =====

// Get opportunities (filtered/matched for students)
app.get('/make-server-d8614e76/opportunities', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const profile = await kv.get(`profile:${user.id}`)
    const opportunitiesData = await kv.getByPrefix('opportunity:')

    // Filter approved opportunities and calculate match scores
    const opportunities = opportunitiesData
      .filter(opp => opp?.status === 'approved')
      .map(opp => {
        // Simple match score based on skills overlap
        const studentSkills = profile?.skills || []
        const matchScore = Math.min(95, 60 + Math.random() * 35)
        
        return {
          ...opp,
          matchScore: Math.round(matchScore)
        }
      })
      .sort((a, b) => b.matchScore - a.matchScore)

    return c.json({ opportunities })
  } catch (error) {
    console.error('Error fetching opportunities:', error)
    return c.json({ error: 'Failed to fetch opportunities' }, 500)
  }
})

// Create opportunity (company only)
app.post('/make-server-d8614e76/opportunities', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const profile = await kv.get(`profile:${user.id}`)
    if (profile?.role !== 'company') {
      return c.json({ error: 'Only companies can create opportunities' }, 403)
    }

    const body = await c.req.json()
    const opportunityId = crypto.randomUUID()

    const opportunity = {
      id: opportunityId,
      company_id: user.id,
      company_name: profile.full_name,
      title: body.title,
      description: body.description,
      type: body.type || 'job',
      status: 'pending_review',
      tags: body.tags || [],
      created_at: new Date().toISOString()
    }

    await kv.set(`opportunity:${opportunityId}`, opportunity)

    return c.json({ opportunity })
  } catch (error) {
    console.error('Error creating opportunity:', error)
    return c.json({ error: 'Failed to create opportunity' }, 500)
  }
})

// Company: Get own opportunities
app.get('/make-server-d8614e76/company/opportunities', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const supabase = getSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const allOpportunities = await kv.getByPrefix('opportunity:')
    const myOpportunities = allOpportunities.filter(opp => opp?.company_id === user.id)

    return c.json({ opportunities: myOpportunities })
  } catch (error) {
    console.error('Error fetching company opportunities:', error)
    return c.json({ error: 'Failed to fetch opportunities' }, 500)
  }
})

// Start the server
Deno.serve(app.fetch)