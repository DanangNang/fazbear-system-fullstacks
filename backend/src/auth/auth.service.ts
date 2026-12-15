import {
    ConflictException,
    Injectable,
    OnModuleInit,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService implements OnModuleInit {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) { }

    // Otomatis siapkan akun Nearbys (FAZ-0001) & Michael Afton (FAZ-0005) di DB jika belum ada
    async onModuleInit() {
        const defaultPersonnel = [
            { username: 'faz-0001', guardName: 'Nearbys', password: 'fazbear1987' },
            { username: 'faz-0005', guardName: 'Michael Afton', password: 'fazbear1987' },
        ];

        for (const person of defaultPersonnel) {
            const exists = await this.prisma.user.findUnique({
                where: { username: person.username },
            });
            if (!exists) {
                const hashedPassword = await bcrypt.hash(person.password, 10);
                await this.prisma.user.create({
                    data: {
                        username: person.username,
                        guardName: person.guardName,
                        password: hashedPassword,
                    },
                });
            }
        }
    }

    // ... (method register dan login di bawahnya tetap sama persis)

    async register(dto: RegisterDto) {
        const cleanUsername = dto.username.trim().toLowerCase();

        const existingUser = await this.prisma.user.findUnique({
            where: { username: cleanUsername },
        });

        if (existingUser) {
            throw new ConflictException(
                `Security ID / Username "${dto.username}" sudah terdaftar!`,
            );
        }

        // Hash password menggunakan bcrypt (salt rounds = 10)
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                username: cleanUsername,
                guardName: dto.guardName?.trim() || dto.username.trim(),
                password: hashedPassword,
            },
        });

        return {
            message: 'Registrasi petugas keamanan berhasil!',
            user: {
                id: user.id,
                username: user.username,
                guardName: user.guardName,
                createdAt: user.createdAt,
            },
        };
    }

    async login(dto: LoginDto) {
        const cleanUsername = dto.username.trim().toLowerCase();

        const user = await this.prisma.user.findUnique({
            where: { username: cleanUsername },
        });

        if (!user) {
            throw new UnauthorizedException('Username atau password salah.');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Username atau password salah.');
        }

        const payload = {
            sub: user.id,
            username: user.username,
            guardName: user.guardName,
        };

        const accessToken = await this.jwtService.signAsync(payload);

        return {
            message: 'Login berhasil. Selamat bertugas di shift malam!',
            accessToken,
            user: {
                id: user.id,
                username: user.username,
                guardName: user.guardName,
            },
        };
    }
}