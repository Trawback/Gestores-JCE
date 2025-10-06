'use client';

import { useState, useEffect } from 'react';

interface RFCInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export default function RFCInput({ value, onChange, required = false, className = '' }: RFCInputProps) {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formattedValue, setFormattedValue] = useState('');

  // Mexican RFC validation patterns
  const RFC_PATTERNS = {
    // Persona física: 4 letras + 6 números + 3 caracteres (homoclave)
    FISICA: /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/,
    // Persona moral: 3 letras + 6 números + 3 caracteres (homoclave)
    MORAL: /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/,
    // RFC sin homoclave (formato anterior)
    FISICA_SIN_HOMOCLAVE: /^[A-ZÑ&]{4}\d{6}$/,
    MORAL_SIN_HOMOCLAVE: /^[A-ZÑ&]{3}\d{6}$/
  };

  // Valid characters for Mexican RFC
  const VALID_CHARS = /^[A-ZÑ&0-9]*$/;

  // Validate Mexican RFC
  const validateRFC = (rfc: string) => {
    if (!rfc) {
      setIsValid(true);
      setErrorMessage('');
      return true;
    }

    const cleanRFC = rfc.toUpperCase().trim();
    
    // Check if contains only valid characters
    if (!VALID_CHARS.test(cleanRFC)) {
      setIsValid(false);
      setErrorMessage('El RFC solo puede contener letras, números y los caracteres Ñ, &');
      return false;
    }

    // Check length (minimum 10, maximum 13)
    if (cleanRFC.length < 10 || cleanRFC.length > 13) {
      setIsValid(false);
      setErrorMessage('El RFC debe tener entre 10 y 13 caracteres');
      return false;
    }

    // Check if it's a valid format
    let isValidFormat = false;
    let type = '';

    if (RFC_PATTERNS.FISICA.test(cleanRFC)) {
      isValidFormat = true;
      type = 'Persona Física';
    } else if (RFC_PATTERNS.MORAL.test(cleanRFC)) {
      isValidFormat = true;
      type = 'Persona Moral';
    } else if (RFC_PATTERNS.FISICA_SIN_HOMOCLAVE.test(cleanRFC)) {
      isValidFormat = true;
      type = 'Persona Física (sin homoclave)';
    } else if (RFC_PATTERNS.MORAL_SIN_HOMOCLAVE.test(cleanRFC)) {
      isValidFormat = true;
      type = 'Persona Moral (sin homoclave)';
    }

    if (!isValidFormat) {
      setIsValid(false);
      setErrorMessage('Formato de RFC inválido. Debe ser: AAAA######AAA (física) o AAA######AAA (moral)');
      return false;
    }

    // Additional validation for specific cases
    if (cleanRFC.length === 13) {
      // Validate date part for 13-character RFCs
      const datePart = cleanRFC.substring(4, 10); // YYMMDD
      const year = parseInt(datePart.substring(0, 2));
      const month = parseInt(datePart.substring(2, 4));
      const day = parseInt(datePart.substring(4, 6));

      // Basic date validation
      if (month < 1 || month > 12) {
        setIsValid(false);
        setErrorMessage('Mes inválido en el RFC');
        return false;
      }

      if (day < 1 || day > 31) {
        setIsValid(false);
        setErrorMessage('Día inválido en el RFC');
        return false;
      }

      // Check for valid days in each month
      const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      if (day > daysInMonth[month - 1]) {
        setIsValid(false);
        setErrorMessage('Día inválido para el mes especificado');
        return false;
      }
    }

    setIsValid(true);
    setErrorMessage('');
    return true;
  };

  // Format RFC as user types
  const formatRFC = (input: string) => {
    // Remove all non-alphanumeric characters except Ñ and &
    let cleaned = input.replace(/[^A-ZÑ&0-9]/gi, '').toUpperCase();
    
    // Limit length to 13 characters
    if (cleaned.length > 13) {
      cleaned = cleaned.substring(0, 13);
    }

    return cleaned;
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatRFC(rawValue);
    
    setFormattedValue(formatted);
    onChange(formatted);
    validateRFC(formatted);
  };

  // Update formatted value when prop changes
  useEffect(() => {
    if (value !== formattedValue) {
      const formatted = formatRFC(value);
      setFormattedValue(formatted);
      validateRFC(formatted);
    }
  }, [value]);

  // Get RFC type for display
  const getRFCType = (rfc: string) => {
    if (RFC_PATTERNS.FISICA.test(rfc)) return 'Persona Física';
    if (RFC_PATTERNS.MORAL.test(rfc)) return 'Persona Moral';
    if (RFC_PATTERNS.FISICA_SIN_HOMOCLAVE.test(rfc)) return 'Persona Física (sin homoclave)';
    if (RFC_PATTERNS.MORAL_SIN_HOMOCLAVE.test(rfc)) return 'Persona Moral (sin homoclave)';
    return '';
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={formattedValue}
        onChange={handleInputChange}
        placeholder="ABCD123456ABC"
        className={`${className} ${!isValid ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'}`}
        required={required}
        maxLength={13}
        autoComplete="off"
      />

      {/* Error message */}
      {!isValid && errorMessage && (
        <div className="mt-1 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      {/* Valid RFC indicator */}
      {isValid && formattedValue && (
        <div className="mt-1 text-sm text-green-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          RFC válido - {getRFCType(formattedValue)}
        </div>
      )}

      {/* Help text */}
      <div className="mt-1 text-xs text-gray-500">
        <div>Formato: AAAA######AAA (Persona Física) o AAA######AAA (Persona Moral)</div>
        <div>Ejemplos: GODE561231GR8, ABC123456T1B</div>
      </div>
    </div>
  );
}
