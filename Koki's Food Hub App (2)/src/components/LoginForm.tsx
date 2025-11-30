import { useState } from 'react';

type Props = {
  onLogin: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  onSwitchToRegister: () => void;
};

export function LoginForm({ onLogin, onSwitchToRegister }: Props) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await onLogin(username, password);
      if (!res.success) setError(res.error || 'Login failed');
    } catch (err: any) {
      setError(err?.message || 'Login error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-semibold mb-4">Sign in</h2>
      {error && <div className="text-red-600 mb-3">{error}</div>}
      <label className="block mb-2 text-sm text-gray-600">Username</label>
      <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full mb-3 p-2 border rounded" />
      <label className="block mb-2 text-sm text-gray-600">Password</label>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mb-4 p-2 border rounded" />
      <div className="flex items-center justify-between">
        <button type="submit" disabled={loading} className="bg-orange-600 text-white px-4 py-2 rounded">
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <button type="button" onClick={onSwitchToRegister} className="text-sm text-blue-600 underline">
          Create account
        </button>
      </div>
    </form>
  );
}
