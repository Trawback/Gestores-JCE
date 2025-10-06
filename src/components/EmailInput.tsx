'use client';

import { useState, useRef, useEffect } from 'react';

interface EmailInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

const COMMON_EMAIL_DOMAINS = [
  '@gmail.com',
  '@yahoo.com',
  '@hotmail.com',
  '@outlook.com',
  '@live.com',
  '@msn.com',

];

export default function EmailInput({ value, onChange, required = false, className = '' }: EmailInputProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Validate email
  const validateEmail = (email: string) => {
    if (!email) {
      setIsValid(true);
      setErrorMessage('');
      return true;
    }
    
    const valid = emailRegex.test(email);
    setIsValid(valid);
    
    if (!valid && email.includes('@')) {
      if (!email.includes('.')) {
        setErrorMessage('El email debe contener un dominio válido (ej: .com, .mx)');
      } else if (email.startsWith('@')) {
        setErrorMessage('El email debe comenzar con un nombre de usuario');
      } else if (email.endsWith('@')) {
        setErrorMessage('El email debe contener un dominio después del @');
      } else {
        setErrorMessage('Formato de email inválido');
      }
    } else if (!valid && email.length > 0) {
      setErrorMessage('El email debe contener el símbolo @');
    } else {
      setErrorMessage('');
    }
    
    return valid;
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    validateEmail(newValue);

    // Show suggestions if user is typing before @
    if (newValue.includes('@')) {
      const [localPart, domainPart] = newValue.split('@');
      if (domainPart && !domainPart.includes('.')) {
        const filteredSuggestions = COMMON_EMAIL_DOMAINS.filter(domain =>
          domain.toLowerCase().startsWith('@' + domainPart.toLowerCase())
        );
        setSuggestions(filteredSuggestions);
        setShowSuggestions(filteredSuggestions.length > 0);
      } else {
        setShowSuggestions(false);
        setSuggestions([]);
      }
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    const [localPart] = value.split('@');
    const newEmail = localPart + suggestion;
    onChange(newEmail);
    validateEmail(newEmail);
    setShowSuggestions(false);
    setSuggestions([]);
    inputRef.current?.focus();
  };

  // Handle key navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionRef.current &&
        !suggestionRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="email"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (suggestions.length > 0) {
            setShowSuggestions(true);
          }
        }}
        className={`${className} ${!isValid ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'}`}
        required={required}
        placeholder="ejemplo@correo.com"
        autoComplete="email"
      />
      
      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-black border-b border-gray-100 last:border-b-0"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <span className="text-gray-500">{value.split('@')[0]}</span>
              <span className="text-blue-600">{suggestion}</span>
            </div>
          ))}
        </div>
      )}
      
      {/* Error message */}
      {!isValid && errorMessage && (
        <div className="mt-1 text-sm text-red-600">
          {errorMessage}
        </div>
      )}
      
      {/* Valid email indicator */}
      {isValid && value && emailRegex.test(value) && (
        <div className="mt-1 text-sm text-green-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Email válido
        </div>
      )}
    </div>
  );
}
