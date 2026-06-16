import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class StartProcessDto {
  @IsString()
  @IsNotEmpty()
  employeeName: string;

  @IsInt()
  @Min(1)
  @Max(365)
  leaveDays: number;
}
