import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  LogOut,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatBDT } from '../data/coffeeData';
import {
  ORDER_STATUS_LIST,
  type OrderRecord,
  type OrderStatus,
} from '../data/orderTypes';
import { OrderStatusBadge } from './OrderStatusBadge';

interface AdminDashboardProps {
  onExit: () => void;
  onBrowseMenu: () => void;
}

const NEXT_STATUS_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Confirmed', label: 'Confirm Order' },
  Confirmed: { next: 'Preparing', label: 'Start Preparing' },
  Preparing: { next: 'Ready', label: 'Mark Ready' },
  Ready: { next: 'Completed', label: 'Complete' },
};

export function AdminDashboard({ onExit, onBrowseMenu }: AdminDashboardProps) {
  const [authLoading, setAuthLoading] = useState(true);
  const [authConfigured, setAuthConfigured] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  // First-run bootstrap & sign-in form state
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Orders & filtering state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Status note editor modal
  const [noteModalOrder, setNoteModalOrder] = useState<OrderRecord | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteStatus, setNoteStatus] = useState<OrderStatus>('Confirmed');

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/admin/auth-status');
        const data = (await res.json()) as { configured?: boolean };
        if (active) {
          setAuthConfigured(Boolean(data.configured));
        }
      } catch {
        if (active) {
          setAuthError('Unable to reach admin authentication server.');
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const fetchOrders = useCallback(async (authToken: string) => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Admin session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as { orders?: OrderRecord[]; error?: string };
      if (!res.ok || !Array.isArray(data.orders)) {
        setOrdersError(data.error ?? 'Failed to load customer orders.');
        return;
      }
      setOrders(data.orders);
    } catch {
      setOrdersError('Could not fetch orders from server.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    void fetchOrders(token);
  }, [token, fetchOrders]);

  const handleBootstrap = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pass = passcodeInput.trim();
    if (pass.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (pass !== confirmPasscode.trim()) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pass }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Failed to set admin passcode.');
        return;
      }
      setAuthConfigured(true);
      setToken(data.token);
      setPasscodeInput('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Network error while setting admin passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pass = passcodeInput.trim();
    if (!pass) {
      setAuthError('Please enter your admin passcode.');
      return;
    }

    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pass }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Sign-in failed.');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    nextStatus: OrderStatus,
    customNote?: string,
  ) => {
    if (!token) return;
    setUpdatingId(orderId);
    setOrdersError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus, statusNote: customNote ?? '' }),
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Admin session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setOrdersError(data.error ?? 'Failed to update order status.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
      setNoteModalOrder(null);
    } catch {
      setOrdersError('Network error updating order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<'All' | OrderStatus, number> = {
      All: orders.length,
      Pending: 0,
      Confirmed: 0,
      Preparing: 0,
      Ready: 0,
      Completed: 0,
      Cancelled: 0,
    };
    for (const o of orders) {
      counts[o.status] = (counts[o.status] ?? 0) + 1;
    }
    return counts;
  }, [orders]);

  const metrics = useMemo(() => {
    const pendingCount = statusCounts.Pending;
    const activeCount = statusCounts.Confirmed + statusCounts.Preparing + statusCounts.Ready;
    const confirmedRevenue = orders
      .filter((o) => o.status !== 'Pending' && o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return {
      totalOrders: orders.length,
      pendingCount,
      activeCount,
      confirmedRevenue,
    };
  }, [orders, statusCounts]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  // --- Auth Gate Screen ---
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F5F3F0] text-[#1C1412] flex flex-col">
        <header className="bg-white border-b border-[#1C1412]/10 px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-display text-lg font-semibold text-[#1C1412]">
              Coffee House
            </span>
            <span className="text-[#8C7A6F]">/</span>
            <span className="text-[#5C4E47] font-medium">Admin Order Control</span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#1C1412]/15 hover:border-[#D4882A] text-xs font-semibold text-[#1C1412] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Café</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-5">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#1C1412]/10 p-7 sm:p-8">
            {authLoading ? (
              <div className="py-10 text-center text-sm text-[#5C4E47]">
                Checking admin access status...
              </div>
            ) : !authConfigured ? (
              <form onSubmit={handleBootstrap} className="space-y-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <ShieldCheck className="w-5 h-5 text-[#B56E18]" />
                  <h1 className="font-display text-2xl font-semibold text-[#1C1412]">
                    First-Run Admin Setup
                  </h1>
                </div>
                <p className="text-sm text-[#5C4E47] leading-relaxed">
                  Create an admin passcode to lock customer order confirmation controls. Once claimed, only this passcode (or <code className="text-xs bg-[#F3EFEA] px-1 py-0.5 rounded">ADMIN_PASSCODE</code>) can manage orders.
                </p>

                <div>
                  <label
                    htmlFor="admin-new-passcode"
                    className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                  >
                    Create Admin Passcode (min 8 characters)
                  </label>
                  <input
                    id="admin-new-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    required
                    className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-passcode"
                    className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                  >
                    Confirm Admin Passcode
                  </label>
                  <input
                    id="admin-confirm-passcode"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    required
                    className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] disabled:opacity-60 text-[#1C1412] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Saving Passcode...' : 'Claim Admin Access'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <Lock className="w-5 h-5 text-[#B56E18]" />
                  <h1 className="font-display text-2xl font-semibold text-[#1C1412]">
                    Admin Sign In
                  </h1>
                </div>
                <p className="text-sm text-[#5C4E47] leading-relaxed">
                  Sign in with your café admin passcode to confirm, prepare, and complete customer orders.
                </p>

                <div>
                  <label
                    htmlFor="admin-passcode"
                    className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                  >
                    Admin Passcode
                  </label>
                  <input
                    id="admin-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter admin passcode"
                    required
                    className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] disabled:opacity-60 text-[#1C1412] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Signing In...' : 'Open Order Dashboard'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // --- Authenticated Admin Workspace ---
  return (
    <div className="min-h-screen bg-[#F5F3F0] text-[#1C1412] flex flex-col lg:flex-row">
      {/* Left Sidebar (260px on desktop) */}
      <aside className="w-full lg:w-[260px] shrink-0 bg-[#1C1412] text-[#FAF8F6] flex flex-col border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
          <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
            Coffee House
          </span>
          <button
            type="button"
            onClick={onExit}
            className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[#E5DFDA] hover:text-[#E59A38] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Café</span>
          </button>
        </div>

        <nav
          aria-label="Order Status Filters"
          className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible flex-1"
        >
          {(['All', ...ORDER_STATUS_LIST] as const).map((status) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#D4882A] text-[#1C1412] font-semibold'
                    : 'text-[#D8CFC8] hover:bg-white/10 hover:text-[#FAF8F6]'
                }`}
              >
                <span>{status === 'All' ? 'All Orders' : status}</span>
                <span
                  className={`tabular-nums text-xs ${
                    isSelected ? 'text-[#1C1412]' : 'text-[#9E938B]'
                  }`}
                >
                  {statusCounts[status]}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-white/10">
          <button
            type="button"
            onClick={onExit}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg border border-white/15 hover:border-[#E59A38] text-xs font-medium text-[#FAF8F6] hover:text-[#E59A38] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Café Site</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="bg-white border-b border-[#1C1412]/10 px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#7A6B63] hidden sm:inline">Operations</span>
            <span className="text-[#7A6B63] hidden sm:inline">/</span>
            <h1 className="font-display text-base sm:text-lg font-semibold text-[#1C1412] truncate">
              Order Confirmation Control
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void fetchOrders(token)}
              disabled={ordersLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#1C1412]/15 hover:border-[#D4882A] text-xs font-semibold text-[#1C1412] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setToken(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#1C1412] hover:bg-[#342622] text-[#FAF8F6] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 space-y-6 max-w-[1280px] w-full mx-auto">
          {/* 4-Column Flat KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-[#1C1412]/10 p-5">
              <p className="text-xs font-medium text-[#6E5F57]">Total Orders</p>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1412] mt-1 tabular-nums">
                {metrics.totalOrders}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#1C1412]/10 p-5">
              <p className="text-xs font-medium text-[#6E5F57]">Awaiting Confirmation</p>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-amber-700 mt-1 tabular-nums">
                {metrics.pendingCount}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#1C1412]/10 p-5">
              <p className="text-xs font-medium text-[#6E5F57]">Active in Bar</p>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1412] mt-1 tabular-nums">
                {metrics.activeCount}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#1C1412]/10 p-5">
              <p className="text-xs font-medium text-[#6E5F57]">Confirmed Sales (BDT)</p>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1F7A4C] mt-1 tabular-nums">
                {formatBDT(metrics.confirmedRevenue)}
              </p>
            </div>
          </div>

          {/* Search & Error Alert Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-sm">
              <Search className="w-4 h-4 text-[#7A6B63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order #, customer name, or phone..."
                aria-label="Search customer orders"
                className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-[#1C1412]/15 bg-white text-sm text-[#1C1412] placeholder:text-[#8C7A6F] focus:outline-none focus:border-[#D4882A]"
              />
            </div>

            <p className="text-xs text-[#6E5F57] tabular-nums">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>

          {ordersError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{ordersError}</span>
            </div>
          )}

          {/* High-Density Order Control Table */}
          <div className="bg-white rounded-xl border border-[#1C1412]/10 overflow-hidden">
            {ordersLoading && orders.length === 0 ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="h-12 rounded-lg bg-[#F5F3F0] animate-pulse" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center max-w-md mx-auto">
                <p className="font-display text-lg font-semibold text-[#1C1412] mb-1.5">
                  {orders.length === 0 ? 'No Customer Orders Yet' : 'No Orders Match Filter'}
                </p>
                <p className="text-sm text-[#5C4E47] leading-relaxed mb-5">
                  {orders.length === 0
                    ? 'Customer orders placed through the café website will appear here in real time for confirmation.'
                    : 'Try clearing your search query or switching to All Orders.'}
                </p>
                {orders.length === 0 ? (
                  <button
                    type="button"
                    onClick={onBrowseMenu}
                    className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Open Café Menu
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#1C1412] text-[#FAF8F6] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1C1412]/10 bg-[#FAF8F6] text-xs font-semibold text-[#5C4E47]">
                      <th className="py-3 px-4 whitespace-nowrap">Order #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Total (BDT)</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Admin Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1412]/10 text-sm">
                    {filteredOrders.map((order) => {
                      const quickAction = NEXT_STATUS_ACTION[order.status];
                      const isUpdating = updatingId === order.id;

                      return (
                        <tr key={order.id} className="hover:bg-[#FAF8F6]/70 transition-colors">
                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <span className="font-mono font-semibold text-[#1C1412] tabular-nums">
                              {order.orderCode}
                            </span>
                            <p className="text-xs text-[#7A6B63] mt-0.5 tabular-nums">
                              {new Date(order.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 align-top min-w-[160px]">
                            <p className="font-semibold text-[#1C1412]">{order.customerName}</p>
                            <p className="text-xs text-[#6E5F57] mt-0.5 tabular-nums">
                              {order.mode}
                              {order.customerPhone ? ` · ${order.customerPhone}` : ''}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 align-top min-w-[200px]">
                            <p className="text-xs text-[#3D312C] leading-relaxed">
                              {order.items
                                .map((item) => `${item.quantity}× ${item.name}`)
                                .join(', ')}
                            </p>
                            {order.statusNote && (
                              <p className="text-xs text-[#7A6B63] mt-1 italic">
                                Note: {order.statusNote}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top text-right whitespace-nowrap font-semibold text-[#1C1412] tabular-nums">
                            {formatBDT(order.total)}
                          </td>

                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <OrderStatusBadge status={order.status} />
                          </td>

                          <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-2">
                              {quickAction && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    void handleUpdateOrderStatus(order.id, quickAction.next)
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-md bg-[#D4882A] hover:bg-[#E59A38] disabled:opacity-60 text-[#1C1412] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{quickAction.label}</span>
                                </button>
                              )}

                              <select
                                aria-label={`Set status for order ${order.orderCode}`}
                                value={order.status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  void handleUpdateOrderStatus(
                                    order.id,
                                    e.target.value as OrderStatus,
                                  )
                                }
                                className="h-[34px] px-2 rounded-md border border-[#1C1412]/15 bg-white text-xs font-medium text-[#1C1412] focus:outline-none focus:border-[#D4882A] cursor-pointer"
                              >
                                {ORDER_STATUS_LIST.map((statusOption) => (
                                  <option key={statusOption} value={statusOption}>
                                    {statusOption}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => {
                                  setNoteModalOrder(order);
                                  setNoteStatus(order.status);
                                  setNoteText(order.statusNote);
                                }}
                                aria-label={`Update note for order ${order.orderCode}`}
                                className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-md border border-[#1C1412]/15 hover:border-[#D4882A] text-[#5C4E47] hover:text-[#1C1412] transition-colors cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Customer Status Note Modal */}
      {noteModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Update status note for ${noteModalOrder.orderCode}`}
          onClick={() => setNoteModalOrder(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleUpdateOrderStatus(noteModalOrder.id, noteStatus, noteText);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#1C1412]/10 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-[#1C1412]">
                Update Order {noteModalOrder.orderCode}
              </h2>
              <button
                type="button"
                onClick={() => setNoteModalOrder(null)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[#1C1412]/10 text-[#5C4E47] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="modal-status-select"
                className="block text-xs font-semibold text-[#3D312C] mb-1"
              >
                Confirmation Status
              </label>
              <select
                id="modal-status-select"
                value={noteStatus}
                onChange={(e) => setNoteStatus(e.target.value as OrderStatus)}
                className="w-full h-10 px-3 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412]"
              >
                {ORDER_STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-status-note"
                className="block text-xs font-semibold text-[#3D312C] mb-1"
              >
                Customer Note (visible in live order tracker)
              </label>
              <textarea
                id="modal-status-note"
                rows={3}
                maxLength={160}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Confirmed! Your drinks are ready at Counter 2."
                className="w-full p-3 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNoteModalOrder(null)}
                className="px-4 py-2 min-h-[38px] rounded-lg border border-[#1C1412]/15 text-xs font-semibold text-[#5C4E47] hover:text-[#1C1412] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updatingId === noteModalOrder.id}
                className="px-4 py-2 min-h-[38px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-xs font-semibold cursor-pointer"
              >
                Save &amp; Notify Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
