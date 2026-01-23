import axios, { AxiosError } from 'axios';
import { API_CONFIG } from '@/config/api';
import { APIError } from '@/types';

// Rate limiting tracker
class RateLimiter {
  private requests: number[] = [];
  private readonly maxPerMinute = API_CONFIG.ALPHA_VANTAGE.RATE_LIMIT.PER_MINUTE;

  canMakeRequest(): boolean {
    const now = Date.now();
    // Remove requests older than 1 minute
    this.requests = this.requests.filter(time => now - time < 60000);
    return this.requests.length < this.maxPerMinute;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }

  getWaitTime(): number {
    if (this.canMakeRequest()) return 0;
    const oldest = this.requests[0];
    return 60000 - (Date.now() - oldest);
  }
}

const rateLimiter = new RateLimiter();

export class AlphaVantageClient {
  private baseURL = API_CONFIG.ALPHA_VANTAGE.BASE_URL;
  private apiKey = API_CONFIG.ALPHA_VANTAGE.API_KEY;

  async request<T>(params: Record<string, string>): Promise<T> {
    // Check rate limit
    if (!rateLimiter.canMakeRequest()) {
      const waitTime = rateLimiter.getWaitTime();
      throw {
        message: `Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds.`,
        rateLimitExceeded: true,
      } as APIError;
    }

    try {
      rateLimiter.recordRequest();

      const response = await axios.get<T>(this.baseURL, {
        params: {
          ...params,
          apikey: this.apiKey,
        },
        timeout: 10000, // 10 second timeout
      });

      // Check for API error messages
      const data = response.data as any;
      if (data['Error Message']) {
        throw {
          message: data['Error Message'],
        } as APIError;
      }

      if (data['Note']) {
        throw {
          message: 'API rate limit exceeded. Please try again later.',
          rateLimitExceeded: true,
        } as APIError;
      }

      return response.data;
    } catch (error) {
      if ((error as APIError).rateLimitExceeded) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        throw {
          message: axiosError.response?.statusText || 'Network error occurred',
          code: axiosError.code,
        } as APIError;
      }

      throw {
        message: 'An unexpected error occurred',
      } as APIError;
    }
  }

  // Helper method to get cached data (for demo purposes)
  getCachedData<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const cached = localStorage.getItem(`api_cache_${key}`);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      // Cache valid for 5 minutes
      if (Date.now() - timestamp < 300000) {
        return data as T;
      }
      return null;
    } catch {
      return null;
    }
  }

  setCachedData<T>(key: string, data: T): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(
        `api_cache_${key}`,
        JSON.stringify({ data, timestamp: Date.now() })
      );
    } catch (error) {
      console.warn('Failed to cache data:', error);
    }
  }
}

export const apiClient = new AlphaVantageClient();