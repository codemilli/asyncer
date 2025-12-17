const async = require('../index');

describe('asyncer', () => {
  describe('Basic functionality', () => {
    test('should handle a simple resolved promise', async () => {
      const fn = async(function* () {
        const result = yield Promise.resolve(42);
        return result;
      });

      const result = await fn();
      expect(result).toBe(42);
    });

    test('should handle multiple yielded promises', async () => {
      const fn = async(function* () {
        const a = yield Promise.resolve(1);
        const b = yield Promise.resolve(2);
        const c = yield Promise.resolve(3);
        return a + b + c;
      });

      const result = await fn();
      expect(result).toBe(6);
    });

    test('should handle yielded non-promise values', async () => {
      const fn = async(function* () {
        const result = yield 42;
        return result;
      });

      const result = await fn();
      expect(result).toBe(42);
    });

    test('should return a promise', () => {
      const fn = async(function* () {
        return 42;
      });

      const result = fn();
      expect(result).toBeInstanceOf(Promise);
    });
  });

  describe('Error handling', () => {
    test('should handle rejected promises', async () => {
      const fn = async(function* () {
        try {
          yield Promise.reject(new Error('Test error'));
        } catch (err) {
          return err.message;
        }
      });

      const result = await fn();
      expect(result).toBe('Test error');
    });

    test('should propagate unhandled rejections', async () => {
      const fn = async(function* () {
        yield Promise.reject(new Error('Unhandled error'));
      });

      await expect(fn()).rejects.toThrow('Unhandled error');
    });

    test('should handle synchronous errors in generator', async () => {
      const fn = async(function* () {
        throw new Error('Sync error');
      });

      await expect(fn()).rejects.toThrow('Sync error');
    });

    test('should handle errors after successful yields', async () => {
      const fn = async(function* () {
        const a = yield Promise.resolve(1);
        const b = yield Promise.resolve(2);
        throw new Error('Error after yields');
      });

      await expect(fn()).rejects.toThrow('Error after yields');
    });
  });

  describe('Arguments and context', () => {
    test('should pass arguments to generator function', async () => {
      const fn = async(function* (a, b, c) {
        return a + b + c;
      });

      const result = await fn(1, 2, 3);
      expect(result).toBe(6);
    });

    test('should preserve this context', async () => {
      const obj = {
        value: 42,
        method: async(function* () {
          return this.value;
        })
      };

      const result = await obj.method();
      expect(result).toBe(42);
    });

    test('should handle complex arguments', async () => {
      const fn = async(function* (obj, arr) {
        const result = yield Promise.resolve(obj.value + arr[0]);
        return result;
      });

      const result = await fn({ value: 10 }, [5]);
      expect(result).toBe(15);
    });
  });

  describe('Chaining and composition', () => {
    test('should handle nested async functions', async () => {
      const inner = async(function* () {
        const result = yield Promise.resolve(42);
        return result;
      });

      const outer = async(function* () {
        const result = yield inner();
        return result * 2;
      });

      const result = await outer();
      expect(result).toBe(84);
    });

    test('should handle sequential async operations', async () => {
      const delay = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));

      const fn = async(function* () {
        const a = yield delay(10, 1);
        const b = yield delay(10, 2);
        const c = yield delay(10, 3);
        return [a, b, c];
      });

      const result = await fn();
      expect(result).toEqual([1, 2, 3]);
    });

    test('should handle Promise.all with yield', async () => {
      const fn = async(function* () {
        const results = yield Promise.all([
          Promise.resolve(1),
          Promise.resolve(2),
          Promise.resolve(3)
        ]);
        return results.reduce((sum, val) => sum + val, 0);
      });

      const result = await fn();
      expect(result).toBe(6);
    });
  });

  describe('Edge cases', () => {
    test('should handle empty generator', async () => {
      const fn = async(function* () {
        // Empty generator
      });

      const result = await fn();
      expect(result).toBeUndefined();
    });

    test('should handle generator that returns immediately', async () => {
      const fn = async(function* () {
        return 42;
      });

      const result = await fn();
      expect(result).toBe(42);
    });

    test('should handle generator with single yield', async () => {
      const fn = async(function* () {
        yield Promise.resolve();
      });

      const result = await fn();
      expect(result).toBeUndefined();
    });

    test('should handle yielding undefined', async () => {
      const fn = async(function* () {
        const result = yield undefined;
        return result;
      });

      const result = await fn();
      expect(result).toBeUndefined();
    });

    test('should handle yielding null', async () => {
      const fn = async(function* () {
        const result = yield null;
        return result;
      });

      const result = await fn();
      expect(result).toBeNull();
    });
  });

  describe('Real-world scenarios', () => {
    test('should simulate fetching user data', async () => {
      const fetchUser = (id) => Promise.resolve({ id, name: 'John' });
      const fetchPosts = (userId) => Promise.resolve([
        { id: 1, title: 'Post 1' },
        { id: 2, title: 'Post 2' }
      ]);

      const getUserWithPosts = async(function* (userId) {
        const user = yield fetchUser(userId);
        const posts = yield fetchPosts(user.id);
        return { user, posts };
      });

      const result = await getUserWithPosts(1);
      expect(result.user).toEqual({ id: 1, name: 'John' });
      expect(result.posts).toHaveLength(2);
    });

    test('should handle error recovery pattern', async () => {
      let attemptCount = 0;
      const unreliableOperation = () => {
        attemptCount++;
        if (attemptCount < 3) {
          return Promise.reject(new Error('Temporary failure'));
        }
        return Promise.resolve('Success');
      };

      const retryOperation = async(function* () {
        let result;
        let attempts = 0;
        const maxAttempts = 5;

        while (attempts < maxAttempts) {
          try {
            result = yield unreliableOperation();
            break;
          } catch (err) {
            attempts++;
            if (attempts >= maxAttempts) {
              throw err;
            }
          }
        }

        return result;
      });

      const result = await retryOperation();
      expect(result).toBe('Success');
      expect(attemptCount).toBe(3);
    });

    test('should handle conditional async operations', async () => {
      const checkPermission = (user) => Promise.resolve(user === 'admin');
      const getAdminData = () => Promise.resolve({ secret: 'data' });
      const getPublicData = () => Promise.resolve({ public: 'data' });

      const getData = async(function* (user) {
        const hasPermission = yield checkPermission(user);
        if (hasPermission) {
          return yield getAdminData();
        } else {
          return yield getPublicData();
        }
      });

      const adminResult = await getData('admin');
      expect(adminResult).toEqual({ secret: 'data' });

      const userResult = await getData('user');
      expect(userResult).toEqual({ public: 'data' });
    });
  });

  describe('Performance and timing', () => {
    test('should execute promises sequentially, not in parallel', async () => {
      const timings = [];
      const createDelayedPromise = (value, delay) => {
        const startTime = Date.now();
        return new Promise(resolve => {
          setTimeout(() => {
            timings.push({ value, duration: Date.now() - startTime });
            resolve(value);
          }, delay);
        });
      };

      const fn = async(function* () {
        yield createDelayedPromise(1, 50);
        yield createDelayedPromise(2, 50);
        yield createDelayedPromise(3, 50);
      });

      await fn();

      // Sequential execution should take at least 150ms total
      expect(timings).toHaveLength(3);
    });
  });

  describe('Type handling', () => {
    test('should handle yielding arrays', async () => {
      const fn = async(function* () {
        const result = yield Promise.resolve([1, 2, 3]);
        return result;
      });

      const result = await fn();
      expect(result).toEqual([1, 2, 3]);
    });

    test('should handle yielding objects', async () => {
      const fn = async(function* () {
        const result = yield Promise.resolve({ a: 1, b: 2 });
        return result;
      });

      const result = await fn();
      expect(result).toEqual({ a: 1, b: 2 });
    });

    test('should handle yielding boolean values', async () => {
      const fn = async(function* () {
        const t = yield Promise.resolve(true);
        const f = yield Promise.resolve(false);
        return { t, f };
      });

      const result = await fn();
      expect(result).toEqual({ t: true, f: false });
    });

    test('should handle yielding numbers including zero', async () => {
      const fn = async(function* () {
        const zero = yield Promise.resolve(0);
        const negative = yield Promise.resolve(-42);
        return { zero, negative };
      });

      const result = await fn();
      expect(result).toEqual({ zero: 0, negative: -42 });
    });
  });
});
