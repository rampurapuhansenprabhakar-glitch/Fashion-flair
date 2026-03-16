'use client';

export default function RefundPolicy() {
    return (
        <div className="min-h-screen bg-white pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-8 tracking-tight">Refund Policy</h1>

                <div className="prose prose-sm max-w-none text-gray-600 space-y-6">
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">1. Returns</h2>
                        <p>We accept returns within 7 days of delivery. To be eligible for a return, your item must be unused and in the same condition that you received it.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">2. Refunds</h2>
                        <p>Once we receive and inspect your returned item, we will notify you of the approval or rejection of your refund. If approved, your refund will be processed to your original method of payment within 5-7 business days.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">3. Exchanges</h2>
                        <p>We only replace items if they are defective or damaged. If you need to exchange it for the same item, send us an email at support@fashionflair.com.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">4. Shipping for Returns</h2>
                        <p>You will be responsible for paying for your own shipping costs for returning your item. Shipping costs are non-refundable.</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
