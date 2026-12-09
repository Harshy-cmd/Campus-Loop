'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Bell, Menu, Moon, Sun, X, LogOut, LayoutDashboard, Search, Network } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath } from '@/lib/constants';
import api from '@/lib/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadUnread() {
      if (!user) {
        setUnreadCount(0);
        return;
      }
      try {
        const res = await api.get('/notifications');
        if (active) setUnreadCount(res.data?.data?.unreadCount || 0);
      } catch {
        // Ignore background notification check errors
      }
    }
    loadUnread();
    return () => {
      active = false;
    };
  }, [user, pathname]);

  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push('/');
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('campusloop:open-command-palette'));
  };

  const navLinks = [
    { href: '/events', label: 'Discover Events' },
    { href: '/#portals', label: 'Role Portals' },
    { href: '/about', label: 'About' }
  ];

  const dashboardHref = user ? getDashboardPath(user.role) : '/login';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-key-face)]/85 backdrop-blur-md">
      <div className="cobalt-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="chamfer-sm flex h-9 w-9 items-center justify-center bg-[#0048AA] dark:bg-[#0B5FD8] text-white shadow-sm">
            <Network className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--color-ink)]">
            CampusLoop
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                pathname === link.href
                  ? 'text-[var(--color-accent)]'
                  : 'text-[var(--color-ink-2)] hover:text-[var(--color-accent)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={openCommandPalette}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-1.5 text-xs text-[var(--color-ink-2)] hover:border-[#2F71EA] transition-colors"
            aria-label="Open quick search"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search events...</span>
            <kbd className="rounded border border-[var(--color-rule)] bg-[var(--color-key-face)] px-1.5 py-0.5 font-[family-name:var(--font-outlier)] text-[11px]">
              ⌘K
            </kbd>
          </button>

          {mounted ? (
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)] hover:border-[#2F71EA] hover:text-[var(--color-ink)] transition-colors"
              aria-label="Toggle color theme"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          ) : null}

          {user ? (
            <>
              {user.role === 'student' ? (
                <Link
                  href="/dashboard/student/notifications"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)] hover:border-[#2F71EA] hover:text-[var(--color-ink)] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0B5FD8] px-1 font-[family-name:var(--font-outlier)] text-[10px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </Link>
              ) : null}

              <Link
                href={dashboardHref}
                className="key-btn key-btn--primary min-h-[36px] px-4 text-sm"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>Open Portal</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition-colors"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="key-btn min-h-[36px] px-3.5 text-sm"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="key-btn key-btn--primary min-h-[36px] px-4 text-sm"
              >
                Open Portal
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(v => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-rule)] bg-[var(--color-key-face)] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-[var(--color-ink)]"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[var(--color-rule)] pt-3">
              {mounted ? (
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="key-btn min-h-[36px] px-3 text-sm"
                >
                  {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{resolvedTheme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              ) : null}

              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="key-btn key-btn--primary min-h-[36px] px-4 text-sm"
                  >
                    Open Portal
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="key-btn min-h-[36px] px-3 text-sm"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="key-btn min-h-[36px] px-3.5 text-sm"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="key-btn key-btn--primary min-h-[36px] px-4 text-sm"
                  >
                    Open Portal
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
