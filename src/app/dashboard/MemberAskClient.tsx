'use client';

import React, { useState } from 'react';

export default function MemberAskClient() {
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 3) {
      setError('Please enter at least 3 characters for your question.');
      return;
    }

    setError(null);
    setIsAsking(true);

    try {
      const response = await fetch('/api/member-ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Unable to process your question.');
      } else {
        setAnswer(data.answer);
      }
    } catch {
      setError('Network error while checking your account. Please try again.');
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <section
      style={{
        marginTop: 'var(--space-6)',
        backgroundColor: 'var(--color-surface-container-lowest)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6)',
        boxShadow: 'var(--shadow-card)',
        border: '1px solid var(--color-outline-variant)',
      }}
    >
      <h2
        style={{
          fontSize: '18px',
          fontWeight: 700,
          margin: '0 0 var(--space-1)',
          color: 'var(--color-on-surface)',
        }}
      >
        Ask a question
      </h2>
      <p
        style={{
          margin: '0 0 var(--space-4)',
          fontSize: '13.5px',
          lineHeight: 1.5,
          color: 'var(--color-on-surface-variant)',
        }}
      >
        Ask about your membership, remaining coworking days or meeting room hours, upcoming bookings, or recent payments.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div>
          <label htmlFor="member-ask-input" className="wk-label">
            Your question
          </label>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <input
              id="member-ask-input"
              type="text"
              maxLength={300}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. How many meeting room hours do I have left?"
              className="wk-input"
              style={{ flex: '1 1 280px', fontSize: '14px' }}
            />
            <button
              type="submit"
              id="member-ask-submit"
              disabled={isAsking}
              className="wk-btn-primary"
              style={{ width: 'auto', minWidth: '140px' }}
            >
              {isAsking ? 'Checking…' : 'Ask Workn'}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="wk-field-error" style={{ margin: 0 }}>
            {error}
          </p>
        )}
      </form>

      {answer && (
        <div
          role="status"
          style={{
            marginTop: 'var(--space-4)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface-container-low)',
            border: '1px solid var(--color-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 'var(--space-3)',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '14px',
              lineHeight: 1.6,
              color: 'var(--color-on-surface)',
            }}
          >
            {answer}
          </p>
          <button
            type="button"
            onClick={() => setAnswer(null)}
            aria-label="Clear answer"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-on-surface-variant)',
              fontSize: '14px',
              padding: '0 4px',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
}
