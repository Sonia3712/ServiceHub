export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-6">Privacy Policy</h1>
      <p className="text-muted text-sm mb-8">Last updated: [DATE — fill in before launch]</p>

      <div className="space-y-6 text-sm leading-relaxed text-ink/90">
        <p>
          <strong className="text-ink">[PLACEHOLDER — replace before launch.]</strong> Not legal advice — have this
          reviewed before going live.
        </p>
        <section>
          <h2 className="font-display text-lg mb-2">What we collect</h2>
          <p>Name and email (to create your account), and order history. Payment card details are handled entirely by Safepay — we never see or store your full card number.</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">How we use it</h2>
          <p>To process orders, send order confirmations, and provide access to what you purchased.</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">Sharing</h2>
          <p>We share payment information with Safepay solely to process your payment. We don't sell your data.</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">Your rights</h2>
          <p>[Describe how a customer can request deletion of their account/data, per applicable law.]</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">Contact</h2>
          <p>[Your support email].</p>
        </section>
      </div>
    </div>
  );
}