import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router';
import { motion } from 'framer-motion';
import { FaLock, FaCreditCard, FaArrowRight, FaServer, FaRocket, FaCrown, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';
import { toast } from 'sonner';
import Modal from '../components/Modal';
import { getOffer, formatUsd } from '../data/offers';

// Hosting tiers configuration
const hostingTiers = [

    {
        id: 'managed',
        name: 'Managed Hosting',
        price: 29,
        icon: FaServer,
        color: 'from-blue-500 to-cyan-500',
        description: 'Perfect for most small business sites',
        domainInfo: 'Connect your existing domain (free setup included)',
        features: [
            'Fast CDN hosting',
            'SSL certificate',
            'Domain/DNS management',
            'Uptime monitoring',
            'Monthly backups',
            'Basic support'
        ],
        bestFor: 'Brochure sites, landing pages, portfolios'
    },
    {
        id: 'business',
        name: 'Business Hosting',
        price: 60,
        icon: FaRocket,
        color: 'from-purple-500 to-pink-500',
        popular: true,
        description: 'More reliability + features + support',
        domainInfo: 'Free .com domain included (1st year) + professional email setup',
        features: [
            'Everything in Managed, plus:',
            'Priority support responses',
            'Performance optimization',
            'Security hardening',
            'Monthly reporting',
            'Staging environment'
        ],
        bestFor: 'Small-to-mid businesses relying on uptime'
    },
    {
        id: 'premium',
        name: 'Premium Hosting + Care',
        price: 120,
        icon: FaCrown,
        color: 'from-amber-500 to-orange-500',
        description: 'Full-service hosting & ongoing support',
        domainInfo: 'Free premium domain (.com/.io) + enterprise DNS management',
        features: [
            'Everything in Business, plus:',
            'Unlimited small edits',
            'Ongoing SEO monitoring',
            'Analytics insights',
            'Quarterly strategy call',
            'Enhanced security scans'
        ],
        bestFor: 'Growing businesses, e-commerce, high-touch clients'
    }
];
import SEO from '../components/SEO';

import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { addDays } from 'date-fns';

const Checkout = () => {
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [blockedDates, setBlockedDates] = useState([]);

    const tierId = searchParams.get('tier');

    const selectedTier = getOffer(tierId);
    const billing = selectedTier?.billing;

    const [formData, setFormData] = useState({
        clientName: '',
        clientEmail: '',
        projectDetails: '',
        deadline: null // changed from '' to null for DatePicker
    });
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [selectedHosting, setSelectedHosting] = useState(null);
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        // Fetch blocked dates
        const fetchBlockedDates = async () => {
            try {
                const res = await fetch('/api/get-blocked-dates');
                const data = await res.json();
                if (data.blockedDates) {
                    // Convert strings to Date objects
                    setBlockedDates(data.blockedDates.map(d => new Date(d)));
                }
            } catch (error) {
                console.error("Failed to load blocked dates:", error);
            }
        };
        fetchBlockedDates();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Custom handler for DatePicker
    const handleDateChange = (date) => {
        setFormData(prev => ({ ...prev, deadline: date }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const hostingSelection = selectedHosting
                ? hostingTiers.find(h => h.id === selectedHosting)
                : null;

            const response = await fetch('/api/create-checkout-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    // Format date as string if it exists
                    deadline: formData.deadline ? formData.deadline.toISOString().split('T')[0] : '',
                    tierId: tierId,
                    hostingTier: hostingSelection?.id || null,
                    hostingName: hostingSelection?.name || null,
                    hostingPrice: hostingSelection?.price || 0
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to initiate checkout');
            }

            if (data.url) {
                window.location.assign(data.url);
            } else {
                throw new Error('No checkout URL received');
            }

        } catch (error) {
            console.error('Checkout error:', error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (!selectedTier) {
        return (
            <div className="pt-32 pb-20 min-h-screen bg-background text-text-primary px-4 text-center">
                <SEO title="Checkout" description="Secure checkout." />
                <h1 className="text-3xl font-bold mb-4">Pick a service to continue</h1>
                <p className="text-text-muted mb-8">That package isn't offered any more, or the link is incomplete.</p>
                <Link to="/services#offers" className="inline-block bg-accent-primary text-background font-bold py-3 px-8 rounded-lg">
                    See current services
                </Link>
            </div>
        );
    }

    const hostingPlan = selectedHosting ? hostingTiers.find(h => h.id === selectedHosting) : null;
    const todayTotal = selectedTier.price + (hostingPlan?.price || 0);
    const serviceLine = {
        one_time: 'Service (one-time)',
        deposit: 'Deposit (50%)',
        recurring: 'First month',
    }[billing];
    // Only deposit offers have fromPrice, so build the note for the current billing type alone.
    let serviceNote = `One-time fixed price. Turnaround: ${selectedTier.timeline}.`;
    if (billing === 'deposit') {
        serviceNote = `Starts from ${formatUsd(selectedTier.fromPrice)}. You pay a 50% deposit today; I confirm the final fixed price in writing before work begins, and the balance is due at launch.`;
    } else if (billing === 'recurring') {
        serviceNote = 'Billed monthly. Cancel anytime from the client portal.';
    }

    return (
        <div className="pt-24 pb-20 min-h-screen bg-background text-text-primary px-4">
            <SEO title="Checkout" description="Secure authentication checkout." />
            <div className="container mx-auto max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-12"
                >
                    {/* Order Summary */}
                    <div className="order-2 md:order-1">
                        <h2 className="text-3xl font-bold mb-6">Project Details</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-text-secondary">Full Name</label>
                                <input
                                    type="text"
                                    name="clientName"
                                    required
                                    value={formData.clientName}
                                    onChange={handleChange}
                                    className="w-full bg-card-bg border border-border-color rounded-lg p-3 focus:outline-none focus:border-accent-primary transition-colors"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-text-secondary">Email Address</label>
                                <input
                                    type="email"
                                    name="clientEmail"
                                    required
                                    value={formData.clientEmail}
                                    onChange={handleChange}
                                    className="w-full bg-card-bg border border-border-color rounded-lg p-3 focus:outline-none focus:border-accent-primary transition-colors"
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-text-secondary">Project Requirements & Vision</label>
                                <textarea
                                    name="projectDetails"
                                    required
                                    value={formData.projectDetails}
                                    onChange={handleChange}
                                    rows="5"
                                    className="w-full bg-card-bg border border-border-color rounded-lg p-3 focus:outline-none focus:border-accent-primary transition-colors"
                                    placeholder="Describe your project, goals, and any specific preferences..."
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-text-secondary">Preferred Deadline (Optional)</label>
                                <DatePicker
                                    selected={formData.deadline}
                                    onChange={handleDateChange}
                                    minDate={addDays(new Date(), 1)} // Disable past and today
                                    excludeDates={blockedDates}    // Disable fetched dates
                                    placeholderText="Select a future date..."
                                    className="w-full bg-card-bg border border-border-color rounded-lg p-3 focus:outline-none focus:border-accent-primary transition-colors cursor-pointer"
                                    dateFormat="yyyy-MM-dd"
                                />
                                <p className="text-xs text-text-muted mt-1">
                                    grayed-out dates are unavailable
                                </p>
                            </div>

                            {/* Hosting Add-on Selector */}
                            {selectedTier.allowHosting && (
                            <div className="border border-border-color rounded-xl p-4 bg-card-bg/50">
                                <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                                    <FaServer className="text-accent-primary" />
                                    Add Monthly Hosting
                                </h3>
                                <p className="text-text-muted text-sm mb-4">
                                    Keep your site fast, secure, and maintained with ongoing hosting.
                                </p>

                                {/* No Hosting Option */}
                                <div
                                    onClick={() => setSelectedHosting(null)}
                                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all mb-3 ${selectedHosting === null
                                        ? 'border-accent-primary bg-accent-primary/10'
                                        : 'border-border-color hover:border-accent-primary/50'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">No Hosting</span>
                                        <span className="text-text-muted text-sm">One-time project only</span>
                                    </div>
                                </div>

                                {/* Hosting Tier Cards */}
                                <div className="space-y-3">
                                    {hostingTiers.map((tier) => {
                                        const IconComponent = tier.icon;
                                        const isSelected = selectedHosting === tier.id;
                                        return (
                                            <motion.div
                                                key={tier.id}
                                                onClick={() => setSelectedHosting(tier.id)}
                                                whileHover={{ scale: 1.01 }}
                                                className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                                                    ? 'border-accent-primary bg-accent-primary/10'
                                                    : 'border-border-color hover:border-accent-primary/50'
                                                    }`}
                                            >
                                                {tier.popular && (
                                                    <span className="absolute -top-2 right-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                                        POPULAR
                                                    </span>
                                                )}
                                                <div className="flex items-start gap-3">
                                                    <div className={`p-2 rounded-lg bg-gradient-to-br ${tier.color} text-white`}>
                                                        <IconComponent className="text-lg" />
                                                    </div>

                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="font-bold">{tier.name}</span>
                                                            <span className="font-bold text-accent-primary">${tier.price}/mo</span>
                                                        </div>
                                                        <p className="text-text-muted text-xs mb-2">{tier.description}</p>

                                                        {/* Domain Info */}
                                                        {tier.domainInfo && (
                                                            <div className="mb-3 text-xs bg-background/50 p-2 rounded border border-border-color flex gap-2">
                                                                <span className="text-lg">🌐</span>
                                                                <span className="text-text-secondary">{tier.domainInfo}</span>
                                                            </div>
                                                        )}

                                                        <div className="grid grid-cols-2 gap-1">
                                                            {tier.features.slice(0, 4).map((feature, i) => (
                                                                <div key={i} className="flex items-center gap-1 text-xs text-text-secondary">
                                                                    <FaCheckCircle className="text-accent-primary text-[10px] flex-shrink-0" />
                                                                    <span className="truncate">{feature}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                            )}

                            <div className="flex items-start gap-3 mb-6">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={acceptedTerms}
                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                    className="mt-1 w-4 h-4 text-accent-primary bg-card-bg border-border-color rounded focus:ring-accent-primary focus:ring-offset-background"
                                />
                                <label htmlFor="terms" className="text-sm text-text-secondary leading-relaxed">
                                    I agree to the <button type="button" onClick={() => setActiveModal('agreement')} className="text-accent-primary hover:underline font-semibold">Service Agreement</button> and <button type="button" onClick={() => setActiveModal('terms')} className="text-accent-primary hover:underline font-semibold">Terms of Service</button>. I understand that this purchase is for digital services and is non-refundable once work commences.
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !acceptedTerms}
                                className="w-full bg-accent-primary text-background font-bold py-4 rounded-lg shadow-lg hover:bg-accent-secondary transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Processing...' : (
                                    <>
                                        Proceed to Payment <FaArrowRight />
                                    </>
                                )}
                            </button>

                            <div className="flex items-center justify-center gap-2 text-sm text-text-muted mt-4">
                                <FaLock /> Secure payment processing via Stripe
                            </div>
                        </form>
                    </div>

                    {/* Order Panel */}
                    <div className="order-1 md:order-2">
                        <div className="bg-card-bg border border-border-color rounded-xl p-8 sticky top-28">
                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <FaCreditCard className="text-accent-primary" /> Order Summary
                            </h3>

                            {/* Service Package */}
                            <div className="border-b border-border-color pb-4 mb-4">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold text-lg">{selectedTier.name}</span>
                                    <span className="font-bold text-xl text-accent-primary">
                                        {formatUsd(selectedTier.price)}{billing === 'recurring' ? '/mo' : ''}
                                    </span>
                                </div>
                                <p className="text-text-muted text-sm">{serviceNote}</p>
                            </div>

                            {/* Hosting Add-on (if selected) */}
                            {hostingPlan && (
                                    <div className="border-b border-border-color pb-4 mb-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <span className="font-semibold">{hostingPlan.name}</span>
                                                <span className="ml-2 text-xs bg-accent-primary/20 text-accent-primary px-2 py-0.5 rounded-full">Monthly</span>
                                            </div>
                                            <span className="font-bold text-accent-primary">${hostingPlan.price}/mo</span>
                                        </div>
                                        <p className="text-text-muted text-sm">Recurring monthly hosting subscription.</p>
                                    </div>
                            )}

                            {/* Price Breakdown */}
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">{serviceLine}</span>
                                    <span>{formatUsd(selectedTier.price)}.00</span>
                                </div>
                                {hostingPlan && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Hosting (1st month)</span>
                                            <span>${hostingPlan.price}.00</span>
                                        </div>
                                )}
                                <div className="border-t border-border-color pt-3">
                                    <div className="flex justify-between font-bold text-lg">
                                        <span>Today's Total</span>
                                        <span className="text-accent-primary">
                                            {formatUsd(todayTotal)}.00
                                        </span>
                                    </div>
                                    {(hostingPlan || billing === 'recurring') && (
                                        <div className="flex justify-between text-sm text-text-muted mt-2">
                                            <span>Then monthly</span>
                                            <span>{formatUsd(hostingPlan ? hostingPlan.price : selectedTier.price)}.00/mo</span>
                                        </div>
                                    )}
                                    {billing === 'deposit' && (
                                        <div className="flex justify-between text-sm text-text-muted mt-2">
                                            <span>Balance due at launch</span>
                                            <span>from {formatUsd(selectedTier.fromPrice - selectedTier.price)}.00</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {selectedHosting && (
                                <div className="mt-4 p-3 bg-accent-primary/10 border border-accent-primary/20 rounded-lg flex gap-3 text-xs text-text-secondary">
                                    <FaInfoCircle className="flex-shrink-0 mt-0.5 text-accent-primary" />
                                    <p>
                                        <strong>Note on Recurring Charge:</strong> Your first payment includes the one-time service fee plus the first month of hosting. The service fee will be automatically removed from your subscription after this payment. Future billing will be exactly ${hostingTiers.find(h => h.id === selectedHosting)?.price}.00/mo.
                                    </p>
                                </div>
                            )}

                            <div className="mt-6 p-4 bg-accent-primary/5 rounded-lg border border-accent-primary/20 text-sm text-text-secondary">
                                <p>By proceeding, you agree to the Terms of Service. An automated Service Agreement will be generated upon payment.</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div >

            {/* Service Agreement Modal */}
            < Modal
                isOpen={activeModal === 'agreement'}
                onClose={() => setActiveModal(null)}
                title="Service Agreement"
            >
                <div className="space-y-4 text-sm">
                    <p><strong>1. Services</strong><br />Provider agrees to deliver the digital services described in the selected package. Services are performed as an independent contractor.</p>
                    <p><strong>2. Payment</strong><br />
                        {billing === 'deposit' && `A 50% deposit of ${formatUsd(selectedTier.price)} is due upfront to book the project. Provider will confirm the final fixed price in writing before work begins, and Client may cancel for a full refund of the deposit until work begins. The balance is due at launch.`}
                        {billing === 'recurring' && `${formatUsd(selectedTier.price)} is billed monthly in advance. Client may cancel at any time via the customer portal; service continues until the end of the current billing period. No refunds for partial months.`}
                        {billing === 'one_time' && 'Full payment is required upfront to commence work.'}
                        {' '}All prices are in USD.</p>
                    <p><strong>3. Intellectual Property</strong><br />Upon full payment, Client shall own all rights, title, and interest in the final deliverables created specifically for Client. Provider retains ownership of pre-existing materials and methodologies.</p>
                    <p><strong>4. Confidentiality</strong><br />
                        <em>(a) Definition:</em> "Confidential Information" includes business plans, technical data, trade secrets, customer lists, credentials, and proprietary methodologies.<br />
                        <em>(b) Mutual Obligations:</em> Both parties agree to protect each other's confidential information with the same care used for their own.<br />
                        <em>(c) Exceptions:</em> Does not apply to publicly available info, independently developed info, lawfully received info, or legally required disclosures.<br />
                        <em>(d) Duration:</em> Confidentiality obligations survive for 2 years after project completion.</p>
                    <p><strong>5. Limitation of Liability</strong><br />To the fullest extent permitted by law, Provider's total liability shall not exceed the total fees paid by Client. Provider is not liable for indirect or consequential damages.</p>
                    <p><strong>6. Indemnification</strong><br />Client agrees to indemnify and hold Provider harmless against any claims, damages, or expenses arising from materials provided by Client (e.g., images, text) that infringe on third-party rights.</p>
                    <p><strong>7. Portfolio Usage</strong><br />Provider retains the right to reproduce, publish, and display the deliverables in Provider's portfolios and websites for the purpose of recognition of creative excellence or professional advancement.</p>
                    <p><strong>8. Non-Exclusivity</strong><br />This Agreement does not create an exclusive relationship. Provider is free to provide similar services to other clients, including competitors of Client.</p>
                    <p><strong>9. Force Majeure</strong><br />Provider is not liable for any failure or delay in performance due to causes beyond reasonable control, including acts of God, internet outages, or illness.</p>
                    <p><strong>10. Termination</strong><br />Either party may terminate if the other materially breaches terms. Refunds are not provided for work already performed.</p>
                    <p><strong>11. Governing Law</strong><br />This Agreement is governed by the laws of the Provider's principal place of business.</p>

                    {selectedHosting && (
                        <div className="mt-4 pt-4 border-t border-border-color">
                            <p><strong>12. Hosting Services Addendum</strong><br />
                                <em>(a) Scope:</em> Provider agrees to maintain the hosting environment, SSL certificates, and server availability as defined in the selected "{hostingTiers.find(h => h.id === selectedHosting)?.name}" tier.<br />
                                <em>(b) Availability:</em> Provider aims for 99.9% service uptime. Scheduled maintenance will be communicated in advance.<br />
                                <em>(c) Cancellation:</em> Hosting is billed monthly. Client may cancel at any time via the customer portal. Access continues until the end of the current billing cycle. No refunds for partial months.</p>
                        </div>
                    )}
                </div>
            </Modal >

            {/* Terms of Service Modal */}
            < Modal
                isOpen={activeModal === 'terms'}
                onClose={() => setActiveModal(null)}
                title="Terms of Service"
            >
                <div className="space-y-4 text-sm">
                    <p><strong>1. Acceptance of Terms</strong><br />By accessing this website and purchasing services, you agree to be bound by these Terms of Service.</p>
                    <p><strong>2. Use of Service</strong><br />You agree to use our services only for lawful purposes and properly authorized business activities.</p>
                    <p><strong>3. Digital Nature of Goods</strong><br />You acknowledge that our services are digital and intangible. Delivery is considered complete upon transmission of the final digital files or completion of the agreed task.</p>
                    <p><strong>4. No Warranty</strong><br />Services are provided "as is" without warranty of any kind, express or implied.</p>
                    <p><strong>5. Changes to Terms</strong><br />We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of new terms.</p>
                </div>
            </Modal >
        </div >
    );
};

export default Checkout;
