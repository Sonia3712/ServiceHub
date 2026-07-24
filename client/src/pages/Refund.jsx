export default function Refund() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-6">Refund Policy</h1>
      <p className="text-muted text-sm mb-8">Last updated: [DATE — fill in before launch]</p>

      <div className="space-y-6 text-sm leading-relaxed text-ink/90">
        <p>
          <strong className="text-ink">[PLACEHOLDER — replace before launch.]</strong> Safepay and banks generally
          require a clear, published refund policy before approving a production account. Decide these terms for
          your actual business:
        </p>
        <section>
          <h2 className="font-display text-lg mb-2">Freelance Work packages</h2>
          <p>[e.g. "Full refund if work hasn't started. 50% refund if cancelled after work begins but before delivery. No refund after final delivery."]</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">Online Courses</h2>
          <p>[e.g. "Refund within 7 days of purchase if less than 20% of the course has been accessed."]</p>
        </section>
        <section>
          <h2 className="font-display text-lg mb-2">How to request a refund</h2>
          <p>Email [your support email] with your order ID.</p>
        </section>
      </div>
    </div>
  );
}