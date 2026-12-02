import {  Inject, Injectable } from '@nestjs/common';
import {CACHE_MANAGER} from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
@Injectable()
export class ReddisManagerService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager:Cache) {}

  async set<T>(key: string, value: T, ttl: number = 0): Promise<void> {
    await this.cacheManager.set(key,value, ttl);
  }

  async get<T>(key: string): Promise<T> {
    const cached = await this.cacheManager.get(key) as T;
    return cached ? cached : null;
  }

}
