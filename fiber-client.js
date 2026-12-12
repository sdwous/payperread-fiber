// PayPerRead Fiber client.
// Live mode talks JSON-RPC to a local Fiber node (fnn) exactly as documented
// at fiber.world: new_invoice creates a Fiber invoice, get_invoice reports
// its status (Open -> Received -> Paid). Demo mode simulates the same state
// machine in-browser so the hosted interface is fully clickable without a node.
(function (global) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const toShannon = (ckb) => '0x' + Math.round(ckb * 1e8).toString(16);

  async function rpc(endpoint, method, params) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
    });
    if (!res.ok) throw new Error('fnn RPC HTTP ' + res.status);
    const json = await res.json();
    if (json.error) throw new Error('fnn RPC: ' + (json.error.message || JSON.stringify(json.error)));
    return json.result;
  }

  async function createInvoice({ amountCkb, description, mode, rpc: endpoint, log }) {
    if (mode === 'live') {
      log('→ fnn new_invoice ' + amountCkb + ' CKB');
      const result = await rpc(endpoint, 'new_invoice', [{
        amount: toShannon(amountCkb),
        currency: 'Fibt', // Fiber testnet
        description,
        expiry: '0xe10', // 3600s
      }]);
      log('← invoice ' + String(result.invoice_address).slice(0, 42) + '…');
      return { address: result.invoice_address, paymentHash: result.invoice?.data?.payment_hash };
    }
    await sleep(450);
    const hash = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0')).join('');
    log('→ new_invoice ' + amountCkb + ' CKB (demo channel)');
    log('← invoice fibt1q' + hash.slice(0, 28) + '…');
    return { address: 'fibt1q' + hash, paymentHash: '0x' + hash };
  }

  async function waitPaid(invoice, { mode, rpc: endpoint, log }) {
    if (mode === 'live') {
      for (let i = 0; i < 60; i++) {
        const result = await rpc(endpoint, 'get_invoice', [{ payment_hash: invoice.paymentHash }]);
        log('  get_invoice → ' + result.status);
        if (result.status === 'Paid') return result;
        if (result.status === 'Cancelled' || result.status === 'Expired') throw new Error('Invoice ' + result.status);
        await sleep(2000);
      }
      throw new Error('Timed out waiting for Fiber payment');
    }
    // Demo: walk the same Open -> Received -> Paid states a real channel payment takes.
    await sleep(500); log('  get_invoice → Open');
    await sleep(600); log('  HTLC routed reader → LSP → creator (2 hops)');
    await sleep(500); log('  get_invoice → Received');
    await sleep(450); log('  get_invoice → Paid ✓');
    return { status: 'Paid' };
  }

  global.PayPerReadFiber = { createInvoice, waitPaid, rpc };
})(window);
