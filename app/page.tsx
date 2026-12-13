import Link from 'next/link';
export default function Home() {
  return (
    <main className="wrap">
      <nav className="nav"><span className="brand"><i className="logo" />Meterline</span><div><a href="#how">How it works</a><a href="#why">Why Fiber</a><Link className="btn small" href="/session/">Open the app</Link></div></nav>
      <header className="hero">
        <span className="pill">Fiber Network · CKB Testnet</span>
        <h1>Pay for expert time<br />by the <em>minute</em>, not the hour.</h1>
        <p>Meterline streams tiny Fiber payments to a tutor, mentor or consultant while the call is running. Stop whenever you want and you have paid for exactly the minutes you used. No invoices, no prepaid packages, no chargebacks.</p>
        <div className="cta"><Link className="btn" href="/session/">Start a metered session</Link><Link className="btn ghost" href="/session/?demo=1">Try the demo mode</Link></div>
        <div className="meter-hero" aria-hidden><div><span>Session</span><b>12:40</b></div><div><span>Rate</span><b>2 CKB/min</b></div><div><span>Paid so far</span><b>25.33 CKB</b></div><div><span>Ticks settled</span><b>51</b></div></div>
      </header>
      <section className="problem" id="why">
        <div><h3>The problem</h3><p>Freelance tutors and consultants in emerging markets lose 5 to 30% of small payments to card fees, FX spreads and platform cuts, and wait days for payouts. Clients hate prepaying for a full hour that ends after 20 minutes. Short, cheap sessions just do not make economic sense on card rails.</p></div>
        <div><h3>Who it is for</h3><p>Independent tutors, language teachers, code mentors and on-call specialists who sell short calls, plus the communities and marketplaces that host them. They want instant settlement and a price that matches the time actually spent.</p></div>
        <div><h3>Why Fiber</h3><p>Fiber payment channels settle off-chain in milliseconds for near-zero fees. One channel opens a "tab"; after that every 15 seconds of the session can be paid for separately. Only the open and close touch CKB L1.</p></div>
      </section>
      <section className="how" id="how">
        <h2>How a session works</h2>
        <ol>
          <li><b>1</b><div><strong>Start your wallet node</strong><span>A real Fiber node runs inside the browser (WASM). Keys stay on your device.</span></div></li>
          <li><b>2</b><div><strong>Open a tab</strong><span>Fund the node and open one Fiber channel. This is the only on-chain step.</span></div></li>
          <li><b>3</b><div><strong>Run the meter</strong><span>Every tick, Meterline sends a keysend payment for the time just used. The expert sees money arrive in real time.</span></div></li>
          <li><b>4</b><div><strong>Stop any time</strong><span>A budget cap ends the session automatically. You get a receipt with every payment hash.</span></div></li>
        </ol>
      </section>
      <footer className="foot">Built by Pixelcraft for the Fiber Network Product Hackathon · Testnet only, no real funds · <a href="https://github.com/pixelcraftslab/meterline">Source</a></footer>
    </main>
  );
}
