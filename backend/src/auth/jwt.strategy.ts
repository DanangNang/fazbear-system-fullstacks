import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET || 'fazbear_night_shift_super_secret_key_2026',
        });
    }

    async validate(payload: { sub: number; username: string; guardName: string }) {
        return {
            userId: payload.sub,
            username: payload.username,
            guardName: payload.guardName,
        };
    }
}