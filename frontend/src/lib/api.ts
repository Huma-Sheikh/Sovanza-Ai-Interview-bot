// Use relative URL as fallback for production (works with Nginx proxy)
// In development, Vite proxy handles /api requests
const API_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // NEW: Enhanced error handling with try-catch for network errors
    try {
      const token = this.getToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || 'Request failed');
      }

      return response.json();
    } catch (error: any) {
      // NEW: Handle network errors, CORS errors, connection refused, etc.
      if (error instanceof TypeError) {
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          throw new Error(`Network error: Unable to connect to ${API_URL}. Please check if the backend server is running on port 3001.`);
        }
        if (error.message.includes('CORS')) {
          throw new Error(`CORS error: The backend server is not allowing requests from this origin.`);
        }
      }
      
      // If error already has a message, re-throw it
      if (error instanceof Error && error.message) {
        throw error;
      }
      
      // Fallback for any other error types
      throw new Error(`Request failed: ${error?.toString() || 'Unknown error'}`);
    }

    // OLD CODE (commented out - replaced with try-catch above)
    // const token = this.getToken();
    // const headers: Record<string, string> = {
    //   'Content-Type': 'application/json',
    //   ...(options.headers as Record<string, string> || {}),
    // };

    // if (token) {
    //   headers['Authorization'] = `Bearer ${token}`;
    // }

    // const response = await fetch(`${API_URL}${endpoint}`, {
    //   ...options,
    //   headers,
    // });

    // if (!response.ok) {
    //   const error = await response.json().catch(() => ({ error: 'Request failed' }));
    //   throw new Error(error.error || 'Request failed');
    // }

    // return response.json();
  }

  // Auth
  async signUp(email: string, password: string, fullName: string) {
    const data = await this.request<{
      message: string;
      userId: string;
      email: string;
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    });
    return data;
  }

  async verifyEmail(email: string, code: string) {
    const data = await this.request<{
      message: string;
      user: { id: string; email: string };
      profile: { id: string; email: string; fullName: string; role: string };
      token: string;
    }>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
    this.setToken(data.token);
    return data;
  }

  async resendVerificationCode(email: string) {
    return this.request<{ message: string }>('/auth/resend-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async forgotPassword(email: string) {
    return this.request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyResetCode(email: string, code: string) {
    return this.request<{ message: string }>('/auth/verify-reset-code', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    return this.request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  }

  async resendResetCode(email: string) {
    return this.request<{ message: string }>('/auth/resend-reset-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async signIn(email: string, password: string) {
    const data = await this.request<{
      user: { id: string; email: string };
      profile: { id?: string; _id?: string; email: string; fullName: string; avatarUrl: string | null; role: string } | null;
      token: string;
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    // Convert _id to id for consistency
    if (data.profile && !data.profile.id) {
      data.profile.id = data.profile._id || data.profile.id;
    }
    return data;
  }

  async getMe() {
    const data = await this.request<{
      user: { id: string; email: string };
      profile: { _id: string; email: string; fullName: string; avatarUrl: string | null; role: string } | null;
    }>('/auth/me');
    // Convert _id to id for consistency
    if (data.profile) {
      return {
        ...data,
        profile: {
          ...data.profile,
          id: data.profile._id,
        },
      };
    }
    return data;
  }

  // Profiles
  async getProfile() {
    return this.request<{
      _id: string;
      email: string;
      fullName: string;
      avatarUrl: string | null;
      role: string;
      resume: string;
      resumes?: Array<{
        id: string;
        fileName: string;
        fileType: string;
        fileData: string;
        fileSize: number;
        uploadedAt: string;
        extractedText: string;
        resumeRole: string;
      }>;
      selectedResumeId?: string | null;
      jobDescription: string;
      resumeRole: string;
      credits: number;
      subscriptionPlan: string;
    }>('/profiles/me');
  }

  async updateProfile(updates: Partial<{
    fullName: string;
    avatarUrl: string | null;
    resume: string;
    resumes?: Array<{
      id: string;
      fileName: string;
      fileType: string;
      fileData: string;
      fileSize: number;
      uploadedAt: string;
      extractedText: string;
      resumeRole: string;
    }>;
    selectedResumeId?: string | null;
    jobDescription: string;
    resumeRole: string;
    credits: number;
    subscriptionPlan: string;
  }>) {
    return this.request<{
      _id: string;
      email: string;
      fullName: string;
      avatarUrl: string | null;
      role: string;
      resume: string;
      resumes?: Array<{
        id: string;
        fileName: string;
        fileType: string;
        fileData: string;
        fileSize: number;
        uploadedAt: string;
        extractedText: string;
        resumeRole: string;
      }>;
      selectedResumeId?: string | null;
      jobDescription: string;
      resumeRole: string;
      credits: number;
      subscriptionPlan: string;
    }>('/profiles/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Templates
  async getTemplates(filters?: { category?: string; difficulty?: string; isActive?: boolean }) {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));
    
    const query = params.toString();
    return this.request<any[]>(`/templates${query ? `?${query}` : ''}`);
  }

  async getTemplate(id: string) {
    return this.request<any>(`/templates/${id}`);
  }

  async createTemplate(template: any) {
    return this.request<any>('/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    });
  }

  async updateTemplate(id: string, template: any) {
    return this.request<any>(`/templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(template),
    });
  }

  async deleteTemplate(id: string) {
    return this.request<{ message: string }>(`/templates/${id}`, {
      method: 'DELETE',
    });
  }

  // Sessions
  async getSessions() {
    return this.request<any[]>('/sessions');
  }

  async getSession(id: string) {
    return this.request<any>(`/sessions/${id}`);
  }

  async createSession(session: any) {
    return this.request<any>('/sessions', {
      method: 'POST',
      body: JSON.stringify(session),
    });
  }

  async updateSession(id: string, updates: any) {
    return this.request<any>(`/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Feedback
  async getFeedback(sessionId: string) {
    return this.request<any[]>(`/feedback/session/${sessionId}`);
  }

  async createFeedback(feedback: any) {
    return this.request<any>('/feedback', {
      method: 'POST',
      body: JSON.stringify(feedback),
    });
  }

  // Analytics
  async getAnalytics() {
    return this.request<{
      _id: string;
      userId: string;
      totalSessions: number;
      totalDurationMinutes: number;
      averageScore: number | null;
      completedSessions: number;
      lastSessionAt: string | null;
    }>('/analytics/me');
  }

  async updateAnalytics(updates: any) {
    return this.request<any>('/analytics/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Admin
  async getAdminStats() {
    return this.request<{
      totalUsers: number;
      totalSessions: number;
      activeTemplates: number;
    }>('/analytics/admin/stats');
  }

  // Billing
  async createCheckoutSession(planId: string) {
    return this.request<{ url: string; sessionId: string }>('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    });
  }

  async createPaymentIntent(data: { amount: number; planId: string }) {
    return this.request<{ clientSecret: string; planId: string; paymentIntentId?: string }>('/billing/create-payment-intent', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyPayment(paymentIntentId: string) {
    return this.request<{ success: boolean; message: string; credits: number; invoice: any }>('/billing/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ paymentIntentId }),
    });
  }

  async getBillingPlans() {
    return this.request<{
      monthly: Array<{ id: string; name: string; price: number; credits: number; interval: string }>;
      yearly: Array<{ id: string; name: string; price: number; credits: number; interval: string }>;
      topups: Array<{ id: string; name: string; price: number; credits: number; interval: null }>;
      all: Array<{ id: string; name: string; price: number; credits: number; interval: string | null }>;
    }>('/billing/plans');
  }

  async getInvoices() {
    return this.request<any[]>('/billing/invoices');
  }

  async payInvoice(invoiceId: string) {
    return this.request<{ clientSecret: string; invoiceId: string }>(`/billing/invoices/${invoiceId}/pay`, {
      method: 'POST',
    });
  }

  // Notifications
  async getNotifications(unreadOnly?: boolean) {
    const params = new URLSearchParams();
    if (unreadOnly) params.append('unreadOnly', 'true');
    return this.request<{
      notifications: Array<{
        _id: string;
        type: string;
        title: string;
        message: string;
        link: string | null;
        read: boolean;
        metadata: any;
        createdAt: string;
      }>;
      unreadCount: number;
    }>(`/notifications?${params.toString()}`);
  }

  async getUnreadNotificationCount() {
    return this.request<{ count: number }>('/notifications/unread-count');
  }

  async markNotificationAsRead(notificationId: string) {
    return this.request<any>(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead() {
    return this.request<{ message: string }>('/notifications/read-all', {
      method: 'PUT',
    });
  }

  async deleteNotification(notificationId: string) {
    return this.request<{ message: string }>(`/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  }

  async downloadInvoice(invoiceId: string) {
    const response = await fetch(`${API_URL}/billing/invoices/${invoiceId}/download`, {
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to download invoice');
    }
    return response.blob();
  }

  // Admin endpoints
  async getAdminUsers(page = 1, limit = 50) {
    return this.request<{
      users: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/admin/users?page=${page}&limit=${limit}`);
  }

  async getAdminUserDetails(userId: string) {
    return this.request<{
      profile: any;
      sessions: any[];
      analytics: any;
      invoices: any[];
    }>(`/admin/users/${userId}`);
  }

  async updateUserCredits(userId: string, credits: number) {
    return this.request<any>(`/admin/users/${userId}/credits`, {
      method: 'PUT',
      body: JSON.stringify({ credits }),
    });
  }

  async updateUserSubscription(userId: string, subscriptionPlan: string, isAdminGranted?: boolean, addCredits?: boolean) {
    return this.request<any>(`/admin/users/${userId}/subscription`, {
      method: 'PUT',
      body: JSON.stringify({ subscriptionPlan, isAdminGranted, addCredits }),
    });
  }

  async createInvoice(invoiceData: {
    userId: string;
    planId: string;
    planName: string;
    amount: number;
    credits: number;
  }) {
    return this.request<any>('/admin/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });
  }

  async getAdminInvoices(filters?: { status?: string; userId?: string }, page = 1, limit = 50) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.userId) params.append('userId', filters.userId);
    params.append('page', String(page));
    params.append('limit', String(limit));
    
    return this.request<{
      invoices: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/admin/invoices?${params.toString()}`);
  }

  async updateInvoiceStatus(invoiceId: string, status: 'paid' | 'pending' | 'failed') {
    return this.request<any>(`/admin/invoices/${invoiceId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteInvoice(invoiceId: string) {
    return this.request<{ message: string }>(`/admin/invoices/${invoiceId}`, {
      method: 'DELETE',
    });
  }

  async getAdminAnalytics() {
    return this.request<{
      overview: {
        totalUsers: number;
        totalSessions: number;
        activeTemplates: number;
        newUsersLast30Days: number;
        totalCredits: number;
      };
      usersByPlan: Array<{ _id: string; count: number }>;
      invoiceStats: Array<{ _id: string; count: number; totalAmount: number }>;
      sessionsByStatus: Array<{ _id: string; count: number }>;
      recentSessions: any[];
      recentInvoices: any[];
    }>('/admin/analytics');
  }

  async getAdminSessions(filters?: { status?: string; userId?: string; mode?: string }, page = 1, limit = 50) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.userId) params.append('userId', filters.userId);
    if (filters?.mode) params.append('mode', filters.mode);
    params.append('page', String(page));
    params.append('limit', String(limit));
    
    return this.request<{
      sessions: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/admin/sessions?${params.toString()}`);
  }

  async getAdminSessionStats() {
    return this.request<{
      totalSessions: number;
      completedSessions: number;
      activeSessions: number;
      totalDurationMinutes: number;
      sessionsByMode: Array<{ _id: string; count: number }>;
    }>('/admin/sessions/stats');
  }

  async getAdminSubscriptions(filters?: { plan?: string; status?: string }, page = 1, limit = 50) {
    const params = new URLSearchParams();
    if (filters?.plan) params.append('plan', filters.plan);
    if (filters?.status) params.append('status', filters.status);
    params.append('page', String(page));
    params.append('limit', String(limit));
    
    return this.request<{
      subscriptions: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/admin/subscriptions?${params.toString()}`);
  }

  async deactivateUser(userId: string) {
    return this.request<{ message: string; profile: any }>(`/admin/users/${userId}/deactivate`, {
      method: 'PUT',
    });
  }

  async activateUser(userId: string) {
    return this.request<{ message: string; profile: any }>(`/admin/users/${userId}/activate`, {
      method: 'PUT',
    });
  }

  async deleteUser(userId: string) {
    return this.request<{ message: string }>(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  async updateUserRole(userId: string, role: string) {
    return this.request<any>(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async getAIUsageStats() {
    return this.request<{
      totalSuggestions: number;
      usedSuggestions: number;
      usageRate: number;
      recentSuggestions: number;
    }>('/admin/ai-usage/stats');
  }

  async getAIUsage(filters?: { userId?: string; type?: string; status?: string; priority?: string }, page = 1, limit = 50) {
    const params = new URLSearchParams();
    if (filters?.userId) params.append('userId', filters.userId);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    params.append('page', String(page));
    params.append('limit', String(limit));
    
    return this.request<{
      aiUsage: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/admin/ai-usage?${params.toString()}`);
  }

  async trackAIUsage(data: {
    sessionId?: string;
    type?: string;
    suggestion?: string;
    confidence?: number;
    priority?: string;
  }) {
    return this.request<any>('/ai-usage/track', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async markAIUsageUsed(usageId: string) {
    return this.request<any>(`/ai-usage/${usageId}/used`, {
      method: 'PUT',
    });
  }
}

export const apiClient = new ApiClient();

