class RateLimiter {
  constructor() {
    this.requests = new Map();
    this.limits = {
      login: { max: 5, window: 60000 },
      review: { max: 3, window: 300000 },
      register: { max: 3, window: 600000 },
      passwordReset: { max: 2, window: 600000 },
      contact: { max: 2, window: 300000 },
    };
  }

  checkLimit(action, identifier = 'default') {
    const limit = this.limits[action];
    if (!limit) return true;

    const key = `${action}:${identifier}`;
    const now = Date.now();
    const userRequests = this.requests.get(key) || [];
    const validRequests = userRequests.filter((time) => now - time < limit.window);

    if (validRequests.length >= limit.max) {
      return false;
    }

    validRequests.push(now);
    this.requests.set(key, validRequests);

    return true;
  }

  getRemainingAttempts(action, identifier = 'default') {
    const limit = this.limits[action];
    if (!limit) return 0;

    const key = `${action}:${identifier}`;
    const now = Date.now();
    const userRequests = this.requests.get(key) || [];
    const validRequests = userRequests.filter((time) => now - time < limit.window);

    return Math.max(0, limit.max - validRequests.length);
  }

  getWaitTime(action, identifier = 'default') {
    const limit = this.limits[action];
    if (!limit) return 0;

    const key = `${action}:${identifier}`;
    const now = Date.now();
    const userRequests = this.requests.get(key) || [];
    const validRequests = userRequests.filter((time) => now - time < limit.window);

    if (validRequests.length === 0) return 0;

    const oldestRequest = Math.min(...validRequests);
    return Math.max(0, limit.window - (now - oldestRequest));
  }

  getLimitMessage(action, identifier = 'default') {
    const remaining = this.getRemainingAttempts(action, identifier);
    const waitTime = this.getWaitTime(action, identifier);

    if (remaining > 0) {
      return `Kalan deneme hakkı: ${remaining}`;
    }

    const minutes = Math.ceil(waitTime / 60000);
    return `Çok fazla deneme. Lütfen ${minutes} dakika sonra tekrar deneyin.`;
  }

  clearLimit(action, identifier = 'default') {
    const key = `${action}:${identifier}`;
    this.requests.delete(key);
  }
}

export const rateLimiter = new RateLimiter();

export const checkRateLimit = (action, identifier) => {
  return rateLimiter.checkLimit(action, identifier);
};

export const getRemainingAttempts = (action, identifier) => {
  return rateLimiter.getRemainingAttempts(action, identifier);
};

export const getLimitMessage = (action, identifier) => {
  return rateLimiter.getLimitMessage(action, identifier);
};
