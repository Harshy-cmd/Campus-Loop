import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import StatusBadge from '@/components/common/StatusBadge';
import EventCard from '@/components/events/EventCard';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import LoginPage from '@/app/login/page';

const mockReplace = vi.fn();
const mockPush = vi.fn();
const mockUseAuth = vi.fn();
const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    error: (...args) => mockToastError(...args),
    success: (...args) => mockToastSuccess(...args),
  },
}));

describe('Frontend Component & Route Guard Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('StatusBadge renders human-readable label for confirmed and pending', () => {
    const { rerender } = render(<StatusBadge status="confirmed" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();

    rerender(<StatusBadge status="pending" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('EventCard renders title, category, venue, and Featured badge', () => {
    const mockEvent = {
      _id: 'evt1',
      title: 'HackLoop 2026',
      description: '36-hour campus hackathon for builders and designers.',
      category: 'Hackathons',
      date: '2026-12-20T00:00:00.000Z',
      startTime: '09:00',
      endTime: '18:00',
      venue: 'Main Auditorium',
      department: 'Computer Science',
      capacity: 100,
      registeredCount: 40,
      status: 'registration_open',
      isFeatured: true,
    };

    render(<EventCard event={mockEvent} />);
    expect(screen.getByText('HackLoop 2026')).toBeInTheDocument();
    expect(screen.getByText('Hackathons')).toBeInTheDocument();
    expect(screen.getByText('Main Auditorium')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
  });

  it('ProtectedRoute redirects unauthenticated user to /login', async () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    render(
      <ProtectedRoute roles={['student']}>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('ProtectedRoute redirects unauthorized role to its own dashboard', async () => {
    mockUseAuth.mockReturnValue({ user: { role: 'student' }, loading: false });
    render(
      <ProtectedRoute roles={['admin']}>
        <div>Admin Only</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/dashboard/student');
    });
    expect(screen.queryByText('Admin Only')).not.toBeInTheDocument();
  });

  it('LoginPage displays error toast when login fails', async () => {
    const mockLogin = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid email or password' } },
    });
    mockUseAuth.mockReturnValue({ login: mockLogin });

    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/College Email/i), {
      target: { value: 'student@campusloop.edu' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'WrongPass1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }));

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Invalid email or password');
    });
  });
});
