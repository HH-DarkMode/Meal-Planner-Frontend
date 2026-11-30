import { useState, type FormEvent } from "react";
import { login, register, type AuthUser } from "./data/authApi";
import "./Auth.css";

type AuthProps = {
  onAuthenticated: (user: AuthUser) => void;
  notice?: string | null;
};

function Auth({ onAuthenticated, notice }: AuthProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = isRegistering ? await register(username, password) : await login(username, password);
      if (user) onAuthenticated(user);
    } catch (requestError) {
      // fetch heittää TypeErrorin, kun palvelimeen ei saada yhteyttä (verkko poikki, backend alhaalla tai
      // käynnistymässä). Selaimet antavat sille eri teknisen tekstin (Safari "Load failed", Chrome
      // "Failed to fetch"), joten näytetään kaikille sama selkeä viesti.
      if (requestError instanceof TypeError) {
        setError("Could not connect to Meal Planner. Check your internet connection and try again in a moment.");
      } else {
        setError(requestError instanceof Error ? requestError.message : "Authentication failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">MEAL PLANNER</p>
        <h1>{isRegistering ? "Create your account" : "Sign in"}</h1>
        <p className="auth-description">
          {isRegistering ? "Save your meal planning profile securely." : "Use your username and password to open your meal plan."}
        </p>
        {notice && <p className="auth-error" role="alert">{notice}</p>}
        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isRegistering ? "new-password" : "current-password"} minLength={8} required />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait..." : isRegistering ? "Create account" : "Sign in"}
          </button>
        </form>
        <button className="auth-switch" type="button" onClick={() => { setIsRegistering((value) => !value); setError(null); }}>
          {isRegistering ? "Already have an account? Sign in" : "Need an account? Register"}
        </button>
      </section>
    </main>
  );
}

export default Auth;
