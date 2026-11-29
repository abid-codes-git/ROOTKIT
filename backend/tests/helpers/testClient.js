const { Readable, PassThrough } = require('node:stream');
const http = require('node:http');

function createTestClient(app) {
  function buildRequest(method, url) {
    const headers = {};
    let body = null;

    const chain = {
      set(nameOrObj, value) {
        if (typeof nameOrObj === 'object') {
          for (const [k, v] of Object.entries(nameOrObj)) {
            headers[k.toLowerCase()] = v;
          }
        } else {
          headers[nameOrObj.toLowerCase()] = value;
        }
        return chain;
      },
      send(payload) {
        body = payload;
        return chain;
      },
      then(resolve, reject) {
        return execute().then(resolve, reject);
      },
    };

    function execute() {
      return new Promise((resolve, reject) => {
        const rawBody =
          body === null || body === undefined
            ? null
            : typeof body === 'string'
              ? Buffer.from(body)
              : Buffer.from(JSON.stringify(body));

        if (rawBody && !headers['content-type']) {
          headers['content-type'] = 'application/json';
        }
        if (rawBody && !headers['content-length']) {
          headers['content-length'] = String(rawBody.length);
        }

        const socket = new PassThrough();
        socket.remoteAddress = '127.0.0.1';

        const req = new Readable({
          read() {
            if (rawBody) {
              this.push(rawBody);
            }
            this.push(null);
          },
        });

        req.method = method.toUpperCase();
        req.url = url;
        req.originalUrl = url;
        req.headers = { ...headers };
        req.connection = socket;
        req.socket = socket;

        if (Array.isArray(req.headers.cookie)) {
          req.headers.cookie = req.headers.cookie.join('; ');
        }

        const res = new http.ServerResponse(req);
        const chunks = [];
        const origWrite = res.write.bind(res);
        const origEnd = res.end.bind(res);

        res.write = (chunk, encoding, cb) => {
          if (chunk) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          }
          return origWrite(chunk, encoding, cb);
        };

        res.end = (chunk, encoding, cb) => {
          if (chunk && typeof chunk !== 'function') {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          }
          const result = origEnd(chunk, encoding, cb);
          const rawText = Buffer.concat(chunks).toString('utf8');
          const resHeaders = { ...res.getHeaders() };
          if (resHeaders['set-cookie'] && !Array.isArray(resHeaders['set-cookie'])) {
            resHeaders['set-cookie'] = [resHeaders['set-cookie']];
          }
          let parsedBody = rawText;
          const contentType = String(resHeaders['content-type'] || '');
          if (contentType.includes('application/json') && rawText) {
            try {
              parsedBody = JSON.parse(rawText);
            } catch (_err) {
              parsedBody = rawText;
            }
          }
          resolve({
            status: res.statusCode,
            headers: resHeaders,
            body: parsedBody,
            text: rawText,
          });
          return result;
        };

        app.handle(req, res, (err) => {
          if (err) reject(err);
        });
      });
    }

    return chain;
  }

  return {
    get: (url) => buildRequest('GET', url),
    post: (url) => buildRequest('POST', url),
    patch: (url) => buildRequest('PATCH', url),
    put: (url) => buildRequest('PUT', url),
    delete: (url) => buildRequest('DELETE', url),
  };
}

module.exports = {
  createTestClient,
};
