'use client';

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-white pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-8 tracking-tight">Privacy Policy</h1>

                <div className="prose prose-sm max-w-none text-gray-600 space-y-6">
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">1. Information We Collect</h2>
                        <p>We collect information you provide directly to us when you create an account, make a purchase, or communicate with us. This may include your name, email address, phone number, and shipping address.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">2. How We Use Your Information</h2>
                        <p>We use the information we collect to process your orders, provide customer support, and improve our services. We may also use your information to send you updates about your orders and promotional materials if you've opted into our mailing list.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">3. Information Sharing</h2>
                        <p>We do not sell your personal information. We may share your information with third-party service providers (like payment processors and shipping partners) only as necessary to fulfill your orders.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">4. Security</h2>
                        <p>We implement reasonable security measures to protect your information. However, no method of transmission over the internet is 100% secure.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">5. Changes to This Policy</h2>
                        <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider text-sm mt-12">Contact Us</h2>
                        <p>If you have any questions about this Privacy Policy, please contact us at support@fashionflair.com.</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
