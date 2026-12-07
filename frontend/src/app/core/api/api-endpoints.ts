export const API_ENDPOINTS = {
  cities: {
    list: '/cities',
    bySlug: (slug: string) => `/cities/${encodeURIComponent(slug)}`,
    highlights: (slug: string) => `/cities/${encodeURIComponent(slug)}/highlights`,
  },
  services: {
    list: '/services',
    categories: '/services/categories',
  },
  places: {
    list: '/places',
    bySlug: (slug: string) => `/places/${encodeURIComponent(slug)}`,
    reviews: (slug: string) => `/places/${encodeURIComponent(slug)}/reviews`,
  },
  map: {
    markers: '/map/markers',
  },
  costEstimator: {
    presets: '/cost-estimator/presets',
    calculate: '/cost-estimator/calculate',
  },
  comparison: {
    compare: '/comparisons',
  },
  assistant: {
    conversations: '/assistant/conversations',
    messages: (conversationId: string) =>
      `/assistant/conversations/${encodeURIComponent(conversationId)}/messages`,
  },
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    forgotPassword: '/auth/forgot-password',
    session: '/auth/session',
    logout: '/auth/logout',
  },
  dashboard: {
    overview: '/dashboard/overview',
    profile: '/dashboard/profile',
    savedPlaces: '/dashboard/saved-places',
    savedCities: '/dashboard/saved-cities',
    budgetPlans: '/dashboard/budget-plans',
    activity: '/dashboard/activity',
    settings: '/dashboard/settings',
  },
  admin: {
    overview: '/admin/overview',
    cities: '/admin/cities',
    services: '/admin/services',
    verification: '/admin/verification',
    users: '/admin/users',
    reports: '/admin/reports',
    budgetData: '/admin/budget-data',
    analytics: '/admin/analytics',
    settings: '/admin/settings',
  },
} as const;
