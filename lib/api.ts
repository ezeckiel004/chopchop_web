import { useAuthStore, API_URL } from '@/store/auth';
import { useRestaurantStore } from '@/store/restaurant';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const restaurantId = useRestaurantStore.getState().restaurantId;
    if (restaurantId) {
      headers['X-Restaurant-Id'] = restaurantId;
    }
    return headers;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers = {
      ...this.getHeaders(),
      ...(options.headers as Record<string, string> || {}),
    };

    if (typeof FormData !== 'undefined' && options.body instanceof FormData) {
      delete headers['Content-Type'];
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (res.status === 401 && !path.includes('/auth/refresh')) {
      const refreshed = await useAuthStore.getState().refreshAccessToken();
      if (refreshed) {
        const retryHeaders = {
          ...this.getHeaders(),
          ...(options.headers as Record<string, string> || {}),
        };
        if (typeof FormData !== 'undefined' && options.body instanceof FormData) {
          delete retryHeaders['Content-Type'];
        }
        const retryRes = await fetch(`${this.baseUrl}${path}`, {
          ...options,
          headers: retryHeaders,
        });

        if (!retryRes.ok) {
          const error = await retryRes.json().catch(() => ({ message: 'Erreur serveur' }));
          throw new Error(error.message || `Erreur ${retryRes.status}`);
        }

        return retryRes.json();
      }

      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      throw new Error('Session expirée. Veuillez vous reconnecter.');
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: 'Erreur serveur' }));
      throw new Error(error.message || `Erreur ${res.status}`);
    }

    return res.json();
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'GET' });
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  upload<T>(path: string, formData: FormData): Promise<T> {
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return Promise.reject(new Error('Aucun fichier fourni'));
    }
    return new Promise<T>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        this.request<T>('/upload/base64', {
          method: 'POST',
          body: JSON.stringify({ fileBase64: base64, fileName: file.name }),
        })
          .then(resolve)
          .catch((base64Err) => {
            console.warn('[ApiClient] uploadBase64 a échoué, tentative via multipart /upload...', base64Err);
            const form = new FormData();
            form.append('file', file);
            this.request<T>('/upload', {
              method: 'POST',
              body: form,
            }).then(resolve, reject);
          });
      };
      reader.onerror = () => reject(reader.error || new Error('Lecture du fichier impossible'));
      reader.readAsDataURL(file);
    });
  }
}

export const api = new ApiClient(API_URL);
