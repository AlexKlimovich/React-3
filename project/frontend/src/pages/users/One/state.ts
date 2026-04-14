import type { APIResponse, User } from '@/types';
import { makeAutoObservable, runInAction } from 'mobx';

export class State {
  user?: User = undefined;

  loading = false;

  constructor() {
    makeAutoObservable(this);
  }
  getAddress(): string | undefined {
    return this.user?.address;
  }
  load(userId: string): Promise<User | null> {
    if (userId === this.user?.uuid) return Promise.resolve(this.user);
    if (this.loading) return Promise.resolve(null);

    this.loading = true;

    return fetch(`http://localhost:8082/api/users/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((responseData: APIResponse<User>) => {
        return runInAction(() => {
          this.user = responseData.data;
          return responseData.data;
        });
      })
      .catch((err) => {
        console.error('Load error:', err);
        return null;
      })
      .finally(() => {
        runInAction(() => {
          this.loading = false;
        });
      });
  }
}
