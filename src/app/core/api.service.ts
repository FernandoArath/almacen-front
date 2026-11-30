import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

declare global {
  interface Window {
    TIENDA_API_URL?: string;
  }
}

/** Cliente HTTP compartido. TIENDA_API_URL permite cambiar el host sin recompilar. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = (
    (typeof window !== 'undefined' && window.TIENDA_API_URL) ||
    '/api'
  ).replace(/\/$/, '');

  get<T>(ruta: string): Promise<T> {
    return firstValueFrom(this.http.get<T>(`${this.base}${ruta}`, { withCredentials: true }));
  }
  post<T>(ruta: string, body: unknown): Promise<T> {
    return firstValueFrom(
      this.http.post<T>(`${this.base}${ruta}`, body, { withCredentials: true }),
    );
  }
  patch<T>(ruta: string, body: unknown): Promise<T> {
    return firstValueFrom(
      this.http.patch<T>(`${this.base}${ruta}`, body, { withCredentials: true }),
    );
  }
  put<T>(ruta: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.put<T>(`${this.base}${ruta}`, body, { withCredentials: true }));
  }
  delete<T>(ruta: string): Promise<T> {
    return firstValueFrom(this.http.delete<T>(`${this.base}${ruta}`, { withCredentials: true }));
  }
}
