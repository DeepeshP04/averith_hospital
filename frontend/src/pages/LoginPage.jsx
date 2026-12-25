import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const user = await login(data.get('email'), data.get('password'));
      const fallback = user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/';
      navigate(location.state?.from || fallback, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="section">
        <div className="login-card">
          <span className="hero-kicker">Secure staff access</span>
          <h1>Sign in</h1>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={submit} className="login-form">
            <label>Email<input name="email" type="email" required /></label>
            <label>Password<input name="password" type="password" required /></label>
            <button className="btn btn-primary" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
