import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnimatronicDto } from './dto/create-animatronic.dto';
import { UpdateAnimatronicDto } from './dto/update-animatronic.dto';

@Injectable()
export class AnimatronicsService {
  constructor(private readonly prisma: PrismaService) { }

  // Helper untuk menjaga kompatibilitas field loggedAt di frontend
  private formatRecord(record: any) {
    return {
      ...record,
      loggedAt: record.createdAt.toISOString(),
    };
  }

  async create(createDto: CreateAnimatronicDto) {
    const cleanName = createDto.name.trim();

    const isDuplicate = await this.prisma.animatronic.findFirst({
      where: {
        isDeleted: false,
        name: {
          equals: cleanName,
          mode: 'insensitive',
        },
      },
    });

    if (isDuplicate) {
      throw new ConflictException(
        `Animatronic dengan nama "${createDto.name}" sudah terdaftar di arsip Fazbear!`,
      );
    }

    const created = await this.prisma.animatronic.create({
      data: {
        name: cleanName,
        form: createDto.form,
        seriesGame: createDto.seriesGame || null,
        threatLevel: createDto.threatLevel ?? 1,
        status: createDto.status || 'Normal',
        isPossessed: createDto.isPossessed ?? false,
        behaviorNote: createDto.behaviorNote || null,
        imageUrl: createDto.imageUrl || null,
      },
    });

    return this.formatRecord(created);
  }

  async findAll() {
    const records = await this.prisma.animatronic.findMany({
      where: { isDeleted: false },
      orderBy: { id: 'asc' },
    });

    return records.map((item) => this.formatRecord(item));
  }

  async findOne(id: number) {
    const animatronic = await this.prisma.animatronic.findFirst({
      where: { id, isDeleted: false },
    });

    if (!animatronic) {
      throw new NotFoundException(
        `Animatronic dengan ID #${id} tidak ditemukan di sistem.`,
      );
    }

    return this.formatRecord(animatronic);
  }

  async update(id: number, updateDto: UpdateAnimatronicDto) {
    await this.findOne(id);

    if (updateDto.name) {
      const cleanName = updateDto.name.trim();
      const isDuplicate = await this.prisma.animatronic.findFirst({
        where: {
          id: { not: id },
          isDeleted: false,
          name: {
            equals: cleanName,
            mode: 'insensitive',
          },
        },
      });

      if (isDuplicate) {
        throw new ConflictException(
          `Nama "${updateDto.name}" sudah digunakan oleh entitas lain!`,
        );
      }
    }

    const updated = await this.prisma.animatronic.update({
      where: { id },
      data: {
        ...(updateDto.name !== undefined && { name: updateDto.name.trim() }),
        ...(updateDto.form !== undefined && { form: updateDto.form }),
        ...(updateDto.seriesGame !== undefined && {
          seriesGame: updateDto.seriesGame,
        }),
        ...(updateDto.threatLevel !== undefined && {
          threatLevel: updateDto.threatLevel,
        }),
        ...(updateDto.status !== undefined && { status: updateDto.status }),
        ...(updateDto.isPossessed !== undefined && {
          isPossessed: updateDto.isPossessed,
        }),
        ...(updateDto.behaviorNote !== undefined && {
          behaviorNote: updateDto.behaviorNote,
        }),
        ...(updateDto.imageUrl !== undefined && {
          imageUrl: updateDto.imageUrl,
        }),
      },
    });

    return this.formatRecord(updated);
  }

  // Soft Delete: Pindahkan ke Trash (isDeleted = true)
  async remove(id: number) {
    const existing = await this.prisma.animatronic.findFirst({
      where: { id, isDeleted: false },
    });

    if (!existing) {
      throw new NotFoundException(
        `Gagal menghapus: Animatronic dengan ID #${id} tidak ditemukan.`,
      );
    }

    const deletedItem = await this.prisma.animatronic.update({
      where: { id },
      data: { isDeleted: true },
    });

    const formatted = this.formatRecord(deletedItem);
    return {
      message: `Data "${formatted.name}" (ID #${id}) dipindahkan ke Trash.`,
      deleted: formatted,
    };
  }

  // --- FITUR TRASH / RECYCLE BIN ---

  async findAllTrash() {
    const trashed = await this.prisma.animatronic.findMany({
      where: { isDeleted: true },
      orderBy: { updatedAt: 'desc' },
    });

    return trashed.map((item) => this.formatRecord(item));
  }

  async restoreFromTrash(id: number) {
    const itemToRestore = await this.prisma.animatronic.findFirst({
      where: { id, isDeleted: true },
    });

    if (!itemToRestore) {
      throw new NotFoundException(
        `Item ID #${id} tidak ditemukan di dalam Trash.`,
      );
    }

    const isDuplicateActive = await this.prisma.animatronic.findFirst({
      where: {
        isDeleted: false,
        name: {
          equals: itemToRestore.name,
          mode: 'insensitive',
        },
      },
    });

    if (isDuplicateActive) {
      throw new ConflictException(
        `Tidak dapat mengembalikan "${itemToRestore.name}" karena nama tersebut sudah aktif di Archives.`,
      );
    }

    const restored = await this.prisma.animatronic.update({
      where: { id },
      data: { isDeleted: false },
    });

    const formatted = this.formatRecord(restored);
    return {
      message: `Data "${formatted.name}" (ID #${id}) berhasil dikembalikan ke Archives.`,
      restored: formatted,
    };
  }

  async permanentDeleteFromTrash(id: number) {
    const item = await this.prisma.animatronic.findFirst({
      where: { id, isDeleted: true },
    });

    if (!item) {
      throw new NotFoundException(
        `Item ID #${id} tidak ditemukan di dalam Trash.`,
      );
    }

    await this.prisma.animatronic.delete({
      where: { id },
    });

    return {
      message: `Data "${item.name}" (ID #${id}) dihapus permanen.`,
    };
  }

  async emptyTrash() {
    await this.prisma.animatronic.deleteMany({
      where: { isDeleted: true },
    });

    return {
      message: 'Seluruh isi Trash berhasil dikosongkan.',
    };
  }

  // Poin 6 (Opsional): Query lanjutan statistik (count & groupBy)
  async getStats() {
    const totalActive = await this.prisma.animatronic.count({
      where: { isDeleted: false },
    });
    const totalTrash = await this.prisma.animatronic.count({
      where: { isDeleted: true },
    });
    const byStatus = await this.prisma.animatronic.groupBy({
      by: ['status'],
      where: { isDeleted: false },
      _count: { status: true },
    });

    return { totalActive, totalTrash, byStatus };
  }
}