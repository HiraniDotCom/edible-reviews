'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    setIsError(false);

    try {
      const res = await fetch('/api/send-review-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, customerName }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setStatus('Review request sent!');
        setEmail('');
        setCustomerName('');
      } else {
        setIsError(true);
        setStatus(data.error || 'Failed to send email.');
      }
    } catch {
      setLoading(false);
      setIsError(true);
      setStatus('Network error while contacting the server.');
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full flex justify-end mb-3">
        <Link
          href="/admin"
          className="text-sm font-medium text-green-700 hover:text-green-800 underline"
        >
          View Feedback Dashboard &rarr;
        </Link>
      </div>

      <form onSubmit={handleSend} className="max-w-md w-full bg-white p-6 rounded-lg shadow">
        <h1 className="text-xl font-bold mb-4 text-gray-900">Send Service Review Request</h1>
        <div className="mb-3">
          <label className="block text-sm font-medium mb-1 text-gray-700">Customer Name (Optional)</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Jane Doe"
            className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-gray-700">Customer Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="customer@example.com"
            className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-900"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-2.5 rounded-md font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send Review Email'}
        </button>
        {status && (
          <p className={`mt-3 text-sm text-center font-medium ${isError ? 'text-red-600' : 'text-green-700'}`}>
            {status}
          </p>
        )}
      </form>
    </main>
  );
}
