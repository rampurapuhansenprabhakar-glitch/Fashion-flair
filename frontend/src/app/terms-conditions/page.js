'use client';

export default function TermsAndConditions() {
    return (
        <div className="min-h-screen bg-white pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-8 tracking-tight">Terms & Conditions</h1>

                <div className="prose prose-sm max-w-none text-gray-600 space-y-6">
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">1. Acceptance of Terms</h2>
                        <p>By accessing or using the Fashion Flair website, you agree to comply with and be bound by these Terms and Conditions.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">2. Use of the Site</h2>
                        <p>You agree to use the site only for lawful purposes. Prohibited activities include but are not limited to attempting to gain unauthorized access to the server, and using the site to transmit malware.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">3. Products and Pricing</h2>
                        <p>We strive for accuracy, but errors in product descriptions or pricing may occur. We reserve the right to cancel orders if an item is priced incorrectly due to a typographical error.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">4. Limitation of Liability</h2>
                        <p>Fashion Flair is not liable for any direct, indirect, or incidental damages arising from your use of the site or any products purchased through the site.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">5. Intellectual Property</h2>
                        <p>All content on this site, including text, images, and logos, is the property of Fashion Flair and is protected by intellectual property laws.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider text-sm mt-12">Governing Law</h2>
                        <p>These terms are governed by and construed in accordance with the laws of India.</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
