import { Injectable } from "@nestjs/common";

@Injectable()
export abstract class HashingProvider {
  abstract hashPassword(data: string): Promise<string>;
  abstract comparePassword(
    plain: string,
    hash: string,
  ): Promise<boolean>;
}
