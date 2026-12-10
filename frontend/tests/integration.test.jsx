import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import EventsPage from '@/app/events/page';

const mockGet = vi.fn();

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/lib/api', () => ({
  default: {
    get: (...args) => mockGet(...args),
    post: vi.fn(),
  },
}));

function AuthProbe() {
  const { user, loading } = useAuth();
  if (loading) return <div>Auth Loading</div>;
  return <div>{user ? `User: ${user.email}` : 'Guest'}</div>;
}

describe('AuthContext & Data-Loading Page Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('AuthContext resolves to Guest without API call when token is absent', async () => {
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Guest')).toBeInTheDocument();
    });
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('AuthContext hydrates user from /auth/me when token is present', async () => {
    localStorage.setItem('campusloop_token', 'fake-jwt-token');
    mockGet.mockResolvedValueOnce({
      data: { data: { user: { email: 'student@campusloop.edu', role: 'student' } } },
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('User: student@campusloop.edu')).toBeInTheDocument();
    });
    expect(mockGet).toHaveBeenCalledWith('/auth/me');
  });

  it('EventsPage transitions from loading to loaded events on success', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        data: {
          events: [
            {
              _id: 'e1',
              title: 'Robotics Expo 2026',
              description: 'Autonomous rover showcase and hardware demos.',
              category: 'Technical Events',
              date: '2026-12-22T00:00:00.000Z',
              startTime: '10:00',
              endTime: '16:00',
              venue: 'Innovation Bay',
              department: 'Robotics',
              capacity: 80,
              registeredCount: 30,
              status: 'registration_open',
            },
          ],
        },
        meta: { page: 1, totalPages: 1, total: 1 },
      },
    });

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByText('Robotics Expo 2026')).toBeInTheDocument();
    });
  });

  it('EventsPage transitions from loading to visible error alert on failure', async () => {
    mockGet.mockRejectedValueOnce({
      response: { data: { message: 'Service temporarily unavailable' } },
    });

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Service temporarily unavailable')).toBeInTheDocument();
    });
  });
});
