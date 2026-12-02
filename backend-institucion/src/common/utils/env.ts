import { existsSync } from 'fs';
import { resolve } from 'path';

export class Environment {
  static path(dest: string) {
    const env: string | undefined = process.env.NODE_ENV;
    const fallback: string = resolve(dest + '/.env.dev');
    const filename: string = env ? '.env.' + env : 'env.dev';
    let filePath: string = resolve(dest + '/' + filename);
    if (!existsSync(filePath)) filePath = fallback;
    return filePath;
  }
}
