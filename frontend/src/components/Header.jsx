import React, { useState, useRef, useEffect } from 'react';
import '../App.css';
import { ROLE_POLICIES } from '../data/rbacData';

export default function Header({ selectedRole, onSelectRole }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const roles = Object.keys(ROLE_POLICIES);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handlePick(role) {
    onSelectRole(role);
    setIsOpen(false);
  }

  return (
    <header className="nav">
      <h1 className="logo">⛉ Access Control Simulator</h1>

      <div className="role-switcher">
        <ul>
          <li className="dropdown" ref={dropdownRef}>
            <button
              type="button"
              className="dropbtn"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
            >
              Role: {selectedRole || 'Choose Your Role'} ▾
            </button>

            {isOpen && (
              <div
                className="dropdown-content"
                role="listbox"
                style={{ display: 'block' }}
              >
                {roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    role="option"
                    aria-selected={selectedRole === role}
                    className={`role-option ${selectedRole === role ? 'active' : ''}`}
                    onClick={() => handlePick(role)}
                  >
                    <span>{role}</span>
                    <small> (max: {ROLE_POLICIES[role].maxRisk})</small>
                  </button>
                ))}
              </div>
            )}
          </li>
        </ul>
      </div>
    </header>
  );
}
