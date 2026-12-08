import {
    IsBoolean,
    IsInt,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class CreateAnimatronicDto {
    @IsString()
    name: string;

    @IsString()
    form: string;

    @IsOptional()
    @IsString()
    seriesGame?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(10)
    threatLevel?: number;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsBoolean()
    isPossessed?: boolean;

    @IsOptional()
    @IsString()
    behaviorNote?: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;
}