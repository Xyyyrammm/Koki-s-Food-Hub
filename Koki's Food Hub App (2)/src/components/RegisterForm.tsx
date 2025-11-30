import { useState } from 'react';

type Props = {
  onRegister: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string } | { success: boolean; message?: string }>;
  onSwitchToLogin: () => void;
};

export function RegisterForm({ onRegister, onSwitchToLogin }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res: any = await onRegister(name, email, password);
      if (res.success) setSuccess('Registered successfully');
      else setError(res.error || res.message || 'Registration failed');
    } catch (err: any) {
      setError(err?.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-semibold mb-4">Create account</h2>
      {error && <div className="text-red-600 mb-3">{error}</div>}
      {success && <div className="text-green-600 mb-3">{success}</div>}
      <label className="block mb-2 text-sm text-gray-600">Name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mb-3 p-2 border rounded" />
      <label className="block mb-2 text-sm text-gray-600">Email</label>
      <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mb-3 p-2 border rounded" />
      <label className="block mb-2 text-sm text-gray-600">Password</label>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mb-4 p-2 border rounded" />
      <div className="flex items-center justify-between">
        <button type="submit" disabled={loading} className="bg-orange-600 text-white px-4 py-2 rounded">
          {loading ? 'Creating...' : 'Create account'}
        </button>
        <button type="button" onClick={onSwitchToLogin} className="text-sm text-blue-600 underline">
          Back to sign in
        </button>
      </div>
    </form>
  );
}
