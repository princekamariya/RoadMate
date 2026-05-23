import React from 'react';
import { Link } from 'react-router-dom';
import {
  WrenchScrewdriverIcon,
  MapPinIcon,
  ClockIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  StarIcon,
  BoltIcon,
  ChatBubbleLeftRightIcon,
  CurrencyRupeeIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';
import Button from '../../components/common/Button';

const LandingPage = () => {
  const features = [
    {
      icon: <BoltIcon className="h-7 w-7" />,
      title: 'Instant Dispatch',
      description: 'Our smart system pings verified mechanics within a 25 km radius the moment you request help — average response under 4 minutes.'
    },
    {
      icon: <MapPinIcon className="h-7 w-7" />,
      title: 'Live Location Sharing',
      description: 'Watch your mechanic move on the map in real time. Know exactly how far away help is and when to expect arrival.'
    },
    {
      icon: <ClockIcon className="h-7 w-7" />,
      title: 'Round-the-Clock Support',
      description: 'Breakdowns don\'t keep office hours. RoadMate is active 24 hours a day, 365 days a year — including holidays.'
    },
    {
      icon: <ShieldCheckIcon className="h-7 w-7" />,
      title: 'Verified Professionals',
      description: 'Every mechanic on our platform passes a background check, skill test, and document verification before getting approved.'
    },
    {
      icon: <CurrencyRupeeIcon className="h-7 w-7" />,
      title: 'Transparent Pricing',
      description: 'Get an AI-generated estimate before the mechanic even arrives. No hidden charges, no last-minute surprises.'
    },
    {
      icon: <ChatBubbleLeftRightIcon className="h-7 w-7" />,
      title: 'In-App Messaging',
      description: 'Chat directly with your mechanic to share photos, describe the problem, and coordinate pickup details.'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Describe Your Problem',
      detail: 'Tell us what went wrong — flat tyre, dead battery, engine trouble, or anything else. Add photos if you like.'
    },
    {
      number: '02',
      title: 'Get an Instant Quote',
      detail: 'Our pricing engine calculates a fair estimate based on issue type, your vehicle, time of day, and distance.'
    },
    {
      number: '03',
      title: 'A Mechanic Accepts',
      detail: 'The nearest available verified mechanic accepts your job. You can see their name, rating, and ETA immediately.'
    },
    {
      number: '04',
      title: 'Help Arrives, You Pay',
      detail: 'Track them live. Once the job is done, pay securely in-app via UPI, card, or wallet. Then rate your experience.'
    }
  ];

  const testimonials = [
    {
      name: 'Ananya Sharma',
      role: 'Software Engineer, Pune',
      content: 'My car broke down at 11 PM on the expressway. RoadMate had a mechanic at my location within 18 minutes. Absolute lifesaver.',
      rating: 5,
      initials: 'AS'
    },
    {
      name: 'Deepak Verma',
      role: 'Delivery Partner, Mumbai',
      content: 'Dead battery in the middle of deliveries. The app found someone nearby instantly and the price was totally fair. Back on the road in 30 minutes.',
      rating: 5,
      initials: 'DV'
    },
    {
      name: 'Ravi Nair',
      role: 'Freelance Mechanic',
      content: 'I joined RoadMate 6 months ago. The jobs are steady, the payments are on time, and the customers are genuine. Best decision I made.',
      rating: 5,
      initials: 'RN'
    }
  ];

  return (
    <div className="min-h-screen bg-white">

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-secondary-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 bg-primary-600 rounded-lg flex items-center justify-center shadow">
                <span className="text-lg font-black text-white">M</span>
              </div>
              <span className="text-xl font-bold text-secondary-900 tracking-tight">RoadMate</span>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">How It Works</a>
              <a href="#testimonials" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">Stories</a>
            </nav>

            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Log In</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Get Started Free</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500">
        {/* decorative blobs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-white/5 rounded-full blur-2xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* left – copy */}
            <div className="text-white">
              <span className="inline-flex items-center gap-2 bg-white/15 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></span>
                Live across India · 500+ verified mechanics
              </span>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                Stuck on the Road?<br />
                <span className="text-primary-200">Help is One</span><br />
                Tap Away.
              </h1>

              <p className="text-lg text-primary-100 mb-8 max-w-lg leading-relaxed">
                RoadMate connects you with nearby verified mechanics in minutes.
                Flat tyre, dead battery, engine trouble — we handle it all, any time, any place.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Link to="/register?role=customer">
                  <button className="bg-white text-primary-700 font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl hover:bg-primary-50 transition-all duration-200 text-sm">
                    🚗 I Need Help Now
                  </button>
                </Link>
                <Link to="/register?role=mechanic">
                  <button className="border-2 border-white/50 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-all duration-200 text-sm">
                    🔧 Earn as a Mechanic
                  </button>
                </Link>
              </div>

              <div className="flex items-center gap-6 text-sm text-primary-100">
                <div className="flex items-center gap-1.5">
                  <CheckBadgeIcon className="h-5 w-5 text-green-300" />
                  <span>No sign-up fee</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckBadgeIcon className="h-5 w-5 text-green-300" />
                  <span>Transparent pricing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckBadgeIcon className="h-5 w-5 text-green-300" />
                  <span>24 / 7 support</span>
                </div>
              </div>
            </div>

            {/* right – floating stat card */}
            <div className="hidden lg:flex justify-center">
              <div className="bg-white rounded-3xl shadow-2xl p-8 w-80">
                <div className="text-center mb-6">
                  <div className="h-16 w-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <WrenchScrewdriverIcon className="h-8 w-8 text-primary-600" />
                  </div>
                  <p className="text-sm font-medium text-secondary-500">Active right now</p>
                  <p className="text-3xl font-black text-secondary-900 mt-1">248 mechanics</p>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Avg. response time', value: '< 5 min', color: 'bg-primary-100 text-primary-700' },
                    { label: 'Jobs completed today', value: '1,240', color: 'bg-success-100 text-success-700' },
                    { label: 'Customer rating', value: '4.8 ★', color: 'bg-warning-100 text-warning-700' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 bg-secondary-50 rounded-xl">
                      <span className="text-sm text-secondary-600">{item.label}</span>
                      <span className={`text-sm font-bold px-2.5 py-0.5 rounded-full ${item.color}`}>{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-5 border-t border-secondary-100 flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {['AS','RK','PV','NM'].map(i => (
                      <div key={i} className="h-8 w-8 rounded-full bg-primary-600 border-2 border-white flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{i}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-secondary-500 ml-1">
                    <span className="font-semibold text-secondary-700">5,000+</span> happy customers this month
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ── */}
      <div className="bg-secondary-900 py-4">
        <div className="max-w-5xl mx-auto px-4 flex flex-wrap justify-center gap-8 text-secondary-400 text-sm font-medium">
          {['Background-checked Mechanics','GPS-tracked arrivals','Razorpay secure payments','In-app chat','AI fair pricing','No hidden fees'].map(t => (
            <span key={t} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-primary-400 rounded-full"></span>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-widest">Why RoadMate</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-secondary-900">
              Everything you need, exactly when you need it
            </h2>
            <p className="mt-4 text-lg text-secondary-500 max-w-2xl mx-auto">
              We built RoadMate from the ground up to make roadside assistance fast, fair, and stress-free.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-white rounded-2xl p-7 border border-primary-100 hover:border-primary-300 hover:shadow-lg transition-all duration-200 group">
                <div className="h-12 w-12 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 mb-5 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-200">
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-secondary-900 mb-2">{f.title}</h3>
                <p className="text-secondary-500 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-widest">Simple Process</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-secondary-900">
              From breakdown to back on the road in 4 steps
            </h2>
          </div>

          <div className="space-y-6">
            {steps.map((step, i) => (
              <div key={i} className={`flex items-start gap-8 p-6 rounded-2xl ${i % 2 === 0 ? 'bg-primary-50' : 'bg-secondary-50'}`}>
                <div className="shrink-0 text-4xl font-black text-primary-200 w-16 text-center">
                  {step.number}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-secondary-900 mb-1">{step.title}</h3>
                  <p className="text-secondary-500 leading-relaxed">{step.detail}</p>
                </div>
                <div className="ml-auto shrink-0 hidden md:flex h-10 w-10 bg-primary-600 rounded-full items-center justify-center text-white font-bold text-sm">
                  {i + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-24 bg-secondary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-primary-400 font-semibold text-sm uppercase tracking-widest">Real Stories</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">
              People who trusted RoadMate
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-secondary-800 rounded-2xl p-7 border border-secondary-700">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <StarIcon key={j} className="h-4 w-4 text-warning-400 fill-current" />
                  ))}
                </div>
                <p className="text-secondary-300 text-sm leading-relaxed mb-6">"{t.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{t.initials}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-secondary-400 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Ready to drive with confidence?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Join over 5,000 drivers who rely on RoadMate every month. Sign up in under 2 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register?role=customer">
              <button className="bg-white text-primary-700 font-bold px-8 py-4 rounded-xl shadow-lg hover:bg-primary-50 transition-all text-sm w-full sm:w-auto">
                Create a Free Account
              </button>
            </Link>
            <Link to="/register?role=mechanic">
              <button className="border-2 border-white/50 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all text-sm w-full sm:w-auto">
                Join as a Mechanic →
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-secondary-950 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10 mb-10">
            {/* brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-9 w-9 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-black text-white">M</span>
                </div>
                <span className="text-xl font-bold tracking-tight">RoadMate</span>
              </div>
              <p className="text-secondary-400 text-sm leading-relaxed max-w-xs">
                India's fastest-growing on-demand roadside assistance platform, connecting drivers with trusted mechanics since 2024.
              </p>
            </div>

            {/* links */}
            <div>
              <h4 className="text-sm font-semibold text-secondary-300 uppercase tracking-wide mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-secondary-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><Link to="/register?role=mechanic" className="hover:text-white transition-colors">Become a Mechanic</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Log In</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-secondary-300 uppercase tracking-wide mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-secondary-400">
                <li><span className="hover:text-white transition-colors cursor-pointer">Help Centre</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">Safety</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-secondary-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-secondary-500 text-sm">&copy; 2024 RoadMate Technologies Pvt. Ltd. All rights reserved.</p>
            <p className="text-secondary-600 text-xs">Made with ♥ for Indian roads</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
