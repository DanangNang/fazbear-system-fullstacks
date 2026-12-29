import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class ParseAnimatronicDto {
    @IsString()
    @IsNotEmpty({ message: 'Teks laporan tidak boleh kosong.' })
    @MinLength(10, { message: 'Teks laporan minimal 10 karakter.' })
    @MaxLength(1500, { message: 'Teks laporan maksimal 1500 karakter.' })
    rawText: string;

    @IsOptional()
    @IsString()
    @MaxLength(2_000_000, { message: 'Ukuran foto base64 terlalu besar.' })
    imageBase64?: string;
}