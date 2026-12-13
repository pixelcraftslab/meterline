'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { BrowserNodeState, FiberBrowserNode } from '@fiber-pay/sdk/browser';
import { ckbToHex } from '../../lib/amounts';
import { queryCkbBalance, watchCkbBalance } from '../../lib/balance';
import { openCkbChannel, watchChannelStates } from '../../lib/channel';
import { connectToRouter, routerPubkey, startFiber } from '../../lib/fiber';
import { sendKeysend } from '../../lib/payment';
import { createBrowserNodeSession } from '../../lib/browser-node-session';
import { channelStateLabel, isMultiHopChannelReady as isChannelReady } from '../../lib/multi-hop-progress';

const SHANNONS = 100_000_000n;
const TICK_SECONDS = 15;
type Tick = { n: number; at: string; amount: string; hash: string; status: string; ms: number };

function fmt(v: bigint | null) {
  if (v === null) return '—';
  const w = v / SHANNONS; const f = (v % SHANNONS).toString().padStart(8, '0').replace(/0+$/, '');
  return `${w.toLocaleString()}${f ? '.' + f.slice(0, 4) : ''} CKB`;
}
const short = (s?: string) => !s ? '—' : s.length > 24 ? `${s.slice(0, 10)}…${s.slice(-8)}` : s;
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const randHex = () => '0x' + Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
function perTick(rate: string) {
  const r = Number(rate); if (!Number.isFinite(r) || r <= 0) return '0';
  return (Math.round((r * TICK_SECONDS / 60) * 1e8) / 1e8).toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
}

export default function SessionPage() {
  const [demo, setDemo] = useState(false);
  const node = useRef<FiberBrowserNode | null>(null);
  const sess = useRef<ReturnType<typeof createBrowserNodeSession> | null>(null);
  const stops = useRef<Array<() => void>>([]);
  const [nodeState, setNodeState] = useState<BrowserNodeState>('idle');
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState<bigint | null>(null);
  const [channelAmount, setChannelAmount] = useState('500');
  const [channelState, setChannelState] = useState('Not opened');
  const [channelReady, setChannelReady] = useState(false);
  const [channelId, setChannelId] = useState('');
  const [fundingTx, setFundingTx] = useState('');
  const [payee, setPayee] = useState<string>(routerPubkey);
  const [expert, setExpert] = useState('Ana · Spanish conversation');
  const [rate, setRate] = useState('2');
  const [budget, setBudget] = useState('30');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [ticks, setTicks] = useState<Tick[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const runningRef = useRef(false);
  const paying = useRef(false);

  useEffect(() => { setDemo(new URLSearchParams(window.location.search).has('demo')); }, []);
  useEffect(() => () => { stops.current.forEach((s) => s()); void sess.current?.stop().catch(() => {}); }, []);

  const note = (m: string) => setLog((l) => [...l.slice(-9), `${new Date().toLocaleTimeString([], { hour12: false })}  ${m}`]);
  const paid = ticks.filter((t) => t.status === 'Success').reduce((a, t) => a + BigInt(ckbToHex(t.amount)), 0n);
  let budgetShannons = 0n; try { budgetShannons = BigInt(ckbToHex(budget)); } catch { /* invalid */ }
  let enough = false; try { enough = balance !== null && balance > BigInt(ckbToHex(channelAmount)); } catch { enough = false; }

  async function prepare() {
    setBusy('prepare'); setError('');
    try {
      if (demo) {
        await new Promise((r) => setTimeout(r, 700)); setNodeState('running');
        setAddress('ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xws…demo'); setBalance(10_000n * SHANNONS);
        await new Promise((r) => setTimeout(r, 500)); setConnected(true); note('demo: node started, peer connected'); return;
      }
      const f = node.current?.isRunning ? node.current : await startFiber(setNodeState, sess.current ??= createBrowserNodeSession());
      node.current = f;
      const info = await f.getNodeInfo();
      const { scriptToAddress } = await import('@fiber-pay/sdk/browser');
      setAddress(scriptToAddress(info.default_funding_lock_script, 'testnet'));
      setBalance(await queryCkbBalance(info.default_funding_lock_script));
      note('Fiber WASM node running · ' + short(String((info as unknown as Record<string, unknown>).pubkey ?? (info as unknown as Record<string, unknown>).node_id ?? '')));
      await connectToRouter(f); setConnected(true); note('Connected to Fiber Testnet router over WSS');
      stops.current.push(watchCkbBalance(info.default_funding_lock_script, setBalance));
      stops.current.push(watchChannelStates(f, (chs) => {
        const c = chs.at(-1); if (!c) return;
        const s = channelStateLabel(c.state.state_name);
        setChannelId(c.channel_id); setFundingTx(c.channel_outpoint?.tx_hash ?? ''); setChannelState(s); setChannelReady(isChannelReady(s));
      }));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not start the browser node.'); }
    finally { setBusy(null); }
  }

  async function openTab() {
    setBusy('channel'); setError('');
    try {
      if (demo) {
        for (const s of ['Negotiating', 'Awaiting tx signatures', 'Awaiting channel ready', 'Channel ready']) { setChannelState(s); await new Promise((r) => setTimeout(r, 600)); }
        setChannelId(randHex()); setChannelReady(true); note('demo: channel ready (simulated)'); return;
      }
      const id = await openCkbChannel(node.current!, routerPubkey, channelAmount);
      setChannelState('Opening'); note('Channel opening · ' + short(id));
    } catch (e) { setChannelState('Not opened'); setError(e instanceof Error ? e.message : 'Could not open the channel.'); }
    finally { setBusy(null); }
  }

  async function payTick(n: number) {
    if (paying.current) return; paying.current = true;
    const amount = perTick(rate); const t0 = performance.now();
    try {
      let hash: string; let status: string;
      if (demo) { await new Promise((r) => setTimeout(r, 120 + Math.random() * 180)); hash = randHex(); status = 'Success'; }
      else { const r = await sendKeysend(node.current!, payee as `0x${string}`, amount); hash = r.payment_hash; status = r.status; }
      const tick = { n, at: new Date().toLocaleTimeString([], { hour12: false }), amount, hash, status, ms: Math.round(performance.now() - t0) };
      setTicks((ts) => [tick, ...ts]);
      if (status !== 'Success') { note(`Tick ${n} ${status}, meter paused`); stop(); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Payment failed'); note('Payment error, meter paused'); stop(); }
    finally { paying.current = false; }
  }

  function start() {
    if (runningRef.current) return; runningRef.current = true; setRunning(true); setError(''); note(`Meter started · ${rate} CKB/min to ${short(payee)}`);
  }
  function stop() { runningRef.current = false; setRunning(false); }

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next % TICK_SECONDS === 0) void payTick(next / TICK_SECONDS);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    if (running && budgetShannons > 0n) {
      let next = 0n; try { next = BigInt(ckbToHex(perTick(rate))); } catch { /* */ }
      if (paid + next > budgetShannons) { stop(); note('Budget cap reached, session ended'); }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid]);

  const step = !connected ? 1 : !channelReady ? 2 : 3;
  return (
    <main className="wrap app">
      <nav className="nav"><Link className="brand" href="/"><i className="logo" />Meterline</Link><div>{demo ? <span className="pill warn">Demo mode · simulated, no Fiber calls</span> : <span className="pill">Live · Fiber Testnet</span>}<a href={demo ? '/session/' : '/session/?demo=1'}>{demo ? 'Switch to live' : 'Try demo mode'}</a></div></nav>
      <section className="grid">
        <div className="col">
          <article className={'card' + (step === 1 ? ' focus' : '')}>
            <header><b>1</b><h2>Wallet node</h2><span className={'dot ' + (connected ? 'ok' : nodeState === 'starting' ? 'wait' : '')} /></header>
            <p>A Fiber node runs in this tab (WASM). Keys are generated locally and stored in this browser only.</p>
            <dl><div><dt>Node</dt><dd>{nodeState}</dd></div><div><dt>Peer</dt><dd>{connected ? 'Testnet router connected' : 'offline'}</dd></div><div><dt>Funding address</dt><dd title={address}>{short(address)}</dd></div><div><dt>Balance</dt><dd>{fmt(balance)}</dd></div></dl>
            <div className="row"><button onClick={prepare} disabled={!!busy || connected}>{busy === 'prepare' ? 'Starting…' : connected ? 'Node ready' : 'Start wallet node'}</button>{address && !demo && <a className="btn ghost small" href="https://faucet.nervos.org" target="_blank" rel="noreferrer">Get testnet CKB ↗</a>}{address && !demo && <button className="ghost small" onClick={() => navigator.clipboard.writeText(address)}>Copy address</button>}</div>
          </article>
          <article className={'card' + (step === 2 ? ' focus' : '')}>
            <header><b>2</b><h2>Open a tab</h2><span className={'dot ' + (channelReady ? 'ok' : channelState !== 'Not opened' ? 'wait' : '')} /></header>
            <p>One Fiber channel is your tab for many sessions. It is the only on-chain step.</p>
            <div className="row"><label>Tab size<input value={channelAmount} onChange={(e) => setChannelAmount(e.target.value)} inputMode="decimal" /><span>CKB</span></label><button onClick={openTab} disabled={!!busy || !connected || channelState !== 'Not opened' || (!demo && !enough)}>{busy === 'channel' ? 'Opening…' : channelReady ? 'Tab open' : 'Open tab'}</button></div>
            <dl><div><dt>State</dt><dd>{channelState}</dd></div><div><dt>Channel</dt><dd title={channelId}>{short(channelId)}</dd></div><div><dt>Funding tx</dt><dd>{fundingTx ? <a href={`https://testnet.explorer.nervos.org/transaction/${fundingTx}`} target="_blank" rel="noreferrer">{short(fundingTx)} ↗</a> : '—'}</dd></div></dl>
            {!demo && connected && !enough && channelState === 'Not opened' && <p className="hint">Fund the address with more than {channelAmount} CKB from the faucet, then open the tab. A 500 CKB tab leaves about 400 CKB to spend.</p>}
          </article>
          <article className="card">
            <header><b>⚙</b><h2>Session settings</h2></header>
            <div className="fields">
              <label>Expert<input value={expert} onChange={(e) => setExpert(e.target.value)} /></label>
              <label>Expert node pubkey<input value={payee} onChange={(e) => setPayee(e.target.value)} disabled={running} /></label>
              <label>Rate (CKB / min)<input value={rate} onChange={(e) => setRate(e.target.value)} disabled={running} inputMode="decimal" /></label>
              <label>Budget cap (CKB)<input value={budget} onChange={(e) => setBudget(e.target.value)} disabled={running} inputMode="decimal" /></label>
            </div>
            <p className="hint">Payments go by keysend over Fiber routing, so the expert only needs a reachable node. The default is the public Fiber Testnet router, which stands in for the expert in this demo.</p>
          </article>
        </div>
        <div className="col">
          <article className={'card meter' + (step === 3 ? ' focus' : '')}>
            <header><b>3</b><h2>Session with {expert}</h2><span className={'dot ' + (running ? 'live' : '')} /></header>
            <div className="big"><div><span>Elapsed</span><strong>{clock(elapsed)}</strong></div><div><span>Paid</span><strong>{fmt(paid)}</strong></div><div><span>Rate</span><strong>{rate} CKB/min</strong></div></div>
            <div className="bar"><i style={{ width: `${budgetShannons > 0n ? Math.min(100, Number((paid * 1000n) / budgetShannons) / 10) : 0}%` }} /></div>
            <p className="hint">{fmt(paid)} of {budget} CKB budget · a payment of {perTick(rate)} CKB settles every {TICK_SECONDS}s</p>
            <div className="row">{!running ? <button onClick={start} disabled={!channelReady}>{elapsed ? 'Resume session' : 'Start session'}</button> : <button className="danger" onClick={() => { stop(); note('Session stopped by client'); }}>End session</button>}<button className="ghost" disabled={running || !elapsed} onClick={() => { setElapsed(0); setTicks([]); }}>New session</button></div>
            {error && <p className="alert">{error}</p>}
          </article>
          <article className="card">
            <header><h2>Receipt</h2><span className="muted">{ticks.length} payments</span></header>
            {ticks.length === 0 ? <p className="muted">Each settled tick shows up here with its Fiber payment hash.</p> :
              <table><thead><tr><th>#</th><th>Time</th><th>Amount</th><th>Payment hash</th><th>Latency</th><th>Status</th></tr></thead><tbody>{ticks.slice(0, 12).map((t) => <tr key={t.hash}><td>{t.n}</td><td>{t.at}</td><td>{t.amount} CKB</td><td title={t.hash}>{short(t.hash)}</td><td>{t.ms} ms</td><td className={t.status === 'Success' ? 'okc' : 'errc'}>{t.status}</td></tr>)}</tbody></table>}
          </article>
          <article className="card log"><header><h2>Event log</h2></header>{log.length === 0 ? <p className="muted">Node, channel and meter events appear here.</p> : log.map((l, i) => <code key={i}>{l}</code>)}</article>
        </div>
      </section>
    </main>
  );
}
