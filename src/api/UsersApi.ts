import type { APIRequestContext, APIResponse } from '@playwright/test';

export type UserRole = 'Admin' | 'Manager' | 'User';

export interface NewUser {
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface User extends NewUser {
  id: number;
}

/**
 * Thin client for the practice app's users API, used to arrange and verify data
 * independently of the UI (faster and more precise than clicking through the page).
 */
export class UsersApi {
  private readonly createdIds = new Set<number>();

  constructor(private readonly request: APIRequestContext) {}

  async list(): Promise<User[]> {
    const response = await this.ok(this.request.get('/api/users'));
    return ((await response.json()) as { users: User[] }).users;
  }

  /** Creates a user and remembers it, so {@link cleanup} can remove it afterwards. */
  async create(user: NewUser): Promise<User> {
    const response = await this.ok(this.request.post('/api/users', { data: user }));
    const created = (await response.json()) as User;
    this.track(created.id);
    return created;
  }

  /** Registers a user created some other way (e.g. through the UI) for cleanup. */
  track(id: number): void {
    this.createdIds.add(id);
  }

  /**
   * Deletes only the users this instance created. The API's data is shared by every client
   * on the same network, so a global "reset" would break tests running in parallel.
   */
  async cleanup(): Promise<void> {
    for (const id of this.createdIds) {
      const response = await this.request.delete(`/api/users/${id}`);
      if (![204, 404].includes(response.status())) {
        throw new Error(`Cleanup of user ${id} failed with HTTP ${response.status()}`);
      }
    }
    this.createdIds.clear();
  }

  private async ok(pending: Promise<APIResponse>): Promise<APIResponse> {
    const response = await pending;
    if (!response.ok()) {
      throw new Error(`${response.url()} → HTTP ${response.status()}: ${await response.text()}`);
    }
    return response;
  }
}
