'use client';

import { useState, useRef, useEffect } from 'react';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

const COUNTRY_CODES = [
  { code: '+52', country: 'México', flag: '🇲🇽' },
  { code: '+1', country: 'Estados Unidos', flag: '🇺🇸' },
  { code: '+1', country: 'Canadá', flag: '🇨🇦' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+55', country: 'Brasil', flag: '🇧🇷' },
  { code: '+56', country: 'Chile', flag: '🇨🇱' },
  { code: '+57', country: 'Colombia', flag: '🇨🇴' },
  { code: '+51', country: 'Perú', flag: '🇵🇪' },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '+34', country: 'España', flag: '🇪🇸' },
  { code: '+33', country: 'Francia', flag: '🇫🇷' },
  { code: '+49', country: 'Alemania', flag: '🇩🇪' },
  { code: '+44', country: 'Reino Unido', flag: '🇬🇧' },
  { code: '+39', country: 'Italia', flag: '🇮🇹' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+81', country: 'Japón', flag: '🇯🇵' },
  { code: '+82', country: 'Corea del Sur', flag: '🇰🇷' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+7', country: 'Rusia', flag: '🇷🇺' }
];

export default function PhoneInput({ value, onChange, required = false, className = '' }: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]); // Default to Mexico
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize phone number from value
  useEffect(() => {
    if (value) {
      // Check if value already contains country code
      const countryCode = COUNTRY_CODES.find(country => value.startsWith(country.code));
      if (countryCode) {
        setSelectedCountry(countryCode);
        setPhoneNumber(value.substring(countryCode.code.length));
      } else {
        setPhoneNumber(value);
      }
    }
  }, [value]);

  // Validate phone number based on country
  const validatePhoneNumber = (number: string, countryCode: string) => {
    if (!number) {
      setIsValid(true);
      setErrorMessage('');
      return true;
    }

    // Remove spaces, dashes, and parentheses
    const cleanNumber = number.replace(/[\s\-\(\)]/g, '');
    
    let valid = false;
    let errorMsg = '';

    switch (countryCode) {
      case '+52': // Mexico
        if (cleanNumber.length === 10) {
          // Mexican mobile numbers: 55, 56, 33, 81, 22, 44, 52
          const validPrefixes = ['55', '56', '33', '81', '22', '44', '52'];
          const prefix = cleanNumber.substring(0, 2);
          valid = validPrefixes.includes(prefix) && /^\d{8}$/.test(cleanNumber.substring(2));
          errorMsg = valid ? '' : 'Número móvil mexicano inválido. Debe comenzar con 55, 56, 33, 81, 22, 44, o 52';
        } else {
          errorMsg = 'El número debe tener exactamente 10 dígitos';
        }
        break;
      case '+1': // US/Canada
        if (cleanNumber.length === 10) {
          valid = /^[2-9]\d{2}[2-9]\d{6}$/.test(cleanNumber);
          errorMsg = valid ? '' : 'Formato de número inválido para US/Canadá';
        } else {
          errorMsg = 'El número debe tener exactamente 10 dígitos';
        }
        break;
      default:
        // Generic validation for other countries
        valid = cleanNumber.length >= 7 && cleanNumber.length <= 15 && /^\d+$/.test(cleanNumber);
        errorMsg = valid ? '' : 'El número debe tener entre 7 y 15 dígitos';
    }

    setIsValid(valid);
    setErrorMessage(errorMsg);
    return valid;
  };

  // Handle phone number change
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newNumber = e.target.value;
    setPhoneNumber(newNumber);
    
    const fullNumber = selectedCountry.code + newNumber;
    onChange(fullNumber);
    
    validatePhoneNumber(newNumber, selectedCountry.code);
  };

  // Handle country selection
  const handleCountrySelect = (country: typeof COUNTRY_CODES[0]) => {
    setSelectedCountry(country);
    setShowCountryDropdown(false);
    
    const fullNumber = country.code + phoneNumber;
    onChange(fullNumber);
    
    validatePhoneNumber(phoneNumber, country.code);
  };

  // Format phone number for display
  const formatPhoneNumber = (number: string) => {
    if (!number) return '';
    
    // For Mexican numbers, format as XXX-XXX-XXXX
    if (selectedCountry.code === '+52' && number.length === 10) {
      return `${number.slice(0, 3)}-${number.slice(3, 6)}-${number.slice(6)}`;
    }
    
    // For US/Canada, format as (XXX) XXX-XXXX
    if (selectedCountry.code === '+1' && number.length === 10) {
      return `(${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6)}`;
    }
    
    return number;
  };

  // Handle input formatting
  const handleInputBlur = () => {
    if (phoneNumber && isValid) {
      const formatted = formatPhoneNumber(phoneNumber);
      if (formatted !== phoneNumber) {
        setPhoneNumber(formatted);
      }
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCountryDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative">
      <div className="flex">
        {/* Country Code Selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setShowCountryDropdown(!showCountryDropdown)}
            className={`px-3 py-3 border border-r-0 rounded-l-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              !isValid ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <span className="text-lg mr-1">{selectedCountry.flag}</span>
            <span className="text-sm font-medium text-black">{selectedCountry.code}</span>
            <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {/* Country Dropdown */}
          {showCountryDropdown && (
            <div className="absolute z-50 mt-1 w-64 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {COUNTRY_CODES.map((country, index) => (
                <button
                  key={index}
                  type="button"
                  className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center text-black"
                  onClick={() => handleCountrySelect(country)}
                >
                  <span className="text-lg mr-2">{country.flag}</span>
                  <span className="font-medium">{country.code}</span>
                  <span className="ml-2 text-gray-600">{country.country}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Phone Number Input */}
        <input
          ref={inputRef}
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneChange}
          onBlur={handleInputBlur}
          placeholder={selectedCountry.code === '+52' ? '55-1234-5678' : '123-456-7890'}
          className={`flex-1 p-3 border rounded-r-lg text-base text-black focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            !isValid ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'
          }`}
          required={required}
        />
      </div>

      {/* Error message */}
      {!isValid && errorMessage && (
        <div className="mt-1 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      {/* Valid phone indicator */}
      {isValid && phoneNumber && (
        <div className="mt-1 text-sm text-green-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Número válido
        </div>
      )}

      {/* Help text */}
      <div className="mt-1 text-xs text-gray-500">
        {selectedCountry.code === '+52' && 'Formato: 10 dígitos (ej: 55-1234-5678)'}
        {selectedCountry.code === '+1' && 'Formato: 10 dígitos (ej: 123-456-7890)'}
        {selectedCountry.code !== '+52' && selectedCountry.code !== '+1' && 'Ingrese el número completo'}
      </div>
    </div>
  );
}
