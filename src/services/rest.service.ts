import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class RestService {
  private apiUrl = environment.apiUrl;
  private apiVersion = `${this.apiUrl}/api/v1`;
  resLoginCpf = JSON.parse(<string>localStorage.getItem('resLoginCpf'));
  constructor(private http: HttpClient) {}
  private readonly platformId = inject(PLATFORM_ID);

  private get token(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      const storedToken = localStorage.getItem('tokenCpf');
      const token: unknown = storedToken ? JSON.parse(storedToken) : null;
      return typeof token === 'string' ? token : null;
    } catch {
      return null;
    }
  }

  login(body: { email: string; password: string }) {
    const httpOption = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    return this.http.post(`${this.apiVersion}/authen/login`, body, httpOption);
  }

  get_users() {
    const httpOption = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + this.token,
      },
    };

    return this.http.get(`${this.apiVersion}/users`, httpOption);
  }

  update_user(body: any) {
    const httpOption = {
      headers: {
        'Content-Type': 'application/json',
         Authorization: 'Bearer ' + this.token,
      },
    };

    return this.http.put(`${this.apiVersion}/users`, body, httpOption);
  }

  create_user(body: any) {
    const httpOption = {
      headers: {
        'Content-Type': 'application/json',
         Authorization: 'Bearer ' + this.token,
      },
    };

    return this.http.post(`${this.apiVersion}/users`, body, httpOption);
  }
}
