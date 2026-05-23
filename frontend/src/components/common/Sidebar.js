import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  PlusCircleIcon,
  ClockIcon,
  UserIcon,
  WrenchScrewdriverIcon,
  CurrencyDollarIcon,
  UsersIcon,
  ChartBarIcon,
  CogIcon
} from '@heroicons/react/24/outline';

const iconMap = {
  HomeIcon,
  PlusCircleIcon,
  ClockIcon,
  UserIcon,
  WrenchScrewdriverIcon,
  CurrencyDollarIcon,
  UsersIcon,
  ChartBarIcon,
  CogIcon,
};

const Sidebar = ({ navigationItems }) => {
  const location = useLocation();

  return (
    <div className="bg-secondary-900 w-64 flex-shrink-0 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-secondary-800">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-primary-600 rounded-xl flex items-center justify-center shadow">
            <span className="text-lg font-black text-white">M</span>
          </div>
          <span className="text-lg font-bold text-white tracking-tight">RoadMate</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = iconMap[item.icon];
            const isActive = location.pathname === item.href;

            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                    ${isActive
                      ? 'bg-primary-600 text-white shadow'
                      : 'text-secondary-400 hover:bg-secondary-800 hover:text-white'
                    }
                  `}
                >
                  {Icon && <Icon className="h-5 w-5 shrink-0" />}
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/60" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer badge */}
      <div className="px-5 py-4 border-t border-secondary-800">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 bg-primary-400 rounded-full animate-pulse" />
          <span className="text-xs text-secondary-500">Platform online</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
