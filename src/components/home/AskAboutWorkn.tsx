'use client';

import React, { useState } from 'react';
import { WORKN_FAQS } from '@/lib/workn-faq';

interface CustomAnswerState {
  question: string;
  answer: string;
  category: string;
  matched: boolean;
  matchedQuestion?: string;
}

const KEY_FAQ_COUNT = 3;

export default function AskAboutWorkn() {
  // First FAQ expanded by default
  const [openFaqId, setOpenFaqId] = useState<string | null>(WORKN_FAQS[0]?.id || null);
  const [showMoreQuestions, setShowMoreQuestions] = useState(false);

  // Custom question state
  const [customQuestion, setCustomQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<CustomAnswerState | null>(null);

  const primaryFaqs = WORKN_FAQS.slice(0, KEY_FAQ_COUNT);
  const remainingFaqs = WORKN_FAQS.slice(KEY_FAQ_COUNT);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  async function submitQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (trimmed.length < 3) {
      setAskError('Please enter at least 3 characters for your question.');
      return;
    }

    setAskError(null);
    setIsAsking(true);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        setAskError(data.error || 'Could not process your question.');
      } else {
        setCustomResult(data);
      }
    } catch {
      setAskError('Network error while checking your question. Please try again.');
    } finally {
      setIsAsking(false);
    }
  }

  function handleCustomSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitQuestion(customQuestion);
  }

  const renderFaqItem = (faq: (typeof WORKN_FAQS)[number]) => {
    const isOpen = openFaqId === faq.id;
    return (
      <div key={faq.id} className={`faq-item${isOpen ? ' open' : ''}`}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`faq-panel-${faq.id}`}
          id={`faq-trigger-${faq.id}`}
          className="faq-trigger"
          onClick={() => toggleFaq(faq.id)}
        >
          <div>
            <span
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--color-primary)',
                marginBottom: '2px',
              }}
            >
              {faq.category}
            </span>
            <span>{faq.question}</span>
          </div>
          <svg
            className="faq-chevron"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {isOpen && (
          <div
            id={`faq-panel-${faq.id}`}
            role="region"
            aria-labelledby={`faq-trigger-${faq.id}`}
            className="faq-answer"
          >
            {faq.answer}
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="ask-workn" className="home-section">
      <style>{`
        .ask-unified-container {
          margin-top: var(--space-8);
          background-color: var(--color-surface-container-lowest);
          border: 1.5px solid var(--color-outline-variant);
          border-radius: var(--radius-xl);
          padding: var(--space-8);
          box-shadow: var(--effect-soft-shadow);
          display: grid;
          grid-template-columns: 1.2fr 0.9fr;
          gap: var(--space-8);
          align-items: start;
        }
        .ask-custom-pane {
          background-color: var(--color-surface-container-low);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
        }
        .faq-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .faq-item {
          background-color: var(--color-surface);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        .faq-item.open {
          border-color: var(--color-primary);
          box-shadow: var(--effect-soft-shadow);
        }
        .faq-trigger {
          width: 100%;
          background: transparent;
          border: none;
          padding: var(--space-4) var(--space-5);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-4);
          text-align: left;
          cursor: pointer;
          color: var(--color-on-surface);
          font-family: var(--type-title-medium-font-family);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.45;
        }
        .faq-chevron {
          flex-shrink: 0;
          color: var(--color-on-surface-variant);
          transition: transform 200ms ease, color 150ms ease;
        }
        .faq-item.open .faq-chevron {
          transform: rotate(180deg);
          color: var(--color-primary);
        }
        .faq-answer {
          padding: var(--space-3) var(--space-5) var(--space-5);
          font-family: var(--type-body-medium-font-family);
          font-size: 14px;
          line-height: 1.65;
          color: var(--color-on-surface-variant);
          border-top: 1px solid color-mix(in srgb, var(--color-outline-variant) 50%, transparent);
        }
        .more-questions-btn {
          width: 100%;
          background-color: var(--color-surface-container-low);
          border: 1px dashed var(--color-outline-variant);
          border-radius: var(--radius-md);
          padding: var(--space-3) var(--space-4);
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          color: var(--color-primary);
          font-family: var(--type-label-large-font-family);
          font-size: 13.5px;
          font-weight: 700;
          transition: border-color 150ms ease, background-color 150ms ease;
        }
        .more-questions-btn:hover {
          border-color: var(--color-primary);
          background-color: color-mix(in srgb, var(--color-primary) 5%, transparent);
        }
        .more-questions-chevron {
          transition: transform 200ms ease;
        }
        .more-questions-chevron.open {
          transform: rotate(180deg);
        }
        @media (max-width: 900px) {
          .ask-unified-container {
            grid-template-columns: 1fr;
            padding: var(--space-5);
            gap: var(--space-6);
          }
        }
      `}</style>

      <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
        <span className="section-eyebrow">Frequently Asked Questions</span>
        <h2 className="section-heading">Ask about Workn</h2>
        <p className="section-subcopy" style={{ margin: '0 auto' }}>
          Get instant answers to the questions members ask us every day, or type your own question below.
        </p>
      </div>

      {/* Single Unified Container */}
      <div className="ask-unified-container">
        {/* FAQ Dropdowns (First 3 + "More questions" dropdown) */}
        <div className="faq-list" role="region" aria-label="Common questions and answers">
          {primaryFaqs.map(renderFaqItem)}

          {remainingFaqs.length > 0 && (
            <>
              <button
                type="button"
                id="toggle-more-questions"
                aria-expanded={showMoreQuestions}
                aria-controls="more-questions-panel"
                className="more-questions-btn"
                onClick={() => setShowMoreQuestions((prev) => !prev)}
              >
                <span>
                  {showMoreQuestions
                    ? 'Hide additional questions'
                    : `More questions (${remainingFaqs.length})`}
                </span>
                <svg
                  className={`more-questions-chevron${showMoreQuestions ? ' open' : ''}`}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {showMoreQuestions && (
                <div
                  id="more-questions-panel"
                  style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
                >
                  {remainingFaqs.map(renderFaqItem)}
                </div>
              )}
            </>
          )}
        </div>

        {/* Custom Entry Question Box */}
        <div className="ask-custom-pane">
          <h3
            style={{
              margin: '0 0 var(--space-2)',
              fontFamily: 'var(--type-headline-small-font-family)',
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--color-on-surface)',
            }}
          >
            Ask your own question
          </h3>

          <p
            style={{
              margin: '0 0 var(--space-4)',
              fontSize: '13.5px',
              lineHeight: 1.5,
              color: 'var(--color-on-surface-variant)',
            }}
          >
            Want to make further enquiries? Ask away.
          </p>

          <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <label htmlFor="custom-workn-question" className="wk-label">
                Your question
              </label>
              <textarea
                id="custom-workn-question"
                rows={3}
                maxLength={300}
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                placeholder="Type your question here..."
                className="wk-input"
                style={{ resize: 'vertical', minHeight: '92px', fontSize: '14px' }}
              />
            </div>

            {askError && (
              <p role="alert" className="wk-field-error" style={{ margin: 0 }}>
                {askError}
              </p>
            )}

            <button
              type="submit"
              id="custom-question-submit"
              disabled={isAsking}
              className="wk-btn-primary"
            >
              {isAsking ? 'Checking Workn knowledge base…' : 'Ask Workn'}
            </button>
          </form>

          {/* Custom Answer Output */}
          {customResult && (
            <div
              role="status"
              style={{
                marginTop: 'var(--space-5)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-container-lowest)',
                border: '1px solid var(--color-primary)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--color-primary)',
                  }}
                >
                  {customResult.category}
                </span>
                <button
                  type="button"
                  onClick={() => setCustomResult(null)}
                  aria-label="Clear answer"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-on-surface-variant)',
                    fontSize: '14px',
                    padding: '0 4px',
                  }}
                >
                  ✕
                </button>
              </div>
              <p
                style={{
                  margin: '0 0 var(--space-2)',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--color-on-surface)',
                }}
              >
                &ldquo;{customResult.question}&rdquo;
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--color-on-surface-variant)',
                }}
              >
                {customResult.answer}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
