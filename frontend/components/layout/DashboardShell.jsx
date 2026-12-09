'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BarChart3,
  Bell,
  Calendar,
  CalendarCheck,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  ShieldCheck,
  Sun,
  User,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

function getNavItems(role, unreadCount) {
  if (role === 'organizer') {
    return [
      { href: '/dashboard/organizer', label: 'Overview & Events', icon: LayoutDashboard },
      { href: '/dashboard/organizer/events/new', label: 'Create Event', icon: PlusCircle },
      { href: '/dashboard/organizer/profile', label: 'Organizer Profile', icon: User }
    ];
  }
  if (role === 'admin') {
    return [
      { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/admin/users', label: 'Users & Organizers', icon: Users },
      { href: '/dashboard/admin/events', label: 'Event Moderation', icon: ShieldCheck },
      { href: '/dashboard/admin/analytics', label: 'Platform Analytics', icon: BarChart3 }
    ];
  }
  return [
    { href: '/dashboard/student', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/student/registrations', label: 'My Registrations', icon: CalendarCheck },
    { href: '/dashboard/student/history', label: 'Participation History', icon: History },
    {
      href: '/dashboard/student/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null
    },
    { href: '/dashboard/student/profile', label: 'Profile', icon: User }
  ];
}

function getInitials(name = 'CL') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() || '')
    .join('');
}

export default function DashboardShell({ children }) {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadUnread() {
      if (!user || user.role !== 'student') {
        setUnreadCount(0);
        return;
      }
      try {
        const res = await api.get('/notifications');
        if (active) setUnreadCount(res.data?.data?.unreadCount || 0);
      } catch {
        // Ignore background errors
      }
    }
    loadUnread();
    return () => {
      active = false;
    };
  }, [user, pathname]);

  const role = user?.role || (pathname?.includes('/organizer') ? 'organizer' : pathname?.includes('/admin') ? 'admin' : 'student');
  const navItems = useMemo(() => getNavItems(role, unreadCount), [role, unreadCount]);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('campusloop:open-command-palette'));
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const roleFooter =
    role === 'admin'
      ? { title: 'Admin Console', sub: 'Full Governance', Icon: ShieldCheck }
      : role === 'organizer'
        ? { title: 'Organizer Studio', sub: user?.department || 'Campus Club', Icon: Calendar }
        : {
            title: 'Student Portal',
            sub: `${user?.yearOfStudy ? `${user.yearOfStudy} Year · ` : ''}${user?.department || 'CSE'}`,
            Icon: GraduationCap
          };

  const RoleIcon = roleFooter.Icon;

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col justify-between bg-[var(--color-key-face)]">
        <div>
          <div className="flex h-16 items-center justify-between border-b border-[var(--color-rule)] px-4">
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <div className="chamfer-sm flex h-8 w-8 shrink-0 items-center justify-center bg-[#0048AA] dark:bg-[#0B5FD8] text-white">
                <Network className="h-4 w-4" aria-hidden="true" />
              </div>
              {!isCompact ? (
                <span className="truncate font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                  CampusLoop
                </span>
              ) : null}
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCollapsed(v => !v)}
                className="hidden lg:inline-flex rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isCompact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
              </button>
            )}
          </div>

          <nav className="space-y-1 p-3" aria-label="Workspace navigation">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={isCompact ? item.label : undefined}
                  className={`flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#EEF4FF] text-[#0048AA] dark:bg-[#162447] dark:text-[#86A9FF]'
                      : 'text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!isCompact ? <span className="truncate">{item.label}</span> : null}
                  </span>
                  {!isCompact && item.badge ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B5FD8] px-1.5 font-[family-name:var(--font-outlier)] text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[var(--color-rule)] p-3">
          <div
            className={`flex items-center gap-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-2.5 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <RoleIcon className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
            {!isCompact ? (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--color-ink)]">
                  {roleFooter.title}
                </div>
                <div className="truncate font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-muted)]">
                  {roleFooter.sub}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-dvh flex bg-dot-grid">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-[var(--color-rule)] transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[240px]'
        }`}
      >
        <div className="sticky top-0 h-dvh">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-[260px] h-full border-r border-[var(--color-rule)]" onClick={e => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky 64px Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--color-rule)] bg-[var(--color-key-face)]/85 backdrop-blur-md">
          <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink)] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={openCommandPalette}
                className="inline-flex items-center gap-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-1.5 text-xs text-[var(--color-ink-2)] hover:border-[#2F71EA] transition-colors w-48 sm:w-72 justify-between"
                aria-label="Open quick search"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Search events, rooms, or USNs...</span>
                </span>
                <kbd className="hidden sm:inline rounded border border-[var(--color-rule)] bg-[var(--color-key-face)] px-1.5 py-0.5 font-[family-name:var(--font-outlier)] text-[11px]">
                  ⌘K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {role === 'student' ? (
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

              {mounted ? (
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)] hover:border-[#2F71EA] hover:text-[var(--color-ink)] transition-colors"
                  aria-label="Toggle theme"
                >
                  {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              ) : null}

              {user ? (
                <div className="flex items-center gap-2 rounded-full border border-[var(--color-rule)] bg-[var(--color-key-face)] py-1 pl-1.5 pr-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0048AA] dark:bg-[#0B5FD8] font-[family-name:var(--font-display)] text-xs font-semibold text-white">
                    {getInitials(user.fullName)}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-[var(--color-ink)]">
                    {user.fullName}
                  </span>
                  <span className="rounded-full bg-[#EEF4FF] dark:bg-[#162447] px-2 py-0.5 text-[11px] font-medium capitalize text-[#0048AA] dark:text-[#86A9FF]">
                    {user.role}
                  </span>
                </div>
              ) : null}

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition-colors"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
