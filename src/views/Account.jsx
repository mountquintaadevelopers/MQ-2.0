import { AuthCard, AuthMessage } from '../components/auth/AuthCard.jsx'
import { Button } from '../components/ui/Button.jsx'
import { logout } from '../lib/authActions.js'

/**
 * /account - where clients land after logging in (staff go to the dashboard). For now it only
 * says the dashboard is coming, shows who is signed in, and logs out.
 */
export function Account({ profile, email, connected = true }) {
  const firstName = (profile?.full_name || '').trim().split(/\s+/)[0]
  return (
    <AuthCard title={firstName ? `Hello, ${firstName}` : 'Your account'} description="Dashboard coming soon.">
      {!connected && <AuthMessage>Supabase isn’t connected yet.</AuthMessage>}
      {connected && (
        <dl className="auth-details">
          <div>
            <dt>Email</dt>
            <dd>{profile?.email || email}</dd>
          </div>
          {profile?.phone && (
            <div>
              <dt>Phone</dt>
              <dd>{profile.phone}</dd>
            </div>
          )}
        </dl>
      )}
      {connected && (
        <form action={logout}>
          <Button type="submit" size="lg" variant="olive" className="lf-submit mt-6 w-full">
            Log out
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
