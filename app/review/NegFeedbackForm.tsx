'use client';

import { useState } from 'react';

export default function NegativeFeedbackForm({ token }: { token: string }) {
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch('/api/submit-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, feedback }),
    });

    setLoading(false);
    if (res.ok) setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-md w-full bg-white p-6 rounded-lg shadow text-center">
        <h2 className="text-xl font-bold mb-2">Thank You for Your Feedback</h2>
        <p className="text-gray-600">
          We appreciate you letting us know. Our Sugar Land team will review your comments right away.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md w-full bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-2">We&apos;re sorry we fell short</h2>
      <p className="text-gray-600 text-sm mb-4">
        Please tell us what went wrong with your order or experience so we can make it right.
      </p>
      <textarea
        required
        rows={4}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="Share your feedback here..."
        className="w-full border border-gray-300 rounded-md p-3 mb-4 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-black text-white py-2.5 rounded-md font-medium hover:bg-gray-800 disabled:opacity-50"
      >
        {loading ? 'Submitting...' : 'Send Feedback'}
      </button>
    </form>
  );
}
