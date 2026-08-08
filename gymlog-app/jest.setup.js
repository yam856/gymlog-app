import '@testing-library/jest-dom';

if (typeof global.Headers === 'undefined') {
  class MockHeaders {
    constructor(init) {
      this._map = new Map();
      if (init) {
        if (init instanceof MockHeaders || init instanceof Map) {
          init.forEach((v, k) => this._map.set(k.toLowerCase(), String(v)));
        } else if (Array.isArray(init)) {
          init.forEach(([k, v]) => this._map.set(k.toLowerCase(), String(v)));
        } else if (typeof init === 'object') {
          Object.entries(init).forEach(([k, v]) => this._map.set(k.toLowerCase(), String(v)));
        }
      }
    }
    get(name) { return this._map.get(name.toLowerCase()) ?? null; }
    set(name, value) { this._map.set(name.toLowerCase(), String(value)); }
    has(name) { return this._map.has(name.toLowerCase()); }
    delete(name) { this._map.delete(name.toLowerCase()); }
    forEach(callback) { this._map.forEach((v, k) => callback(v, k, this)); }
  }
  global.Headers = MockHeaders;
}

if (typeof global.Response === 'undefined') {
  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.status = init.status || 200;
      this.statusText = init.statusText || 'OK';
      this.headers = new global.Headers(init.headers);
    }

    async json() {
      if (typeof this.body === 'string') {
        return JSON.parse(this.body);
      }
      return this.body || {};
    }

    async text() {
      if (typeof this.body === 'string') {
        return this.body;
      }
      return JSON.stringify(this.body || '');
    }

    static json(data, init = {}) {
      const response = new MockResponse(JSON.stringify(data), {
        ...init,
        headers: {
          'content-type': 'application/json',
          ...(init.headers || {})
        }
      });
      response._jsonData = data;
      return response;
    }
  }

  global.Response = MockResponse;
}

if (typeof global.Request === 'undefined') {
  class MockRequest {
    constructor(input, init = {}) {
      this._url = typeof input === 'string' ? input : input?.url || '';
      this.method = init?.method || 'GET';
      this.headers = new global.Headers(init?.headers);
      this._body = init?.body;
    }

    get url() {
      return this._url;
    }

    set url(value) {
      this._url = value;
    }

    async json() {
      if (typeof this._body === 'string') {
        return JSON.parse(this._body);
      }
      return this._body || {};
    }

    async text() {
      if (typeof this._body === 'string') {
        return this._body;
      }
      return JSON.stringify(this._body || '');
    }
  }

  global.Request = MockRequest;
}
