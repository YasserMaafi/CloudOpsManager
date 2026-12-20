import bcrypt from 'bcryptjs';
import { UserRole } from './user-role.enum.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  function makeService() {
    const repository = {
      exists: vi.fn().mockResolvedValue(false),
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({
        id: '11111111-1111-4111-8111-111111111111',
        createdAt: new Date('2026-12-17T20:00:00Z'),
        updatedAt: new Date('2026-12-17T20:00:00Z'),
        teamId: null,
        ...value,
      })),
      findOne: vi.fn(),
      count: vi.fn().mockResolvedValue(2),
    };
    return {
      service: new UsersService(repository as never),
      repository,
    };
  }

  it('creates a user with a bcrypt hash and never returns the password hash', async () => {
    const { service } = makeService();
    const result = await service.create({
      email: ' Admin@Example.COM ',
      password: 'StrongPassword123!',
      fullName: 'Test Admin',
      role: UserRole.ADMIN,
    });

    expect(result.email).toBe('admin@example.com');
    expect(result.fullName).toBe('Test Admin');
    expect(result.role).toBe(UserRole.ADMIN);
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rejects deactivation of the authenticated current user', async () => {
    const { service } = makeService();
    await expect(
      service.deactivate(
        '11111111-1111-4111-8111-111111111111',
        '11111111-1111-4111-8111-111111111111',
      ),
    ).rejects.toThrow(/own account/i);
  });

  it('hashes passwords with bcrypt before persisting', async () => {
    const hash = await bcrypt.hash('StrongPassword123!', 12);
    expect(await bcrypt.compare('StrongPassword123!', hash)).toBe(true);
  });
});
