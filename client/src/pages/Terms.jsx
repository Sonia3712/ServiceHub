export default function Terms() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 prose-invert">
      <h1 className="font-display text-3xl mb-6">Terms of Service</h1>
      <p className="text-muted text-sm mb-8">Last updated: [DATE — fill in before launch]</p>

      <div className="space-y-6 text-sm leading-relaxed text-ink/90">
        <p>
          <strong className="text-ink">[PLACEHOLDER — replace this whole page before launch.]</strong> This is a
          starting template, not legal advice. Have a lawyer familiar with Pakistani e-commerce/consumer law review
          this before you accept real payments — Safepay and your bank will also expect a real ToS page to exist.
        </p>
        <section>
          <h2 className="font-display text-lg mb-2">1. Who we are</h2>
          <p>[Your business/legal entity name], operating this website at [your domain].</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">2. What we sell</h2>
          <p>Packaged freelance services and online courses, purchased directly through this site.</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">3. Payment</h2>
          <p>Payments are processed securely via Safepay. We do not store your card details.</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">4. Delivery</h2>
          <p>[Describe how/when access is granted after purchase — immediately, within X business days, etc.]</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">5. Refunds</h2>
          <p>
            See our <a href="/refund" className="text-work underline underline-offset-4">Refund Policy</a>.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">6. Contact</h2>
          <p>Questions? Reach us at [your support email].</p>
        </section>
      </div>
    </div>
  );
}