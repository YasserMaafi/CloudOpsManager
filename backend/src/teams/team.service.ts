import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity.js';
import { CreateTeamDto } from './dto/create-team.dto.js';
import { UpdateTeamDto } from './dto/update-team.dto.js';
import { Team } from './team.entity.js';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team) private readonly teamRepository: Repository<Team>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  findAll() {
    return this.teamRepository.find({
      relations: { members: true, projects: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const team = await this.teamRepository.findOne({
      where: { id },
      relations: { members: true, projects: true },
    });
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    return team;
  }

  async create(dto: CreateTeamDto) {
    const name = dto.name.trim();
    if (await this.teamRepository.exists({ where: { name } })) {
      throw new ConflictException('A team with this name already exists');
    }
    return this.teamRepository.save(this.teamRepository.create({ name }));
  }

  async update(id: number, dto: UpdateTeamDto) {
    const team = await this.findOne(id);
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      const duplicate = await this.teamRepository.findOne({ where: { name } });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException('A team with this name already exists');
      }
      team.name = name;
    }
    return this.teamRepository.save(team);
  }

  async remove(id: number) {
    const team = await this.findOne(id);
    if (team.projects.length > 0) {
      throw new ConflictException('Cannot delete a team with projects');
    }
    if (team.members.length > 0) {
      throw new ConflictException(
        'Cannot delete a team with members. Remove members first.',
      );
    }
    await this.teamRepository.remove(team);
  }

  async getMembers(id: number) {
    const team = await this.findOne(id);
    return team.members.map(({ id: userId, email, role }) => ({
      id: userId,
      email,
      role,
    }));
  }

  async addMember(teamId: number, userId: string) {
    const team = await this.findOne(teamId);
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.team = team;
    user.teamId = team.id;
    await this.userRepository.save(user);
    return { id: user.id, email: user.email, role: user.role, teamId: team.id };
  }

  async removeMember(teamId: number, userId: string) {
    await this.findOne(teamId);
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.teamId !== teamId) {
      throw new ConflictException('User is not a member of this team');
    }
    user.team = null;
    user.teamId = null;
    await this.userRepository.save(user);
  }
}
