import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { ILike, Repository } from 'typeorm';
import { User } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UpdateUserRoleDto } from './dto/update-user-role.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UserRole } from './user-role.enum.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findAll(query: QueryUsersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Record<string, unknown> = {};
    if (query.role) where.role = query.role;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [items, total] = await this.usersRepository.findAndCount({
      where: query.search
        ? [
            { ...where, email: ILike(`%${query.search.trim()}%`) },
            { ...where, fullName: ILike(`%${query.search.trim()}%`) },
          ]
        : where,
      relations: { team: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: items.map((user) => this.toPublicUser(user)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { team: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return this.toPublicUser(user);
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.usersRepository.exists({ where: { email } })) {
      throw new ConflictException('A user with this email already exists');
    }
    const user = this.usersRepository.create({
      email,
      fullName: dto.fullName?.trim() || null,
      passwordHash: await bcrypt.hash(dto.password, 12),
      role: dto.role,
      isActive: true,
    });
    return this.toPublicUser(await this.usersRepository.save(user));
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findEntity(id);
    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      const existing = await this.usersRepository.findOne({ where: { email } });
      if (existing && existing.id !== id) {
        throw new ConflictException('A user with this email already exists');
      }
      user.email = email;
    }
    if (dto.fullName !== undefined) {
      user.fullName = dto.fullName.trim() || null;
    }
    if (dto.isActive !== undefined) {
      user.isActive = dto.isActive;
    }
    return this.toPublicUser(await this.usersRepository.save(user));
  }

  async updateRole(id: string, dto: UpdateUserRoleDto) {
    const user = await this.findEntity(id);
    user.role = dto.role;
    return this.toPublicUser(await this.usersRepository.save(user));
  }

  async deactivate(id: string, authenticatedUserId: string) {
    if (id === authenticatedUserId) {
      throw new ConflictException('You cannot deactivate your own account');
    }
    const user = await this.findEntity(id);
    if (user.role === UserRole.ADMIN && user.isActive) {
      const activeAdmins = await this.usersRepository.count({
        where: { role: UserRole.ADMIN, isActive: true },
      });
      if (activeAdmins <= 1) {
        throw new ConflictException('Cannot deactivate the last active administrator');
      }
    }
    user.isActive = false;
    await this.usersRepository.save(user);
    return { status: 'ok' };
  }

  private async findEntity(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      teamId: user.teamId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
