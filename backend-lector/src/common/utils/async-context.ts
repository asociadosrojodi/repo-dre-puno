import { createHook, executionAsyncId } from 'async_hooks';
import { randomUUID } from 'crypto';

export class AsyncContext {
  private static contexts = new Map<string, Map<string, any>>();
  private static originToUid = new Map<string, string>();

  private static asyncHook = createHook({
    init: (asyncId, type, triggerAsyncId) => {
      const triggerUid = Array.from(AsyncContext.contexts.keys()).find(
        (uid) =>
          AsyncContext.contexts.get(uid)?.has('asyncId') &&
          AsyncContext.contexts.get(uid)?.get('asyncId') === triggerAsyncId,
      );

      if (triggerUid) {
        AsyncContext.contexts.set(triggerUid, new Map(AsyncContext.contexts.get(triggerUid)));
        AsyncContext.contexts.get(triggerUid)?.set('asyncId', asyncId);
      }
    },
    destroy: (asyncId) => {
      const uid = Array.from(AsyncContext.contexts.keys()).find(
        (uid) => AsyncContext.contexts.get(uid)?.get('asyncId') === asyncId,
      );
      if (uid) {
        AsyncContext.contexts.delete(uid);
        AsyncContext.originToUid.delete(uid);
      }
    },
  }).enable();

  static createContext(origin: string): string {
    const uid = randomUUID();
    AsyncContext.contexts.set(uid, new Map<string, any>().set('asyncId', executionAsyncId()));
    AsyncContext.originToUid.set(origin, uid);
    return uid;
  }

  static getContext(uid: string): Map<string, any> | undefined {
    return AsyncContext.contexts.get(uid);
  }

  static getUidForOrigin(origin: string): string | undefined {
    return AsyncContext.originToUid.get(origin);
  }

  static setValue(uid: string, key: string, value: any) {
    const context = AsyncContext.contexts.get(uid);
    if (context) {
      context.set(key, value);
    }
  }

  static getValue(uid: string, key: string): any {
    const context = AsyncContext.contexts.get(uid);
    return context ? context.get(key) : undefined;
  }
}
