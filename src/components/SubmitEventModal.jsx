import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';

export default function SubmitEventModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    region: 'kerala',
    category: 'robowars',
    city: '',
    organizer: '',
    dateLabel: '',
    prizePool: '',
    eligibility: '',
    registrationUrl: '',
    summary: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const inputClass =
    'w-full rounded-xl border border-yellow-300 bg-white px-3 py-2 text-xs text-[#271c02] placeholder:text-yellow-700/50 focus:border-amber-500 focus:outline-none dark:border-yellow-400/20 dark:bg-[#130f03] dark:text-yellow-50 dark:placeholder:text-yellow-300/40';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add event');
      onCreated?.(data.event);
      onClose();
      setForm({
        title: '',
        region: 'kerala',
        category: 'robowars',
        city: '',
        organizer: '',
        dateLabel: '',
        prizePool: '',
        eligibility: '',
        registrationUrl: '',
        summary: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-yellow-950/45 p-4 backdrop-blur-sm dark:bg-black/80"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-yellow-300 bg-[#fffef2] p-6 shadow-2xl dark:border-yellow-400/25 dark:bg-[#1b1504]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-amber-600 dark:text-yellow-300" />
            <h2 className="text-lg font-bold text-[#271c02] dark:text-yellow-50">
              Submit Robotics Competition
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-yellow-700 hover:bg-yellow-100 hover:text-yellow-950 dark:text-yellow-300/70 dark:hover:bg-[#2e2407] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-yellow-900/75 dark:text-yellow-200/70">
          Spotted a robotics competition on Instagram, Facebook, or a college poster? Add its link
          here to publish it immediately.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
              Competition Title *
            </label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Kochi RoboWars & Autonomous Bot Challenge"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                Region
              </label>
              <select
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className={inputClass}
              >
                <option value="kerala">Kerala</option>
                <option value="india">All India</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                Track
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="robowars">RoboWars / Combat</option>
                <option value="autonomous">Autonomous / Line Follower</option>
                <option value="drone">Drones / UAV</option>
                <option value="olympiad">Robotics Olympiad</option>
                <option value="robotics">General Robotics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                City / District
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Kochi / Kozhikode / Bengaluru"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                Dates
              </label>
              <input
                type="text"
                value={form.dateLabel}
                onChange={(e) => setForm({ ...form, dateLabel: e.target.value })}
                placeholder="e.g. 18–20 Jan 2027"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
              Official / Instagram / Facebook Link *
            </label>
            <input
              required
              type="url"
              value={form.registrationUrl}
              onChange={(e) => setForm({ ...form, registrationUrl: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                Organizer
              </label>
              <input
                type="text"
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                placeholder="College / Robotics Club"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
                Prize / Awards
              </label>
              <input
                type="text"
                value={form.prizePool}
                onChange={(e) => setForm({ ...form, prizePool: e.target.value })}
                placeholder="e.g. INR 50,000"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-yellow-950 dark:text-yellow-100">
              Summary / Details
            </label>
            <textarea
              rows={3}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Eligibility, bot weight class, venue details..."
              className={inputClass}
            />
          </div>

          {error && <p className="text-xs text-amber-700 dark:text-amber-300">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-yellow-300 px-4 py-2 text-xs font-semibold text-yellow-950 hover:bg-yellow-100 dark:border-yellow-400/20 dark:text-yellow-100 dark:hover:bg-[#2e2407]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-5 py-2 text-xs font-bold text-yellow-950 shadow-md shadow-yellow-500/20 hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? 'Publishing…' : 'Publish to Live Feed'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
