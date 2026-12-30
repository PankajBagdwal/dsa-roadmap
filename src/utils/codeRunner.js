import { IDE_LANGUAGES } from './starterTemplates'

const WANDBOX_ENDPOINT = 'https://wandbox.org/api/compile.json'

function formatArg(val) {
  if (typeof val === 'string') return val
  if (val instanceof Error) return val.stack || val.message
  try {
    return typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val)
  } catch {
    return String(val)
  }
}

export function runJavaScriptInWorker(code, stdin = '', timeoutMs = 4000) {
  return new Promise((resolve) => {
    const start = performance.now()
    const workerSrc = `
      self.onmessage = function(e) {
        const { code, stdin } = e.data;
        const logs = [];
        const errors = [];
        const lines = String(stdin || '').split(/\\r?\\n/);
        let lineIdx = 0;
        const readLine = () => (lineIdx < lines.length ? lines[lineIdx++] : '');
        const input = String(stdin || '');

        const fmt = (args) => args.map((v) => {
          if (typeof v === 'string') return v;
          if (v instanceof Error) return v.stack || v.message;
          try { return (typeof v === 'object' && v !== null) ? JSON.stringify(v) : String(v); }
          catch { return String(v); }
        }).join(' ');

        const fakeConsole = {
          log: (...a) => logs.push(fmt(a)),
          info: (...a) => logs.push(fmt(a)),
          warn: (...a) => logs.push('[warn] ' + fmt(a)),
          error: (...a) => errors.push(fmt(a)),
        };

        try {
          const fn = new Function('console', 'input', 'readLine', code);
          const ret = fn(fakeConsole, input, readLine);
          if (ret !== undefined && logs.length === 0) {
            logs.push(fmt([ret]));
          }
          self.postMessage({ ok: errors.length === 0, stdout: logs.join('\\n'), stderr: errors.join('\\n') });
        } catch (err) {
          self.postMessage({ ok: false, stdout: logs.join('\\n'), stderr: err?.stack || err?.message || String(err) });
        }
      };
    `
    const blob = new Blob([workerSrc], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)

    let settled = false
    const finish = (res) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve({
        ...res,
        runtimeMs: Math.max(1, Math.round(performance.now() - start)),
      })
    }

    const timer = window.setTimeout(() => {
      finish({
        status: 'timeout',
        stdout: '',
        stderr: `Execution timed out after ${timeoutMs / 1000}s (check for infinite loops).`,
      })
    }, timeoutMs)

    worker.onmessage = (e) => {
      const { ok, stdout, stderr } = e.data || {}
      finish({
        status: ok ? 'success' : 'runtime_error',
        stdout: stdout || '',
        stderr: stderr || '',
      })
    }

    worker.onerror = (err) => {
      finish({
        status: 'runtime_error',
        stdout: '',
        stderr: formatArg(err?.message || 'Worker runtime error'),
      })
    }

    worker.postMessage({ code, stdin })
  })
}

export async function runCode({ language, code, stdin = '' }) {
  if (language === 'javascript') {
    return runJavaScriptInWorker(code, stdin)
  }

  const langMeta = IDE_LANGUAGES.find((l) => l.id === language)
  if (!langMeta?.wandboxCompiler) {
    return {
      status: 'error',
      stdout: '',
      stderr: `Unsupported language: ${language}`,
      runtimeMs: 0,
    }
  }

  const start = performance.now()
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 18000)

  try {
    const res = await fetch(WANDBOX_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler: langMeta.wandboxCompiler,
        code,
        stdin,
      }),
      signal: controller.signal,
    })
    window.clearTimeout(timer)
    const runtimeMs = Math.max(1, Math.round(performance.now() - start))

    if (!res.ok) {
      return {
        status: 'error',
        stdout: '',
        stderr: `Remote compiler returned HTTP ${res.status}. Please retry in a moment.`,
        runtimeMs,
      }
    }

    const data = await res.json()
    const compilerErr = (data.compiler_error || data.compiler_message || '').trim()
    const stdout = data.program_output || ''
    const stderr = (data.program_error || '').trim()
    const exitCode = Number(data.status ?? 0)

    if (exitCode !== 0) {
      const combinedErr = [compilerErr, stderr, data.signal ? `Signal: ${data.signal}` : '']
        .filter(Boolean)
        .join('\n')
      return {
        status: compilerErr ? 'compile_error' : 'runtime_error',
        stdout,
        stderr: combinedErr || `Exited with status ${exitCode}`,
        runtimeMs,
      }
    }

    return {
      status: 'success',
      stdout: stdout || '',
      stderr: stderr || '',
      runtimeMs,
    }
  } catch (err) {
    window.clearTimeout(timer)
    const runtimeMs = Math.max(1, Math.round(performance.now() - start))
    const isAbort = err?.name === 'AbortError'
    return {
      status: isAbort ? 'timeout' : 'error',
      stdout: '',
      stderr: isAbort
        ? 'Remote execution timed out (18s). Please retry.'
        : 'Could not reach the remote compiler (offline or blocked). JavaScript runs locally with no internet!',
      runtimeMs,
    }
  }
}
