// ../../lib/std/dist/lang.js
var isDefined = (value) => value !== void 0 && value !== null;
var isNull = (value) => value === null;
var asDefined = (value, fail = "asDefined failed") => value === null || value === void 0 ? panic(getOrProvide(fail)) : value;
var isProvider = (value) => typeof value === "function";
var getOrProvide = (value) => isProvider(value) ? value() : value;
var safeExecute = (func, ...args) => func?.apply(null, args);
var Unhandled = (empty) => {
  throw new Error(`Unhandled ${empty}`);
};
var panic = (issue) => {
  throw typeof issue === "string" ? new Error(issue) : issue;
};
var assert = (condition, fail) => condition ? void 0 : panic(getOrProvide(fail));
var InaccessibleProperty = (failMessage) => new Proxy({}, { get() {
  return panic(failMessage);
} });
var SuccessResult = class {
  value;
  status = "success";
  constructor(value) {
    this.value = value;
  }
  error = InaccessibleProperty("Cannot access error when succeeded");
};
var FailureResult = class {
  error;
  status = "failure";
  constructor(error) {
    this.error = error;
  }
  value = InaccessibleProperty("Cannot access value when failed");
};
var tryCatch = (statement) => {
  try {
    return new SuccessResult(statement());
  } catch (error) {
    return new FailureResult(error);
  }
};
var EmptyExec = () => {
};

// ../../lib/std/dist/option.js
var Option;
(function(Option2) {
  Option2.wrap = (value) => isDefined(value) ? new Some(value) : Option2.None;
  Option2.from = (provider) => Option2.wrap(provider());
  Option2.tryCatch = (provider) => {
    try {
      return Option2.wrap(provider());
    } catch (_error) {
      return Option2.None;
    }
  };
  Option2.execute = (func, ...args) => Option2.wrap(func?.apply(null, args));
  Option2.async = (promise) => promise.then((value) => Option2.wrap(value), () => Option2.None);
  class Some {
    #value;
    constructor(value) {
      this.#value = asDefined(value);
    }
    unwrap() {
      return this.#value;
    }
    unwrapOrElse(_) {
      return this.#value;
    }
    unwrapOrNull() {
      return this.#value;
    }
    unwrapOrUndefined() {
      return this.#value;
    }
    contains(value) {
      return value === this.#value;
    }
    match(matchable) {
      return matchable.some(this.#value);
    }
    ifSome(run) {
      return run(this.#value);
    }
    ifAbsent(_func) {
      return void 0;
    }
    isEmpty() {
      return false;
    }
    nonEmpty() {
      return true;
    }
    map(callback) {
      return Option2.wrap(callback(this.#value));
    }
    mapOr(func, _or) {
      return func(this.#value);
    }
    flatMap(callback) {
      return callback(this.#value);
    }
    equals(other) {
      return this.unwrapOrNull() === other.unwrapOrNull();
    }
    assert(_fail) {
      return this;
    }
    toString() {
      return `{Option.Some(${this.#value})}`;
    }
    get [Symbol.toStringTag]() {
      return this.toString();
    }
  }
  Option2.Some = Some;
  Option2.None = new class {
    unwrap = (fail) => panic(isDefined(fail) ? getOrProvide(fail) : "unwrap failed");
    unwrapOrElse = (value) => getOrProvide(value);
    unwrapOrNull = () => null;
    unwrapOrUndefined = () => void 0;
    contains = (_) => false;
    match = (matchable) => matchable.none();
    ifSome = (_) => {
    };
    ifAbsent = (exec) => exec(void 0);
    isEmpty = () => true;
    nonEmpty = () => false;
    map = (_) => Option2.None;
    mapOr = (_, or) => getOrProvide(or);
    flatMap = (_) => Option2.None;
    equals = (other) => other.isEmpty();
    assert = (fail) => panic(getOrProvide(fail) ?? "assert failed");
    toString = () => "{Option.None}";
    get [Symbol.toStringTag]() {
      return this.toString();
    }
  }();
})(Option || (Option = {}));

// ../../lib/std/dist/terminable.js
var Terminable = Object.freeze({
  Empty: { terminate: EmptyExec },
  create: (exec) => ({ terminate: exec }),
  many: (...terminables) => ({ terminate: () => {
    while (terminables.length > 0) {
      terminables.pop().terminate();
    }
  } })
});

// ../../lib/std/dist/runtime-notifier.js
var RuntimeNotifier = (() => {
  let notifierOption = Option.None;
  return {
    get installed() {
      return notifierOption.nonEmpty();
    },
    info: (request) => notifierOption.match({
      none: () => Promise.resolve(),
      some: (notifier) => notifier.info(request)
    }),
    approve: (request) => notifierOption.match({
      none: () => Promise.resolve(true),
      some: (notifier) => notifier.approve(request)
    }),
    progress: (request) => notifierOption.match({
      none: () => ({ message: "", terminate: EmptyExec }),
      some: (notifier) => notifier.progress(request)
    }),
    notify: (request) => notifierOption.match({
      none: EmptyExec,
      some: (notifier) => notifier.notify(request)
    }),
    install: (notifier) => {
      assert(notifierOption.isEmpty(), "RuntimeNotification already installed");
      notifierOption = Option.wrap(notifier);
    }
  };
})();

// ../../lib/std/dist/time-span.js
var TimeSpan = class _TimeSpan {
  static createEstimator = () => {
    const startTime = performance.now();
    let output = _TimeSpan.millis(Number.POSITIVE_INFINITY);
    let seconds = 0 | 0;
    return (progress) => {
      if (progress === 0) {
        return _TimeSpan.POSITIVE_INFINITY;
      }
      if (progress >= 1) {
        return _TimeSpan.millis(0);
      }
      const elapsedTime = performance.now() - startTime;
      if (elapsedTime > seconds * 1e3) {
        output = _TimeSpan.millis(elapsedTime / progress - elapsedTime);
        seconds++;
      }
      return output;
    };
  };
  static POSITIVE_INFINITY = new _TimeSpan(Number.POSITIVE_INFINITY);
  static millis = (value) => new _TimeSpan(value);
  static seconds = (value) => new _TimeSpan(value * _TimeSpan.#MILLI_SECONDS_PER_SECOND);
  static minutes = (value) => new _TimeSpan(value * _TimeSpan.#MILLI_SECONDS_PER_MINUTE);
  static hours = (value) => new _TimeSpan(value * _TimeSpan.#MILLI_SECONDS_PER_HOUR);
  static days = (value) => new _TimeSpan(value * _TimeSpan.#MILLI_SECONDS_PER_DAY);
  static toHHMMSS = (seconds) => ((seconds / 3600 | 0) + 100).toString().slice(1) + ":" + ((seconds / 60 | 0) % 60 + 100).toString().slice(1) + ":" + (seconds % 60 + 100).toString().slice(1);
  static #MILLI_SECONDS_PER_SECOND = 1e3;
  static #MILLI_SECONDS_PER_MINUTE = 6e4;
  static #MILLI_SECONDS_PER_HOUR = 36e5;
  static #MILLI_SECONDS_PER_DAY = 864e5;
  #ms;
  constructor(ms) {
    this.#ms = ms;
  }
  millis() {
    return this.#ms;
  }
  absSeconds() {
    return Math.abs(this.#ms) / _TimeSpan.#MILLI_SECONDS_PER_SECOND;
  }
  absMinutes() {
    return Math.abs(this.#ms) / _TimeSpan.#MILLI_SECONDS_PER_MINUTE;
  }
  absHours() {
    return Math.abs(this.#ms) / _TimeSpan.#MILLI_SECONDS_PER_HOUR;
  }
  absDays() {
    return Math.abs(this.#ms) / _TimeSpan.#MILLI_SECONDS_PER_DAY;
  }
  split() {
    return {
      d: Math.floor(this.absDays()),
      h: Math.floor(this.absHours()) % 24,
      m: Math.floor(this.absMinutes()) % 60,
      s: Math.floor(this.absSeconds()) % 60
    };
  }
  isNow() {
    return this.#ms === 0;
  }
  isPast() {
    return this.#ms < 0;
  }
  isFuture() {
    return this.#ms > 0;
  }
  toUnitString() {
    let value, unit;
    const seconds = Math.floor(Math.abs(this.#ms) / 1e3);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (seconds < 60) {
      value = seconds;
      unit = "second";
    } else if (minutes < 60) {
      value = minutes;
      unit = "minute";
    } else if (hours < 24) {
      value = hours;
      unit = "hour";
    } else {
      value = days;
      unit = "day";
    }
    return new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "long" }).format(value * Math.sign(this.#ms), unit);
  }
  toString() {
    if (isNaN(this.#ms)) {
      return "NaN";
    }
    if (!isFinite(this.#ms)) {
      return "\u221E";
    }
    const { d, h, m, s } = this.split();
    if (d > 0) {
      return [
        _TimeSpan.#quantity("d", d),
        _TimeSpan.#quantity("h", h),
        _TimeSpan.#quantity("m", m),
        _TimeSpan.#quantity("s", s)
      ].join(", ");
    } else if (h > 0) {
      return [
        _TimeSpan.#quantity("h", h),
        _TimeSpan.#quantity("m", m),
        _TimeSpan.#quantity("s", s)
      ].join(", ");
    } else if (m > 0) {
      return [_TimeSpan.#quantity("m", m), _TimeSpan.#quantity("s", s)].join(", ");
    } else if (s > 0) {
      return _TimeSpan.#quantity("s", s);
    } else {
      return "now";
    }
  }
  static #quantity = (name, count) => {
    switch (name) {
      case "d":
        return `${count} ${count < 2 ? "day" : "days"}`;
      case "h":
        return `${count} ${count < 2 ? "hour" : "hours"}`;
      case "m":
        return `${count} ${count < 2 ? "minute" : "minutes"}`;
      case "s":
        return `${count} ${count < 2 ? "second" : "seconds"}`;
      default:
        return Unhandled(name);
    }
  };
};

// ../../lib/runtime/dist/wait.js
var Wait;
(function(Wait2) {
  Wait2.frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
  Wait2.frames = (numFrames) => new Promise((resolve) => {
    let count = numFrames;
    const callback = () => {
      if (--count <= 0) {
        resolve();
      } else {
        requestAnimationFrame(callback);
      }
    };
    requestAnimationFrame(callback);
  });
  Wait2.timeSpan = (time, ...args) => new Promise((resolve) => setTimeout(resolve, time.millis(), ...args));
  Wait2.event = (target, type) => new Promise((resolve) => target.addEventListener(type, resolve, { once: true }));
  Wait2.observable = (observable) => new Promise((resolve) => {
    const terminable = observable.subscribe(() => {
      terminable.terminate();
      resolve();
    });
  });
  Wait2.complete = (generator) => new Promise((resolve, reject) => {
    const interval = setInterval(() => {
      const { status, value: next, error } = tryCatch(() => generator.next());
      if (status === "success") {
        const { done, value } = next;
        if (done) {
          clearInterval(interval);
          resolve(value);
        }
      } else {
        clearInterval(interval);
        reject(error);
      }
    }, 0);
  });
})(Wait || (Wait = {}));

// ../../lib/runtime/dist/promises.js
var IntervalRetryOption = class {
  maxRetry;
  timeSpan;
  #count = 0 | 0;
  constructor(maxRetry, timeSpan) {
    this.maxRetry = maxRetry;
    this.timeSpan = timeSpan;
  }
  retry(reason, exec) {
    if (++this.#count === this.maxRetry) {
      return false;
    }
    console.debug(`${reason} > will retry in ${this.timeSpan.toString()}`);
    setTimeout(exec, this.timeSpan.millis());
    return true;
  }
};
var Promises;
(function(Promises2) {
  class ResolveResult {
    value;
    status = "resolved";
    constructor(value) {
      this.value = value;
    }
    error = InaccessibleProperty("Cannot access error when promise is resolved");
  }
  Promises2.ResolveResult = ResolveResult;
  class RejectedResult {
    error;
    status = "rejected";
    constructor(error) {
      this.error = error;
    }
    value = InaccessibleProperty("Cannot access value when promise is rejected");
  }
  Promises2.RejectedResult = RejectedResult;
  Promises2.makeAbortable = async (owner, promise) => {
    let running = true;
    owner.own(Terminable.create(() => running = false));
    return new Promise((resolve, reject) => promise.then((value) => {
      if (running) {
        resolve(value);
      }
    }, (reason) => {
      if (running) {
        reject(reason);
      }
    }));
  };
  Promises2.tryCatch = (promise) => promise.then((value) => new ResolveResult(value), (error) => new RejectedResult(error));
  const DefaultRetryOption = new IntervalRetryOption(3, TimeSpan.seconds(3));
  Promises2.retry = (factory, retryOption = DefaultRetryOption) => factory().catch((reason) => new Promise((resolve, reject) => {
    const onFailure = (reason2) => {
      if (!retryOption.retry(reason2, () => factory().then((value) => resolve(value), onFailure))) {
        reject(reason2);
      }
    };
    onFailure(reason);
  }));
  Promises2.guardedRetry = (factory, retryIf) => {
    const attempt = async (count = 0) => {
      try {
        return await factory();
      } catch (reason) {
        if (retryIf(reason, ++count)) {
          console.debug(`retry after failure (online: ${navigator.onLine}):`, reason);
          await Wait.timeSpan(TimeSpan.seconds(1));
          return attempt(count);
        }
        throw new Error(`Failed after ${count} retries: ${reason}`);
      }
    };
    return attempt();
  };
  Promises2.approvedRetry = (factory, approve) => {
    const attempt = async () => {
      try {
        return await factory();
      } catch (reason) {
        if (RuntimeNotifier.installed && await RuntimeNotifier.approve(approve(reason))) {
          return attempt();
        }
        throw reason;
      }
    };
    return attempt();
  };
  Promises2.delay = (promise, timeSpan) => Promise.all([promise, Wait.timeSpan(timeSpan)]).then(([value]) => value);
  Promises2.fail = (_promise, reason = "fail") => Promise.reject(reason);
  Promises2.timeout = (promise, timeSpan, fail) => {
    return new Promise((resolve, reject) => {
      let running = true;
      const timeout = setTimeout(() => {
        running = false;
        reject(new Error(fail ?? "timeout"));
      }, timeSpan.millis());
      promise.then((value) => {
        if (running) {
          resolve(value);
        }
      }, (reason) => {
        if (running) {
          reject(reason);
        }
      }).finally(() => clearTimeout(timeout));
    });
  };
  Promises2.sequentialAll = (factories) => factories.reduce((promise, factory) => promise.then(async (results) => [...results, await factory()]), Promise.resolve([]));
  Promises2.sequentialize = (handler) => {
    let lastPromise = Promise.resolve();
    return (arg) => {
      const execute = () => handler(arg);
      const currentPromise = lastPromise.then(execute, execute);
      lastPromise = currentPromise.catch(() => {
      });
      return currentPromise;
    };
  };
  Promises2.memoizeAsync = (factory, timeout) => {
    let resolving = null;
    let lastCall = Date.now();
    return () => {
      const now = Date.now();
      if (isNull(resolving) || isDefined(timeout) && now - lastCall > timeout.millis()) {
        lastCall = now;
        resolving = factory();
        resolving.catch((error) => {
          resolving = null;
          return error;
        });
      }
      return resolving;
    };
  };
  Promises2.allWithLimit = async (tasks, limit = 1) => {
    const results = new Array(tasks.length);
    let index = 0;
    let hasError = false;
    const run = async () => {
      while (index < tasks.length && !hasError) {
        const i = index++;
        try {
          const value = await tasks[i]();
          if (!hasError) {
            results[i] = value;
          }
        } catch (reason) {
          hasError = true;
          throw reason;
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, run));
    return results;
  };
  Promises2.allSettledWithLimit = async (tasks, limit = 1) => {
    const results = new Array(tasks.length);
    let index = 0;
    const run = async () => {
      while (index < tasks.length) {
        const i = index++;
        try {
          const value = await tasks[i]();
          results[i] = { status: "fulfilled", value };
        } catch (reason) {
          results[i] = { status: "rejected", reason };
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, run));
    return results;
  };
  class Limit {
    max;
    #waiting;
    #running = 0 | 0;
    constructor(max = 1) {
      this.max = max;
      this.#waiting = [];
    }
    async add(provider) {
      if (this.#running < this.max) {
        this.#running++;
        return provider().finally(() => this.#continue());
      } else {
        const resolvers = Promise.withResolvers();
        this.#waiting.push([provider, resolvers]);
        return resolvers.promise.finally(() => this.#continue());
      }
    }
    #continue() {
      assert(this.#running > 0, "Internal Error in Promises.Limit");
      if (--this.#running < this.max) {
        if (this.#waiting.length > 0) {
          const [provider, { resolve, reject }] = this.#waiting.shift();
          this.#running++;
          provider().then(resolve, reject);
        }
      }
    }
  }
  Promises2.Limit = Limit;
  class Latest {
    #onResolve;
    #onReject;
    #onFinally;
    #latest = Option.None;
    constructor(onResolve, onReject, onFinally) {
      this.#onResolve = onResolve;
      this.#onReject = onReject;
      this.#onFinally = onFinally;
    }
    update(promise) {
      this.#latest = Option.wrap(promise);
      promise.then((value) => {
        if (this.#latest.contains(promise)) {
          this.#onResolve(value);
        }
      }).catch((reason) => {
        if (this.#latest.contains(promise)) {
          this.#onReject(reason);
        }
      }).finally(() => {
        if (this.#latest.contains(promise)) {
          this.terminate();
          safeExecute(this.#onFinally);
        }
      });
    }
    terminate() {
      this.#latest = Option.None;
    }
  }
  Promises2.Latest = Latest;
})(Promises || (Promises = {}));

// src/Failure.ts
var Failure = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
  status;
};

// src/Assets.ts
var Assets;
((Assets2) => {
  const GiB = 1024 ** 3;
  Assets2.StorageLimit = 9 * GiB;
  Assets2.SizeLimit = 2 * GiB;
  Assets2.PartSize = 64 * 1024 ** 2;
  const MetaLimit = 64 * 1024;
  const Kinds = /* @__PURE__ */ new Set(["sample", "soundfont", "cover", "plugin"]);
  const UnusedLifetime = 24 * 60 * 60 * 1e3;
  const keyOf = (id) => `assets/${id}`;
  Assets2.missing = async (env, ids) => {
    const list = JSON.stringify(ids);
    await env.DB.prepare("UPDATE assets SET used_at = ? WHERE uploaded = 1 AND id IN (SELECT value FROM json_each(?))").bind(Date.now(), list).run();
    const { results } = await env.DB.prepare(
      "SELECT id FROM assets WHERE uploaded = 1 AND id IN (SELECT value FROM json_each(?))"
    ).bind(list).all();
    const present = new Set(results.map(({ id }) => id));
    return ids.filter((id) => !present.has(id));
  };
  Assets2.usedStorage = async (env) => {
    const row = await env.DB.prepare(`SELECT
            (SELECT COALESCE(SUM(size), 0) FROM assets) + (SELECT COALESCE(SUM(size), 0) FROM versions) AS used`).first();
    return row?.used ?? 0;
  };
  Assets2.reserve = async (env, { id, kind, size, meta }) => {
    if (!Kinds.has(kind) || !Number.isInteger(size) || size <= 0 || size > Assets2.SizeLimit || meta.length > MetaLimit) {
      throw new Failure(400, "This file cannot be stored");
    }
    await env.DB.prepare("DELETE FROM assets WHERE id = ? AND uploaded = 0").bind(id).run();
    const { meta: { changes } } = await env.DB.prepare(`INSERT INTO assets (id, kind, size, meta, used_at)
            SELECT ?1, ?2, ?3, ?4, ?5 WHERE ?3 + (SELECT COALESCE(SUM(size), 0) FROM assets)
                + (SELECT COALESCE(SUM(size), 0) FROM versions) <= ?6
            ON CONFLICT(id) DO UPDATE SET used_at = excluded.used_at`).bind(id, kind, size, meta, Date.now(), Assets2.StorageLimit).run();
    if (changes === 0) {
      throw new Failure(507, "The cloud storage is full");
    }
  };
  const pending = async (env, id) => {
    const row = await env.DB.prepare("SELECT size, uploaded FROM assets WHERE id = ?").bind(id).first();
    if (isNull(row)) {
      throw new Failure(404, "This upload was not announced");
    }
    if (row.uploaded === 1) {
      throw new Failure(409, "This file is stored already");
    }
    return row;
  };
  const finish = async (env, id, expected, stored) => {
    if (stored !== expected) {
      await env.FILES.delete(keyOf(id));
      throw new Failure(400, "The file arrived incomplete");
    }
    await env.DB.prepare("UPDATE assets SET uploaded = 1, used_at = ? WHERE id = ?").bind(Date.now(), id).run();
  };
  Assets2.store = async (env, id, request) => {
    const { size } = await pending(env, id);
    if (isNull(request.body) || Number(request.headers.get("Content-Length")) !== size) {
      throw new Failure(400, "The file has the wrong size");
    }
    const object = await env.FILES.put(keyOf(id), request.body);
    await finish(env, id, size, object?.size ?? 0);
  };
  Assets2.beginParts = async (env, id) => {
    await pending(env, id);
    return (await env.FILES.createMultipartUpload(keyOf(id))).uploadId;
  };
  Assets2.storePart = async (env, id, uploadId, part, request) => {
    const { size } = await pending(env, id);
    const length = Number(request.headers.get("Content-Length"));
    const validPart = Number.isInteger(part) && part > 0 && part <= Math.ceil(size / Assets2.PartSize);
    if (isNull(request.body) || !validPart || !(length > 0 && length <= Assets2.PartSize)) {
      throw new Failure(400, "The part has the wrong size");
    }
    return env.FILES.resumeMultipartUpload(keyOf(id), uploadId).uploadPart(part, request.body);
  };
  Assets2.finishParts = async (env, id, uploadId, parts) => {
    const { size } = await pending(env, id);
    const object = await env.FILES.resumeMultipartUpload(keyOf(id), uploadId).complete([...parts]);
    await finish(env, id, size, object.size);
  };
  Assets2.read = async (env, id) => (0, Assets2.fileResponse)(env, keyOf(id));
  Assets2.fileResponse = async (env, key) => {
    const object = await env.FILES.get(key);
    if (isNull(object)) {
      throw new Failure(404, "This file is gone");
    }
    return new Response(object.body, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(object.size),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store"
      }
    });
  };
  Assets2.cleanUp = async (env) => {
    const unused = `used_at < ? AND NOT EXISTS (SELECT 1 FROM version_assets WHERE asset_id = assets.id)`;
    const before = Date.now() - UnusedLifetime;
    const { results } = await env.DB.prepare(`DELETE FROM assets WHERE id IN
            (SELECT id FROM assets WHERE ${unused} LIMIT 500) RETURNING id`).bind(before).all();
    if (results.length > 0) {
      await env.FILES.delete(results.map(({ id }) => keyOf(id)));
    }
  };
})(Assets || (Assets = {}));

// src/Discord.ts
var Discord;
((Discord2) => {
  const Api = "https://discord.com/api/v10";
  const UserAgent = "DiscordBot (https://github.com/andyscodestuff/darklabs, 1.0)";
  Discord2.loginUrl = (env, redirectUri, state) => `https://discord.com/oauth2/authorize?${new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    response_type: "code",
    scope: "identify",
    redirect_uri: redirectUri,
    state
  })}`;
  Discord2.identify = async (env, fetcher, code, redirectUri) => {
    const tokenResponse = await fetcher(`${Api}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UserAgent },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        code
      }).toString()
    });
    if (!tokenResponse.ok) {
      return panic(`Discord token request failed (${tokenResponse.status})`);
    }
    const { access_token } = await tokenResponse.json();
    if (!isDefined(access_token)) {
      return panic("Discord sent no token");
    }
    const userResponse = await fetcher(`${Api}/users/@me`, {
      headers: { "Authorization": `Bearer ${access_token}`, "User-Agent": UserAgent }
    });
    if (!userResponse.ok) {
      return panic(`Discord user request failed (${userResponse.status})`);
    }
    const { id, username } = await userResponse.json();
    return isDefined(id) && isDefined(username) ? { id, username } : panic("Discord sent no user");
  };
  Discord2.hasRole = async (env, fetcher, userId) => {
    const response = await fetcher(`${Api}/guilds/${env.DISCORD_SERVER_ID}/members/${userId}`, {
      headers: { "Authorization": `Bot ${env.DISCORD_BOT_TOKEN}`, "User-Agent": UserAgent }
    });
    const body = await response.json();
    if (response.status === 404 && body.code === 10007) {
      return false;
    }
    if (!response.ok) {
      return panic(`Discord member request failed (${response.status}, code ${body.code})`);
    }
    return body.roles?.includes(env.DISCORD_ROLE_ID) ?? false;
  };
  Discord2.post = async (env, fetcher, content, users) => {
    const response = await fetcher(`${Api}/channels/${env.DISCORD_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        "Authorization": `Bot ${env.DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent": UserAgent
      },
      // names in the text must not ping anybody else
      body: JSON.stringify({ content, allowed_mentions: { parse: [], users } })
    });
    if (response.ok) {
      return;
    }
    console.error("Discord message failed", response.status, await response.text());
    throw new Failure(502, response.status === 403 ? "The bot is not allowed to write in the reminder channel" : response.status === 404 ? "The bot can't find the reminder channel, check DISCORD_CHANNEL_ID" : `Discord refused the message (${response.status})`);
  };
})(Discord || (Discord = {}));

// src/Env.ts
var Env;
((Env2) => {
  Env2.isSet = (value) => isDefined(value) && value.length > 0;
  Env2.missing = (env) => Object.entries({
    DB: isDefined(env.DB),
    FILES: isDefined(env.FILES),
    DISCORD_CLIENT_ID: (0, Env2.isSet)(env.DISCORD_CLIENT_ID),
    DISCORD_CLIENT_SECRET: (0, Env2.isSet)(env.DISCORD_CLIENT_SECRET),
    DISCORD_BOT_TOKEN: (0, Env2.isSet)(env.DISCORD_BOT_TOKEN),
    DISCORD_SERVER_ID: (0, Env2.isSet)(env.DISCORD_SERVER_ID),
    DISCORD_ROLE_ID: (0, Env2.isSet)(env.DISCORD_ROLE_ID)
  }).filter(([_, present]) => !present).map(([name]) => name);
  Env2.isComplete = (env) => (0, Env2.missing)(env).length === 0;
})(Env || (Env = {}));

// src/Sessions.ts
var Sessions;
((Sessions2) => {
  Sessions2.Lifetime = TimeSpan.days(30);
  const RoleCheckInterval = TimeSpan.days(1);
  const RoleCheckGrace = TimeSpan.days(3);
  const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  Sessions2.randomToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = async (token) => toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
  Sessions2.create = async (env, { id, username }) => {
    const token = (0, Sessions2.randomToken)();
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),
      env.DB.prepare(`INSERT INTO users (id, username, role_checked_at) VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET username = excluded.username, role_checked_at = excluded.role_checked_at`).bind(id, username, now),
      env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").bind(await hash(token), id, now + Sessions2.Lifetime.millis())
    ]);
    return token;
  };
  Sessions2.find = async (env, fetcher, token) => {
    const row = await env.DB.prepare(`SELECT users.id, users.username, users.role_checked_at, sessions.expires_at
            FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ?`).bind(await hash(token)).first();
    const now = Date.now();
    if (isNull(row) || row.expires_at < now) {
      return Option.None;
    }
    const { id, username, role_checked_at } = row;
    const age = now - role_checked_at;
    if (age < RoleCheckInterval.millis()) {
      return Option.wrap({ id, username });
    }
    const { status, value: hasRole, error } = await Promises.tryCatch(Discord.hasRole(env, fetcher, id));
    if (status === "rejected") {
      console.warn("role check failed", error);
      return age < RoleCheckGrace.millis() ? Option.wrap({ id, username }) : Option.None;
    }
    if (!hasRole) {
      await (0, Sessions2.removeAll)(env, id);
      return Option.None;
    }
    await env.DB.prepare("UPDATE users SET role_checked_at = ? WHERE id = ?").bind(now, id).run();
    return Option.wrap({ id, username });
  };
  Sessions2.remove = async (env, token) => {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hash(token)).run();
  };
  Sessions2.removeAll = async (env, userId) => {
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run();
  };
  Sessions2.deleteUser = async (env, userId) => {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
      env.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId)
    ]);
  };
})(Sessions || (Sessions = {}));

// src/Invites.ts
var Invites;
((Invites2) => {
  const Lifetime = 7 * 24 * 60 * 60 * 1e3;
  const CodeLength = 32;
  Invites2.link = async (env, projectId) => {
    const now = Date.now();
    const row = await env.DB.prepare(`INSERT INTO invites (project_id, code, expires_at) VALUES (?1, ?2, ?3)
            ON CONFLICT(project_id) DO UPDATE SET expires_at = excluded.expires_at,
                code = CASE WHEN invites.expires_at > ?4 THEN invites.code ELSE excluded.code END
            RETURNING code`).bind(projectId, Sessions.randomToken().substring(0, CodeLength), now + Lifetime, now).first();
    if (isNull(row)) {
      throw new Failure(500, "Could not create the invite link");
    }
    return row.code;
  };
  Invites2.accept = async (env, code, userId) => {
    const row = await env.DB.prepare(`SELECT project_id FROM invites
            JOIN projects ON projects.id = project_id WHERE code = ? AND expires_at > ? AND deleted_at IS NULL`).bind(code, Date.now()).first();
    if (isNull(row)) {
      throw new Failure(410, "This invite link has ended. Ask for a new one.");
    }
    await Members.add(env, row.project_id, userId);
    return row.project_id;
  };
  Invites2.reset = async (env, projectId) => {
    await env.DB.prepare("DELETE FROM invites WHERE project_id = ?").bind(projectId).run();
  };
})(Invites || (Invites = {}));

// src/Members.ts
var Members;
((Members2) => {
  Members2.list = async (env, projectId, userId) => {
    const { results } = await env.DB.prepare(`SELECT users.id, username FROM members
            JOIN users ON users.id = members.user_id WHERE project_id = ? ORDER BY joined_at, members.rowid`).bind(projectId).all();
    return results.map(({ id, username }, index) => ({ id, username, isOwner: index === 0, isYou: id === userId }));
  };
  Members2.add = async (env, projectId, userId) => {
    await env.DB.prepare(`INSERT OR IGNORE INTO members (project_id, user_id, permission, joined_at)
            VALUES (?, ?, 'edit', ?)`).bind(projectId, userId, Date.now()).run();
  };
  Members2.remove = async (env, projectId, userId) => {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM editors WHERE project_id = ? AND user_id = ?").bind(projectId, userId),
      env.DB.prepare("DELETE FROM members WHERE project_id = ? AND user_id = ?").bind(projectId, userId)
    ]);
  };
  Members2.removeOther = async (env, projectId, userId, otherId) => {
    const members = await (0, Members2.list)(env, projectId, userId);
    if (!members.some(({ isOwner, isYou }) => isOwner && isYou)) {
      throw new Failure(403, "Only the owner can remove members");
    }
    if (otherId === userId) {
      throw new Failure(400, "Stop sharing to leave the project");
    }
    await Invites.reset(env, projectId);
    await (0, Members2.remove)(env, projectId, otherId);
  };
})(Members || (Members = {}));

// src/Editors.ts
var Editors;
((Editors2) => {
  const Lifetime = 3 * 60 * 1e3;
  Editors2.oldestSign = () => Date.now() - Lifetime;
  Editors2.hold = async (env, projectId, userId, client, takeOver) => {
    const { meta: { changes } } = await env.DB.prepare(`INSERT INTO editors (project_id, user_id, client, seen_at)
            VALUES (?1, ?2, ?3, ?4) ON CONFLICT(project_id) DO UPDATE
            SET user_id = excluded.user_id, client = excluded.client, seen_at = excluded.seen_at
            WHERE editors.client = excluded.client OR editors.seen_at <= ?5
                OR (?6 = 1 AND editors.user_id = excluded.user_id)`).bind(projectId, userId, client, Date.now(), (0, Editors2.oldestSign)(), takeOver ? 1 : 0).run();
    if (changes > 0) {
      return null;
    }
    const row = await env.DB.prepare(`SELECT users.id, username FROM editors
            JOIN users ON users.id = editors.user_id WHERE project_id = ?`).bind(projectId).first();
    return isNull(row) ? null : { username: row.username, isYou: row.id === userId };
  };
  Editors2.release = async (env, projectId, client) => {
    await env.DB.prepare("DELETE FROM editors WHERE project_id = ? AND client = ?").bind(projectId, client).run();
  };
})(Editors || (Editors = {}));

// src/Projects.ts
var Projects;
((Projects2) => {
  const FileLimit = 64 * 1024 ** 2;
  const MetaLimit = 256 * 1024;
  const Day = 24 * 60 * 60 * 1e3;
  const KeptSaves = 10;
  const KeptDays = 7;
  Projects2.list = async (env, userId) => {
    const { results } = await env.DB.prepare(`SELECT projects.id, versions.version, versions.meta,
                versions.saved_at AS savedAt, users.username AS savedBy, kept_at, reminded_at, deleted_at,
                (SELECT COUNT(*) FROM members WHERE members.project_id = projects.id) AS members,
                (SELECT username FROM editors JOIN users ON users.id = editors.user_id
                    WHERE editors.project_id = projects.id AND editors.seen_at > ?1) AS editor
            FROM members AS mine
            JOIN projects ON projects.id = mine.project_id
            JOIN versions ON versions.project_id = projects.id AND versions.version = projects.version
            LEFT JOIN users ON users.id = versions.saved_by
            WHERE mine.user_id = ?2 ORDER BY versions.saved_at DESC`).bind(Editors.oldestSign(), userId).all();
    const now = Date.now();
    return results.map(({ meta, kept_at, reminded_at, deleted_at, ...rest }) => ({
      ...rest,
      meta: JSON.parse(meta),
      deletesAt: isNull(deleted_at) ? CleanUp.deletionTime(Math.max(kept_at, rest.savedAt), reminded_at, now) : null,
      restorableUntil: isNull(deleted_at) ? null : CleanUp.restorableUntil(deleted_at)
    }));
  };
  Projects2.requireMember = async (env, projectId, userId) => {
    const row = await env.DB.prepare(`SELECT deleted_at FROM members
            JOIN projects ON projects.id = project_id WHERE project_id = ? AND user_id = ?`).bind(projectId, userId).first();
    if (isNull(row)) {
      throw new Failure(404, "This project is not shared with you");
    }
    if (!isNull(row.deleted_at)) {
      throw new Failure(410, "Nobody used this project for 30 days, so it was deleted. You can restore it in the Shared tab");
    }
  };
  Projects2.latest = async (env, projectId) => {
    const row = await env.DB.prepare("SELECT version FROM projects WHERE id = ?").bind(projectId).first();
    return row?.version ?? 0;
  };
  Projects2.versions = async (env, projectId) => {
    const { results } = await env.DB.prepare(`SELECT version, saved_at AS savedAt, users.username AS savedBy
            FROM versions LEFT JOIN users ON users.id = versions.saved_by WHERE project_id = ? ORDER BY version DESC`).bind(projectId).all();
    return results;
  };
  Projects2.version = async (env, projectId, version2) => {
    const row = await env.DB.prepare("SELECT meta FROM versions WHERE project_id = ? AND version = ?").bind(projectId, version2).first();
    if (isNull(row)) {
      throw new Failure(404, "This version is gone");
    }
    const { results } = await env.DB.prepare(`SELECT assets.id, kind, size, meta FROM version_assets
            JOIN assets ON assets.id = version_assets.asset_id WHERE project_id = ? AND version = ?`).bind(projectId, version2).all();
    return {
      version: version2,
      meta: JSON.parse(row.meta),
      assets: results.map(({ meta, ...rest }) => ({ ...rest, meta: JSON.parse(meta) }))
    };
  };
  Projects2.readFile = async (env, projectId, version2) => {
    const row = await env.DB.prepare("SELECT file FROM versions WHERE project_id = ? AND version = ?").bind(projectId, version2).first();
    if (isNull(row)) {
      throw new Failure(404, "This version is gone");
    }
    return Assets.fileResponse(env, row.file);
  };
  Projects2.readAsset = async (env, projectId, assetId) => {
    const row = await env.DB.prepare("SELECT 1 FROM version_assets WHERE project_id = ? AND asset_id = ? LIMIT 1").bind(projectId, assetId).first();
    if (isNull(row)) {
      throw new Failure(404, "This file does not belong to the project");
    }
    return Assets.read(env, assetId);
  };
  Projects2.store = async (env, { projectId, userId, base, meta, assets, file }) => {
    if (file.byteLength === 0 || file.byteLength > FileLimit || meta.length > MetaLimit) {
      throw new Failure(400, "This project cannot be stored");
    }
    const current = await (0, Projects2.latest)(env, projectId);
    if (current > 0 || base > 0) {
      await (0, Projects2.requireMember)(env, projectId, userId);
    }
    if (current !== base) {
      throw new Failure(409, "Somebody saved a newer version");
    }
    if ((await Assets.missing(env, assets)).length > 0) {
      throw new Failure(422, "Some files are not uploaded");
    }
    if (await Assets.usedStorage(env) + file.byteLength > Assets.StorageLimit) {
      throw new Failure(507, "The cloud storage is full");
    }
    const version2 = base + 1;
    const now = Date.now();
    const key = `projects/${projectId}/${crypto.randomUUID()}.od`;
    await env.FILES.put(key, file);
    const created = base === 0 ? [
      env.DB.prepare("INSERT INTO projects (id, version) VALUES (?, 0)").bind(projectId),
      env.DB.prepare("INSERT INTO members (project_id, user_id, permission, joined_at) VALUES (?, ?, 'edit', ?)").bind(projectId, userId, now)
    ] : [];
    const { status, error } = await Promises.tryCatch(env.DB.batch([
      ...created,
      env.DB.prepare(`INSERT INTO versions (project_id, version, file, size, meta, saved_at, saved_by)
                VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(projectId, version2, key, file.byteLength, meta, now, userId),
      env.DB.prepare(`INSERT INTO version_assets (project_id, version, asset_id)
                SELECT DISTINCT ?, ?, value FROM json_each(?)`).bind(projectId, version2, JSON.stringify(assets)),
      env.DB.prepare("UPDATE projects SET version = ? WHERE id = ?").bind(version2, projectId)
    ]));
    if (status === "rejected") {
      await env.FILES.delete(key);
      if (await (0, Projects2.latest)(env, projectId) !== base) {
        throw new Failure(409, "Somebody saved a newer version");
      }
      throw error;
    }
    await tidy(prune(env, projectId, now));
    return version2;
  };
  const tidy = async (promise) => {
    const { status, error } = await Promises.tryCatch(promise);
    if (status === "rejected") {
      console.error("clean-up failed", error);
    }
  };
  const prune = async (env, projectId, now) => {
    const { results } = await env.DB.prepare(
      "SELECT version, saved_at FROM versions WHERE project_id = ? ORDER BY version DESC"
    ).bind(projectId).all();
    const outdated = (0, Projects2.outdatedVersions)(results, now);
    if (outdated.length > 0) {
      const { results: removed } = await env.DB.prepare(`DELETE FROM versions WHERE project_id = ?
                AND version IN (SELECT value FROM json_each(?)) RETURNING file`).bind(projectId, JSON.stringify(outdated)).all();
      if (removed.length > 0) {
        await env.FILES.delete(removed.map(({ file }) => file));
      }
    }
    await Assets.cleanUp(env);
  };
  Projects2.outdatedVersions = (rows, now) => {
    const days = /* @__PURE__ */ new Set();
    return rows.filter(({ saved_at }, index) => {
      const day = Math.floor(saved_at / Day);
      const lastOfDay = !days.has(day);
      days.add(day);
      return index >= KeptSaves && !(lastOfDay && now - saved_at < KeptDays * Day);
    }).map(({ version: version2 }) => version2);
  };
  Projects2.leave = async (env, projectId, userId) => {
    await Members.remove(env, projectId, userId);
    const remaining = await env.DB.prepare("SELECT 1 FROM members WHERE project_id = ? LIMIT 1").bind(projectId).first();
    if (!isNull(remaining)) {
      return;
    }
    await (0, Projects2.destroy)(env, projectId);
    await tidy(Assets.cleanUp(env));
  };
  Projects2.destroy = async (env, projectId) => {
    const { results } = await env.DB.prepare("SELECT file FROM versions WHERE project_id = ?").bind(projectId).all();
    await env.DB.batch([
      env.DB.prepare(`UPDATE assets SET used_at = 0 WHERE id IN
                (SELECT asset_id FROM version_assets WHERE project_id = ?)`).bind(projectId),
      env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(projectId)
    ]);
    if (results.length > 0) {
      await env.FILES.delete(results.map(({ file }) => file));
    }
  };
})(Projects || (Projects = {}));

// src/CleanUp.ts
var CleanUp;
((CleanUp2) => {
  const Hour = 60 * 60 * 1e3;
  const Day = 24 * Hour;
  const RemindAfter = 14 * Day;
  const RemindAgainAfter = 27 * Day;
  const DeleteAfter = 30 * Day;
  const Notice = DeleteAfter - RemindAgainAfter;
  const RestoreFor = 7 * Day;
  const PerRun = 5;
  const NameLimit = 80;
  const Slack = Hour;
  const UsedAt = `MAX(projects.kept_at, (SELECT saved_at FROM versions
        WHERE versions.project_id = projects.id AND versions.version = projects.version))`;
  CleanUp2.deletionTime = (usedAt, remindedAt, now) => {
    if (now - usedAt < RemindAfter) {
      return null;
    }
    const lastReminder = remindedAt >= usedAt + RemindAgainAfter ? remindedAt : now;
    return Math.max(usedAt + DeleteAfter, lastReminder + Notice);
  };
  CleanUp2.restorableUntil = (deletedAt) => deletedAt + RestoreFor;
  const purge = async (env, now) => {
    const { results } = await env.DB.prepare("SELECT id FROM projects WHERE deleted_at < ? LIMIT ?").bind(now - RestoreFor, PerRun).all();
    for (const { id } of results) {
      await Projects.destroy(env, id);
    }
    await Assets.cleanUp(env);
    return results.length;
  };
  const deleteUnused = async (env, now) => {
    const { meta: { changes } } = await env.DB.prepare(`UPDATE projects SET deleted_at = ?1 WHERE deleted_at IS NULL
            AND ${UsedAt} <= ?2 AND reminded_at >= ${UsedAt} + ?3 AND reminded_at <= ?4`).bind(now, now - DeleteAfter + Slack, RemindAgainAfter, now - Notice + Slack).run();
    return changes;
  };
  const reminder = (origin, { used_at, meta, members }, now) => {
    const { name } = JSON.parse(meta);
    const title = (name ?? "Untitled").substring(0, NameLimit).replace(/[\\*_~`|<>[\]()@#]/g, "\\$&");
    const users = JSON.parse(members);
    const deletion = Math.floor(((0, CleanUp2.deletionTime)(used_at, 0, now) ?? now) / 1e3);
    return {
      users,
      content: `${users.map((id) => `<@${id}>`).join(" ")} **${title}** hasn't been saved for ${Math.floor((now - used_at) / Day)} days. It gets deleted from the cloud <t:${deletion}:R>.
Open Darklabs to export it, or to keep it for another 30 days: ${origin}`
    };
  };
  const remind = async (env, fetcher, origin, now) => {
    const { results } = await env.DB.prepare(`SELECT id, used_at, reminded_at,
                (SELECT meta FROM versions WHERE project_id = id AND version = unused.version) AS meta,
                (SELECT json_group_array(user_id) FROM members WHERE project_id = id) AS members
            FROM (SELECT id, version, reminded_at, ${UsedAt} AS used_at FROM projects WHERE deleted_at IS NULL) AS unused
            WHERE (used_at <= ?1 AND reminded_at < used_at + ?2) OR (used_at <= ?3 AND reminded_at < used_at + ?4)
            ORDER BY used_at LIMIT ?5`).bind(now - RemindAfter, RemindAfter, now - RemindAgainAfter, RemindAgainAfter, PerRun).all();
    for (const row of results) {
      const { content, users } = reminder(origin, row, now);
      if (users.length > 0) {
        await Discord.post(env, fetcher, content, users);
      }
      await env.DB.prepare("UPDATE projects SET reminded_at = ? WHERE id = ?").bind(now, row.id).run();
    }
    return results.length;
  };
  const work = async (env, fetcher, origin, now) => {
    const isFirst = isNull(await env.DB.prepare("SELECT 1 FROM clean_ups WHERE day < ? LIMIT 1").bind(dayOf(now)).first());
    if (isFirst) {
      await Discord.post(env, fetcher, "Darklabs reminders work. I'll ping you here when a shared project hasn't been saved for 14 days, and again before it gets deleted after 30.", []);
    }
    const purged = await purge(env, now);
    const deleted = await deleteUnused(env, now);
    const reminded = await remind(env, fetcher, origin, now);
    return { status: "done", reminded, deleted, purged };
  };
  const dayOf = (now) => Math.floor(now / Day);
  CleanUp2.run = async (env, fetcher, origin) => {
    if (!Env.isSet(env.DISCORD_CHANNEL_ID)) {
      throw new Failure(503, "DISCORD_CHANNEL_ID is missing");
    }
    const now = Date.now();
    const { meta: { changes } } = await env.DB.prepare("INSERT OR IGNORE INTO clean_ups (day) VALUES (?)").bind(dayOf(now)).run();
    if (changes === 0) {
      return { status: "already done today" };
    }
    const { status, value, error } = await Promises.tryCatch(work(env, fetcher, origin, now));
    if (status === "resolved") {
      return value;
    }
    await env.DB.prepare("DELETE FROM clean_ups WHERE day = ?").bind(dayOf(now)).run();
    throw error;
  };
  CleanUp2.keep = async (env, projectId) => {
    await env.DB.prepare("UPDATE projects SET kept_at = ? WHERE id = ? AND deleted_at IS NULL").bind(Date.now(), projectId).run();
  };
  CleanUp2.restore = async (env, projectId, userId) => {
    const row = await env.DB.prepare(`UPDATE projects SET deleted_at = NULL, kept_at = ?1 WHERE id = ?2
            AND EXISTS (SELECT 1 FROM members WHERE project_id = ?2 AND user_id = ?3) RETURNING id`).bind(Date.now(), projectId, userId).first();
    if (isNull(row)) {
      throw new Failure(404, "This project is gone");
    }
  };
})(CleanUp || (CleanUp = {}));

// src/Cookies.ts
var Cookies;
((Cookies2) => {
  Cookies2.Session = "__Host-session";
  Cookies2.LoginState = "__Host-login";
  Cookies2.read = (request, name) => Option.wrap((request.headers.get("Cookie") ?? "").split(";").map((pair) => pair.trim()).find((pair) => pair.startsWith(`${name}=`))?.substring(name.length + 1));
  Cookies2.write = (name, value, lifetime) => `${name}=${value}; Path=/; Max-Age=${Math.floor(lifetime.absSeconds())}; Secure; HttpOnly; SameSite=Lax`;
  Cookies2.clear = (name) => `${name}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax`;
})(Cookies || (Cookies = {}));

// src/LoginPage.ts
var LoginPage;
((LoginPage2) => {
  const Messages = {
    "ok": "You are logged in. You can close this window.",
    "no-role": "You need the Darklabs role on our Discord server to log in. Ask for it there, then try again.",
    "cancelled": "Login cancelled.",
    "role-check-failed": "Discord didn't let our bot check your role. Tell whoever runs Darklabs, then try again later.",
    "failed": "That didn't work. Please try again."
  };
  LoginPage2.create = (result, cookies, forInvite = false) => {
    const nonce = Sessions.randomToken();
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Darklabs login</title>
<style nonce="${nonce}">
body {margin: 0; min-height: 100vh; display: grid; place-items: center; background: #111416; color: #fff; font: 16px/1.5 system-ui, sans-serif}
a {color: inherit}
p {max-width: 24em; padding: 2em; text-align: center}
</style>
</head>
<body>
<p>${Messages[result]}${forInvite ? `<br><br><a href="/invite">Try again</a>` : ""}</p>
<script nonce="${nonce}">
new BroadcastChannel("darklabs-login").postMessage("${result}")
if ("${result}" === "ok") {window.close()}
<\/script>
</body>
</html>`;
    const headers = new Headers({
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; frame-ancestors 'none'`
    });
    cookies.forEach((cookie) => headers.append("Set-Cookie", cookie));
    return new Response(html, { headers });
  };
})(LoginPage || (LoginPage = {}));

// src/ProjectRoutes.ts
var ProjectRoutes;
((ProjectRoutes2) => {
  const Id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const AssetCountLimit = 5e3;
  const json = (body) => Option.wrap(Response.json(body, { headers: { "Cache-Control": "no-store" } }));
  const readJson = async (request) => {
    const { status, value } = await Promises.tryCatch(request.json());
    if (status === "rejected" || !isDefined(value)) {
      throw new Failure(400, "The request is not readable");
    }
    return value;
  };
  const requireId = (value) => {
    if (typeof value === "string" && Id.test(value)) {
      return value;
    }
    throw new Failure(400, "This is not an id");
  };
  const requireIds = (values) => {
    if (Array.isArray(values) && values.length <= AssetCountLimit) {
      return values.map(requireId);
    }
    throw new Failure(400, "This is not a list of ids");
  };
  const requireNumber = (value) => {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      return value;
    }
    throw new Failure(400, "This is not a number");
  };
  const storeVersion = async (request, env, projectId, userId) => {
    const { status, value: form } = await Promises.tryCatch(request.formData());
    if (status === "rejected") {
      throw new Failure(400, "The request is not readable");
    }
    const info = form.get("info");
    const file = form.get("file");
    if (typeof info !== "string" || !(file instanceof Blob)) {
      throw new Failure(400, "The project is missing");
    }
    const { base, assets, meta } = await readJson(
      new Request(request.url, { method: "POST", body: info })
    );
    if (typeof meta !== "object") {
      throw new Failure(400, "The project has no description");
    }
    return json({
      version: await Projects.store(env, {
        projectId,
        userId,
        base: requireNumber(base),
        assets: requireIds(assets),
        meta: JSON.stringify(meta),
        file: await file.arrayBuffer()
      })
    });
  };
  const assetRoute = async (request, url, env, path) => {
    const [first, action, part] = path;
    if (request.method === "POST" && first === "missing") {
      const { ids } = await readJson(request);
      return json({ missing: await Assets.missing(env, requireIds(ids)) });
    }
    const id = requireId(first);
    const uploadId = url.searchParams.get("upload") ?? "";
    switch (`${request.method} ${action ?? ""}`) {
      case "POST ": {
        const { kind, size, meta } = await readJson(request);
        await Assets.reserve(env, { id, kind: String(kind), size: requireNumber(size), meta: JSON.stringify(meta ?? {}) });
        return json({ partSize: Assets.PartSize });
      }
      case "PUT ":
        await Assets.store(env, id, request);
        return json({});
      case "POST parts":
        return json({ uploadId: await Assets.beginParts(env, id) });
      case "PUT parts":
        return json(await Assets.storePart(env, id, uploadId, Number(part), request));
      case "POST complete": {
        const { parts } = await readJson(request);
        await Assets.finishParts(env, id, uploadId, parts ?? []);
        return json({});
      }
      default:
        return Option.None;
    }
  };
  const projectRoute = async (request, env, userId, path) => {
    const [first, action, number, file] = path;
    if (!isDefined(first)) {
      return request.method === "GET" ? json({ projects: await Projects.list(env, userId) }) : Option.None;
    }
    const id = requireId(first);
    if (request.method === "POST" && action === "versions") {
      return storeVersion(request, env, id, userId);
    }
    if (request.method === "POST" && action === "restore") {
      await CleanUp.restore(env, id, userId);
      return json({});
    }
    await Projects.requireMember(env, id, userId);
    if (request.method === "DELETE" && !isDefined(action)) {
      await Projects.leave(env, id, userId);
      return json({});
    }
    switch (`${request.method} ${action ?? ""}`) {
      case "POST invites":
        return json({ code: await Invites.link(env, id) });
      case "DELETE invites":
        await Invites.reset(env, id);
        return json({});
      case "POST keep":
        await CleanUp.keep(env, id);
        return json({});
      case "GET members":
        return json({ members: await Members.list(env, id, userId) });
      case "DELETE members":
        await Members.removeOther(env, id, userId, number ?? "");
        return json({});
      case "PUT editor": {
        const { client, takeOver } = await readJson(request);
        return json({ editor: await Editors.hold(env, id, userId, requireId(client), takeOver === true) });
      }
      case "DELETE editor":
        await Editors.release(env, id, requireId(number));
        return json({});
    }
    if (request.method !== "GET") {
      return Option.None;
    }
    if (action === "assets") {
      return Option.wrap(await Projects.readAsset(env, id, requireId(number)));
    }
    if (action !== "versions") {
      return Option.None;
    }
    if (!isDefined(number)) {
      return json({ versions: await Projects.versions(env, id) });
    }
    const version = number === "latest" ? await Projects.latest(env, id) : requireNumber(Number(number));
    return file === "file" ? Option.wrap(await Projects.readFile(env, id, version)) : json(await Projects.version(env, id, version));
  };
  ProjectRoutes2.handle = async (request, url, env, { id: userId }) => {
    const [, , area, ...path] = url.pathname.split("/");
    switch (area) {
      case "projects":
        return projectRoute(request, env, userId, path);
      case "invites":
        return request.method === "POST" ? json({ id: await Invites.accept(env, path[0] ?? "", userId) }) : Option.None;
      case "assets":
        return assetRoute(request, url, env, path);
      default:
        return Option.None;
    }
  };
})(ProjectRoutes || (ProjectRoutes = {}));

// src/Schema.ts
var Schema;
((Schema2) => {
  const Versions = [
    [
      `CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT NOT NULL,
                role_checked_at INTEGER NOT NULL
            )`,
      `CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            )`,
      "CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)"
    ],
    [
      `CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                version INTEGER NOT NULL
            )`,
      // the member who joined first owns the project
      `CREATE TABLE IF NOT EXISTS members (
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                permission TEXT NOT NULL,
                joined_at INTEGER NOT NULL,
                PRIMARY KEY (project_id, user_id)
            )`,
      "CREATE INDEX IF NOT EXISTS members_user ON members(user_id)",
      `CREATE TABLE IF NOT EXISTS versions (
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                version INTEGER NOT NULL,
                file TEXT NOT NULL,
                size INTEGER NOT NULL,
                meta TEXT NOT NULL,
                saved_at INTEGER NOT NULL,
                saved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
                PRIMARY KEY (project_id, version)
            )`,
      `CREATE TABLE IF NOT EXISTS assets (
                id TEXT PRIMARY KEY,
                kind TEXT NOT NULL,
                size INTEGER NOT NULL,
                meta TEXT NOT NULL,
                uploaded INTEGER NOT NULL DEFAULT 0,
                used_at INTEGER NOT NULL
            )`,
      `CREATE TABLE IF NOT EXISTS version_assets (
                project_id TEXT NOT NULL,
                version INTEGER NOT NULL,
                asset_id TEXT NOT NULL REFERENCES assets(id),
                PRIMARY KEY (project_id, version, asset_id),
                FOREIGN KEY (project_id, version) REFERENCES versions(project_id, version) ON DELETE CASCADE
            )`,
      "CREATE INDEX IF NOT EXISTS version_assets_asset ON version_assets(asset_id)"
    ],
    [
      `CREATE TABLE IF NOT EXISTS invites (
                code_hash TEXT PRIMARY KEY,
                project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            )`,
      "CREATE INDEX IF NOT EXISTS invites_project ON invites(project_id)",
      // one row per project that is open for editing, client is the browser tab
      `CREATE TABLE IF NOT EXISTS editors (
                project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                client TEXT NOT NULL,
                seen_at INTEGER NOT NULL
            )`
    ],
    [
      "DROP TABLE IF EXISTS invites",
      // one link per project, readable so that it can be shown again
      `CREATE TABLE invites (
                project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
                code TEXT NOT NULL UNIQUE,
                expires_at INTEGER NOT NULL
            )`
    ],
    [
      "ALTER TABLE projects ADD COLUMN kept_at INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE projects ADD COLUMN reminded_at INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE projects ADD COLUMN deleted_at INTEGER",
      // days since 1970 on which the clean-up ran
      "CREATE TABLE IF NOT EXISTS clean_ups (day INTEGER PRIMARY KEY)"
    ]
  ];
  const migrated = /* @__PURE__ */ new WeakSet();
  Schema2.migrate = async (db) => {
    if (migrated.has(db)) {
      return;
    }
    await db.prepare("CREATE TABLE IF NOT EXISTS schema_versions (version INTEGER PRIMARY KEY)").run();
    const row = await db.prepare("SELECT COALESCE(MAX(version), 0) AS version FROM schema_versions").first();
    const current = row?.version ?? 0;
    for (const [index, statements] of Versions.entries()) {
      const version = index + 1;
      if (version <= current) {
        continue;
      }
      await db.batch([
        ...statements.map((statement) => db.prepare(statement)),
        db.prepare("INSERT OR IGNORE INTO schema_versions (version) VALUES (?)").bind(version)
      ]);
    }
    migrated.add(db);
  };
})(Schema || (Schema = {}));

// src/Cloud.ts
var Cloud;
((Cloud2) => {
  const json = (body, status = 200, cookie) => Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...isDefined(cookie) ? { "Set-Cookie": cookie } : {} }
  });
  const InviteSuffix = "-invite";
  const redirectUri = (url) => `${url.origin}/api/auth/callback`;
  const currentUser = async (request, env, fetcher) => Cookies.read(request, Cookies.Session).match({
    none: async () => Option.None,
    some: (token) => Sessions.find(env, fetcher, token)
  });
  const login = (url, env) => {
    const state = `${Sessions.randomToken()}${url.searchParams.has("invite") ? InviteSuffix : ""}`;
    return new Response(null, {
      status: 302,
      headers: {
        "Location": Discord.loginUrl(env, redirectUri(url), state),
        "Cache-Control": "no-store",
        "Set-Cookie": Cookies.write(Cookies.LoginState, state, TimeSpan.minutes(10))
      }
    });
  };
  const callback = async (request, url, env, fetcher) => {
    const done = Cookies.clear(Cookies.LoginState);
    const state = url.searchParams.get("state");
    const code = url.searchParams.get("code");
    const forInvite = state?.endsWith(InviteSuffix) ?? false;
    const expected = Cookies.read(request, Cookies.LoginState);
    if (isNull(state) || expected.isEmpty() || expected.unwrap("expected") !== state) {
      return LoginPage.create("failed", [done], forInvite);
    }
    if (url.searchParams.get("error") === "access_denied") {
      return LoginPage.create("cancelled", [done], forInvite);
    }
    if (isNull(code)) {
      return LoginPage.create("failed", [done], forInvite);
    }
    const identity = await Promises.tryCatch(Discord.identify(env, fetcher, code, redirectUri(url)));
    if (identity.status === "rejected") {
      console.error("login failed", identity.error);
      return LoginPage.create("failed", [done], forInvite);
    }
    const user = identity.value;
    const role = await Promises.tryCatch(Discord.hasRole(env, fetcher, user.id));
    if (role.status === "rejected") {
      console.error("role check failed", role.error);
      return LoginPage.create("role-check-failed", [done], forInvite);
    }
    if (!role.value) {
      return LoginPage.create("no-role", [done], forInvite);
    }
    const session = await Promises.tryCatch(Schema.migrate(env.DB).then(() => Sessions.create(env, user)));
    if (session.status === "rejected") {
      console.error("session failed", session.error);
      return LoginPage.create("failed", [done], forInvite);
    }
    const cookies = [done, Cookies.write(Cookies.Session, session.value, Sessions.Lifetime)];
    if (!forInvite) {
      return LoginPage.create("ok", cookies);
    }
    const headers = new Headers({ "Location": "/invite", "Cache-Control": "no-store" });
    cookies.forEach((cookie) => headers.append("Set-Cookie", cookie));
    return new Response(null, { status: 302, headers });
  };
  const logout = async (request, env) => {
    const token = Cookies.read(request, Cookies.Session);
    if (token.nonEmpty()) {
      await Sessions.remove(env, token.unwrap());
    }
    return json({}, 200, Cookies.clear(Cookies.Session));
  };
  const deleteAccount = async (request, env, fetcher) => {
    const user = await currentUser(request, env, fetcher);
    if (user.isEmpty()) {
      return json({ error: "Not logged in" }, 401);
    }
    await Sessions.deleteUser(env, user.unwrap().id);
    return json({}, 200, Cookies.clear(Cookies.Session));
  };
  const route = async (request, env, fetcher) => {
    const url = new URL(request.url);
    const target = `${request.method} ${url.pathname}`;
    if (target === "GET /api/health") {
      return json({
        status: "ok",
        missing: Env.missing(env),
        reminders: Env.isSet(env.DISCORD_CHANNEL_ID) ? "ready" : "DISCORD_CHANNEL_ID is missing"
      });
    }
    if (!Env.isComplete(env)) {
      return target === "GET /api/session" ? json({ available: false, user: null }) : json({ error: "Login is not set up" }, 503);
    }
    if (request.method !== "GET" && request.headers.get("Origin") !== url.origin) {
      return json({ error: "Wrong origin" }, 403);
    }
    switch (target) {
      case "GET /api/session": {
        const user2 = await currentUser(request, env, fetcher);
        return json({ available: true, user: user2.mapOr(({ username }) => ({ username }), null) });
      }
      case "GET /api/clean-up":
        await Schema.migrate(env.DB);
        return json(await CleanUp.run(env, fetcher, url.origin));
      case "GET /api/auth/login":
        return login(url, env);
      case "GET /api/auth/callback":
        return callback(request, url, env, fetcher);
      case "POST /api/auth/logout":
        return logout(request, env);
      case "DELETE /api/account":
        return deleteAccount(request, env, fetcher);
    }
    const user = await currentUser(request, env, fetcher);
    if (user.isEmpty()) {
      return json({ error: "Not logged in" }, 401);
    }
    await Schema.migrate(env.DB);
    const response = await ProjectRoutes.handle(request, url, env, user.unwrap());
    return response.unwrapOrElse(() => json({ error: "Not found" }, 404));
  };
  Cloud2.handle = async (request, env, fetcher) => {
    const { status, value, error } = await Promises.tryCatch(route(request, env, fetcher));
    if (status === "resolved") {
      return value;
    }
    if (error instanceof Failure) {
      return json({ error: error.message }, error.status);
    }
    console.error(error);
    return json({ error: "Something went wrong" }, 500);
  };
})(Cloud || (Cloud = {}));

// src/index.ts
var onRequest = ({ request, env }) => Cloud.handle(request, env, (url, init) => fetch(url, init));
export {
  onRequest
};
