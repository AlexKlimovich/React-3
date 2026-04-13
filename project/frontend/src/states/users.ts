import type { APIResponse, User } from '@/types';
import { runInAction, makeAutoObservable } from 'mobx';

export class UsersState {
  users: User[] = [];

  loading = false;

  constructor() {
    makeAutoObservable(this);
  }

  load() {
    if (this.loading) return;
    this.loading = true;

    fetch('http://localhost:8082/api/users', {
      method: 'GET',
    })
      .then((res) => res.json())
      .then(({ data }: APIResponse<User[]>) => {
        runInAction(() => {
          this.users = data;
        });
      })
      .catch(() => {})
      .finally(() => {
        runInAction(() => {
          this.loading = false;
        });
      });
  }
}
