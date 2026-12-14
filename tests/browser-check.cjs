// Comprobación local opcional en Windows. Requiere Edge y Expo en localhost:8081.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const WebSocket = require('ws');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = path.join(os.tmpdir(), `iperc-browser-${process.pid}`);
const port = 19223;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  if (!fs.existsSync(edge)) throw new Error('Edge no está instalado en la ruta esperada');
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' });
  try {
    let target;
    for (let attempt = 0; attempt < 30; attempt++) {
      try {
        const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        target = pages.find((page) => page.type === 'page');
        if (target) break;
      } catch {}
      await pause(250);
    }
    if (!target) throw new Error('No se inició Edge en modo de prueba');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
    let id = 0;
    const pending = new Map();
    ws.on('message', (raw) => {
      const message = JSON.parse(raw.toString());
      if (!message.id || !pending.has(message.id)) return;
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const callId = ++id;
      pending.set(callId, { resolve, reject });
      ws.send(JSON.stringify({ id: callId, method, params }));
    });
    const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    await send('Page.enable');
    await send('Runtime.enable');

    for (const [width, height] of [[390, 844], [1024, 768]]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
      await send('Page.navigate', { url: 'http://localhost:8081/login' });
      let text = '';
      for (let attempt = 0; attempt < 30; attempt++) {
        await pause(250);
        text = await evaluate('document.body.innerText');
        if (text.includes('ACCESO DE DEMOSTRACIÓN POR ROL')) break;
      }
      assert.match(text, /ACCESO DE DEMOSTRACIÓN POR ROL/);
      const size = await evaluate('({ width: window.innerWidth, documentWidth: document.documentElement.scrollWidth })');
      assert.equal(size.width, width);
      assert.ok(size.documentWidth <= width + 1, `Desborde horizontal a ${width}px: ${size.documentWidth}px`);
      const screenshot = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data;
      const destination = path.join(os.tmpdir(), `iperc-${width}.png`);
      fs.writeFileSync(destination, Buffer.from(screenshot, 'base64'));
      console.log(`${width}x${height}: login visible, sin desborde; captura ${destination}`);

      const buttonBounds = await evaluate(`(() => {
        const label = Array.from(document.querySelectorAll('*'))
          .find((node) => node.textContent?.trim() === 'Ingresar a SafeUNAJ' && node.children.length === 0);
        if (!label) return null;
        const rect = label.getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      })()`);
      assert.ok(buttonBounds, 'No se encontró el botón de inicio de sesión');
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: buttonBounds.x, y: buttonBounds.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: buttonBounds.x, y: buttonBounds.y, button: 'left', clickCount: 1 });
      let dashboard = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        await pause(250);
        dashboard = await evaluate('document.body.innerText');
        if (dashboard.includes('Reducción verificada') && dashboard.includes('Matrices IPERC')) break;
      }
      assert.match(dashboard, /Reducción verificada/);
      assert.match(dashboard, /Matrices IPERC/);
      assert.doesNotMatch(dashboard, /Los indicadores incluyen ejemplos/);
      const dashboardWidth = await evaluate('document.documentElement.scrollWidth');
      assert.ok(dashboardWidth <= width + 1, `Desborde del panel a ${width}px: ${dashboardWidth}px`);
      const dashboardShot = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data;
      fs.writeFileSync(path.join(os.tmpdir(), `iperc-dashboard-${width}.png`), Buffer.from(dashboardShot, 'base64'));
      console.log(`${width}x${height}: panel visible, sin desborde`);

      await send('Page.reload', { ignoreCache: true });
      let restored = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        await pause(250);
        restored = await evaluate('document.body.innerText');
        if (restored.includes('Reducción verificada') && restored.includes('44')) break;
      }
      assert.match(restored, /Reducción verificada/);
      assert.match(restored, /44/);
      console.log(`${width}x${height}: sesión y 44 registros conservados tras recargar`);

      const evaluationButton = await evaluate(`(() => {
        const label = Array.from(document.querySelectorAll('*'))
          .find((node) => node.textContent?.trim() === 'Evaluar Peligro' && node.children.length === 0);
        if (!label) return null;
        const rect = label.getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      })()`);
      assert.ok(evaluationButton, 'No se encontró el acceso a evaluación');
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: evaluationButton.x, y: evaluationButton.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: evaluationButton.x, y: evaluationButton.y, button: 'left', clickCount: 1 });
      let evaluation = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        await pause(250);
        evaluation = await evaluate('document.body.innerText');
        if (evaluation.includes('ACTUAL: Pendiente de evaluación') && evaluation.includes('RESIDUAL: Pendiente de evaluación')) break;
      }
      assert.match(evaluation, /ACTUAL: Pendiente de evaluación/);
      assert.match(evaluation, /RESIDUAL: Pendiente de evaluación/);
      assert.doesNotMatch(evaluation, /Trivial/);
      console.log(`${width}x${height}: nueva evaluación sin puntajes predeterminados visibles`);

      if (width === 390) {
        const seeded = await evaluate(`(() => {
          const key = '@unaj_iperc_matrices_v1';
          const matrices = JSON.parse(localStorage.getItem(key) || '[]');
          const rows = matrices.find((item) => item.id === 'mat-computo-sl01la03')?.rows;
          if (!rows) return false;
          rows.find((row) => row.id === 'c-01').medidaControlPropuesta = 'ING: redistribuir mobiliario; E: retirar objetos que obstaculizan circulación; ADM: verificar rutas libres y aforo. Sin atropellos si no hay vehículos; evaluar aparte evacuación o caídas con daño mayor.';
          rows.find((row) => row.id === 'c-02').medidaControlPropuesta = 'Control personalizado de prueba';
          localStorage.setItem(key, JSON.stringify(matrices));
          return true;
        })()`);
        assert.ok(seeded, 'No se pudo preparar el almacenamiento de prueba');
        await send('Page.reload', { ignoreCache: true });
        let persisted;
        for (let attempt = 0; attempt < 40; attempt++) {
          await pause(250);
          persisted = await evaluate(`(() => {
            const matrices = JSON.parse(localStorage.getItem('@unaj_iperc_matrices_v1') || '[]');
            const rows = matrices.find((item) => item.id === 'mat-computo-sl01la03')?.rows;
            return rows && { corrected: rows.find((row) => row.id === 'c-01').medidaControlPropuesta, custom: rows.find((row) => row.id === 'c-02').medidaControlPropuesta };
          })()`);
          if (persisted?.corrected && !persisted.corrected.includes('Sin atropellos')) break;
        }
        assert.ok(persisted?.corrected && !persisted.corrected.includes('Sin atropellos'));
        assert.equal(persisted.custom, 'Control personalizado de prueba');
        console.log('390x844: almacenamiento antiguo actualizado; edición del usuario conservada');
      }

      await send('Page.navigate', { url: 'http://localhost:8081/matrix/mat-computo-sl01la03' });
      let matrixText = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        await pause(250);
        matrixText = await evaluate('document.body.innerText');
        if (matrixText.includes('LABORATORIO DE CÓMPUTO') && matrixText.includes('Excel')) break;
      }
      assert.match(matrixText, /LABORATORIO DE CÓMPUTO/);
      const excelTab = await evaluate(`(() => {
        const label = Array.from(document.querySelectorAll('*'))
          .find((node) => node.textContent?.trim() === 'Excel' && node.children.length === 0);
        if (!label) return null;
        const rect = label.getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      })()`);
      assert.ok(excelTab, 'No se encontró la pestaña Excel');
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: excelTab.x, y: excelTab.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: excelTab.x, y: excelTab.y, button: 'left', clickCount: 1 });
      let excelText = '';
      for (let attempt = 0; attempt < 30; attempt++) {
        await pause(250);
        excelText = await evaluate('document.body.innerText');
        if (excelText.includes('Generar y Compartir Excel (.xlsx)')) break;
      }
      assert.match(excelText, /MATRIZ IPERC - LABORATORIO DE CÓMPUTO/);
      assert.match(excelText, /Generar y Compartir Excel/);
      assert.doesNotMatch(excelText, /Estructura incluida en el archivo/);
      const excelShot = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data;
      fs.writeFileSync(path.join(os.tmpdir(), `iperc-excel-${width}.png`), Buffer.from(excelShot, 'base64'));
      console.log(`${width}x${height}: pestaña Excel sin listado técnico`);
    }
    ws.close();
  } finally {
    browser.kill();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
