'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleSignUp = async () => {
    setLoading(true);
    setMessage('');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMessage(`Signup failed: ${error.message}`);
    } else {
      setMessage('Signup successful! Please login.');
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    setMessage('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(`Login failed: ${error.message}`);
    } else {
      setMessage('Login successful!');
      router.push('/dashboard'); // redirect to dashboard
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-6">
      <h1 className="text-3xl text-white font-bold mb-6">AI Agent Eval Login</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="mb-4 p-2 w-full max-w-sm rounded text-white"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className="mb-4 p-2 w-full max-w-sm rounded text-white"
      />

      <div className="flex gap-4 mb-4">
        <button
          onClick={handleLogin}
          disabled={loading}
          className="px-4 py-2 bg-indigo-500 text-white rounded disabled:opacity-50"
        >
          Login
        </button>
        <button
          onClick={handleSignUp}
          disabled={loading}
          className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
        >
          Sign Up
        </button>
      </div>

      {message && (
        <p className="text-white font-medium mt-2">{message}</p>
      )}
    </div>
  );
}
